import { Injectable, computed, signal } from '@angular/core';
import { ALL_16_PERSONAS } from '../data/personas.data';
import {
  ChatMessage,
  ConclusionOption,
  DecisionCard,
  MbtiArchetype,
  PersonaProfile,
  SavedConversation,
  SessionStage,
  SwipeAction,
  SwipeStage,
  UserAccount,
} from '../models/decision.models';

interface SwipeStageSnapshot {
  stage: SwipeStage;
  stageHistory: SwipeAction[];
  keptByStage: Record<SwipeStage, DecisionCard[]>;
  discardedMbtis: Set<MbtiArchetype>;
}

export interface CounselorStatItem {
  persona: PersonaProfile;
  count: number;
  percentage: number;
}

const STORAGE_USER_KEY = 'personas_auth_user';
const STORAGE_GEMS_KEY = 'personas_gem_balance';
const STORAGE_REPLIES_KEY = 'personas_ai_reply_count';
const STORAGE_HISTORY_KEY = 'personas_conversation_history';
const STORAGE_COUNSELOR_CHOICES_KEY = 'personas_counselor_choices';
const STORAGE_DILEMMA_KEY = 'personas_last_dilemma';

@Injectable({ providedIn: 'root' })
export class DecisionSessionService {
  readonly currentUser = signal<UserAccount | null>(this.loadUser());
  readonly isAuthenticated = computed(() => this.currentUser() !== null);
  readonly gems = signal<number>(this.loadGems());
  readonly totalAiReplies = signal<number>(this.loadReplyCount());
  readonly repliesUntilNextGem = computed(() => 3 - (this.totalAiReplies() % 3));
  readonly history = signal<SavedConversation[]>(this.loadHistory());
  readonly counselorChoices = signal<MbtiArchetype[]>(this.loadCounselorChoices());

  readonly stage = signal<SessionStage>('home');
  readonly chatReturnStage = signal<'home' | 'conclusion'>('home');
  readonly dilemma = signal<string>(this.loadLastDilemma());
  readonly draftDilemma = signal<string>('');
  readonly activeDeck = signal<DecisionCard[]>([]);
  readonly stageHistory = signal<SwipeAction[]>([]);
  readonly stageSnapshots = signal<SwipeStageSnapshot[]>([]);
  readonly keptByStage = signal<Record<SwipeStage, DecisionCard[]>>({
    exploration: [],
    development: [],
    comparison: [],
  });
  readonly discardedMbtis = signal<Set<MbtiArchetype>>(new Set());
  readonly allDiscarded = signal<boolean>(false);
  readonly conclusions = signal<ConclusionOption[]>([]);
  readonly selectedConclusion = signal<ConclusionOption | null>(null);
  readonly messages = signal<ChatMessage[]>([]);
  readonly activeConversationId = signal<string | null>(null);

  readonly currentCard = computed(() => this.activeDeck()[0] ?? null);
  readonly remainingCount = computed(() => this.activeDeck().length);
  readonly canUndo = computed(
    () => this.stageHistory().length > 0 || this.stageSnapshots().length > 0
  );

  readonly counselorStats = computed<CounselorStatItem[]>(() => {
    const choices = this.counselorChoices();
    const total = choices.length;
    if (total === 0) {
      return [];
    }

    const counts = new Map<MbtiArchetype, number>();
    for (const mbti of choices) {
      counts.set(mbti, (counts.get(mbti) ?? 0) + 1);
    }

    const personaMap = new Map<MbtiArchetype, PersonaProfile>(
      ALL_16_PERSONAS.map((p) => [p.mbti, p])
    );

    const stats: CounselorStatItem[] = [];
    counts.forEach((count, mbti) => {
      const persona = personaMap.get(mbti);
      if (!persona) return;
      stats.push({
        persona,
        count,
        percentage: Math.round((count / total) * 100),
      });
    });

    return stats.sort((a, b) => b.count - a.count || a.persona.mbti.localeCompare(b.persona.mbti));
  });

  private councilPersonas: PersonaProfile[] = [];

  login(rawName: string, rawEmail: string): void {
    const email = rawEmail.trim();
    if (!email) return;
    const name = rawName.trim() || email.split('@')[0];
    const existing = this.currentUser();
    const user: UserAccount = {
      name,
      email,
      mbti: existing?.email === email ? existing.mbti : undefined,
      avatarUrl: existing?.email === email ? existing.avatarUrl : undefined,
    };
    this.currentUser.set(user);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
    this.stage.set('home');
  }

  logout(): void {
    this.currentUser.set(null);
    localStorage.removeItem(STORAGE_USER_KEY);
    this.stage.set('home');
  }

  setUserMbti(mbti: MbtiArchetype): void {
    const user = this.currentUser();
    if (!user) return;
    const updated: UserAccount = { ...user, mbti };
    this.currentUser.set(updated);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(updated));
  }

  setUserAvatar(avatarUrl: string | undefined): void {
    const user = this.currentUser();
    if (!user) return;
    const updated: UserAccount = { ...user, avatarUrl };
    this.currentUser.set(updated);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(updated));
  }

  addGems(amount: number): void {
    const updated = Math.max(0, this.gems() + amount);
    this.gems.set(updated);
    localStorage.setItem(STORAGE_GEMS_KEY, String(updated));
  }

  goHome(): void {
    this.allDiscarded.set(false);
    this.stage.set('home');
  }

  openProfile(): void {
    this.allDiscarded.set(false);
    this.stage.set('profile');
  }

  leaveChat(): void {
    if (this.chatReturnStage() === 'home' || this.conclusions().length === 0) {
      this.goHome();
      return;
    }
    this.stage.set('conclusion');
  }

  openCouncilIndex(): void {
    this.allDiscarded.set(false);
    this.stage.set('index');
  }

  startNewMeeting(): void {
    this.allDiscarded.set(false);
    this.draftDilemma.set('');
    this.activeDeck.set([]);
    this.stageHistory.set([]);
    this.stageSnapshots.set([]);
    this.keptByStage.set({ exploration: [], development: [], comparison: [] });
    this.discardedMbtis.set(new Set());
    this.conclusions.set([]);
    this.selectedConclusion.set(null);
    this.messages.set([]);
    this.activeConversationId.set(null);
    this.stage.set('triage');
  }

  openHistoryConversation(item: SavedConversation): void {
    this.allDiscarded.set(false);
    this.dilemma.set(item.dilemma);
    this.selectedConclusion.set(item.conclusion);
    this.messages.set([...item.messages]);
    this.activeConversationId.set(item.id);
    this.chatReturnStage.set('home');
    this.stage.set('continuation');
  }

  deleteHistoryConversation(id: string): void {
    const next = this.history().filter((item) => item.id !== id);
    this.history.set(next);
    localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(next));
  }

  submitTriageDraft(): void {
    this.startTriage(this.draftDilemma());
  }

  startTriage(rawDilemma: string): void {
    const clean = rawDilemma.trim();
    if (!clean) return;

    this.allDiscarded.set(false);
    this.dilemma.set(clean);
    this.draftDilemma.set('');
    localStorage.setItem(STORAGE_DILEMMA_KEY, clean);
    this.discardedMbtis.set(new Set());
    this.stageSnapshots.set([]);
    this.keptByStage.set({ exploration: [], development: [], comparison: [] });
    this.conclusions.set([]);
    this.selectedConclusion.set(null);
    this.messages.set([]);
    this.activeConversationId.set(null);

    this.councilPersonas = this.shuffle(ALL_16_PERSONAS);
    this.enterSwipeStage('exploration');
  }

  private enterSwipeStage(targetStage: SwipeStage): void {
    this.stage.set(targetStage);
    this.stageHistory.set([]);

    const discarded = this.discardedMbtis();
    const candidates = this.councilPersonas.filter((p) => !discarded.has(p.mbti));

    if (candidates.length === 0) {
      this.activeDeck.set([]);
      this.allDiscarded.set(true);
      return;
    }

    const cards: DecisionCard[] = candidates.map((persona) => ({
      id: crypto.randomUUID(),
      persona,
      stage: targetStage,
      headline: this.buildHeadline(persona, targetStage),
      argument: this.buildArgument(persona, targetStage, this.dilemma()),
      metaTag: this.buildMetaTag(targetStage),
    }));

    this.activeDeck.set(cards);
  }

  private shuffle<T>(items: T[]): T[] {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  private buildMetaTag(stage: SwipeStage): string {
    if (stage === 'exploration') return 'Brainstorming · Divergent Angle';
    if (stage === 'development') return 'Execution · Risks & Feasibility';
    return 'Trade-Offs · Cost vs. Benefit';
  }

  private buildHeadline(persona: PersonaProfile, stage: SwipeStage): string {
    if (stage === 'exploration') {
      return `Explore ${persona.lens.toLowerCase()}`;
    }
    if (stage === 'development') {
      return `Practical plan & key risk (${persona.mbti})`;
    }
    return `Trade-off check: ${persona.title}`;
  }

  private buildArgument(persona: PersonaProfile, stage: SwipeStage, dilemma: string): string {
    if (stage === 'exploration') {
      return `Brainstorming around "${dilemma}": ${persona.mbti} (${persona.title}) opens a path focused on ${persona.lens.toLowerCase()}—swipe right if this angle deserves deeper work.`;
    }
    if (stage === 'development') {
      return `To execute on "${dilemma}" via ${persona.lens.toLowerCase()}, map concrete steps first and watch the main friction point: overcommitting before validating real constraints.`;
    }
    return `Comparing scenarios for "${dilemma}": choosing ${persona.lens.toLowerCase()} gives higher upside in its domain, at the cost of trading away competing priorities.`;
  }

  swipe(direction: 'left' | 'right'): void {
    const card = this.currentCard();
    const currentStage = this.stage();
    if (
      !card ||
      (currentStage !== 'exploration' &&
        currentStage !== 'development' &&
        currentStage !== 'comparison')
    ) {
      return;
    }

    this.stageHistory.update((prev) => [...prev, { card, direction }]);

    if (direction === 'left') {
      this.discardedMbtis.update((prev) => {
        const next = new Set(prev);
        next.add(card.persona.mbti);
        return next;
      });
    } else {
      this.keptByStage.update((prev) => ({
        ...prev,
        [currentStage]: [...prev[currentStage], card],
      }));
    }

    const nextDeck = this.activeDeck()
      .slice(1)
      .filter((c) => !this.discardedMbtis().has(c.persona.mbti));

    this.activeDeck.set(nextDeck);

    if (nextDeck.length === 0) {
      const keptInStage = this.keptByStage()[currentStage];
      if (keptInStage.length === 0) {
        this.allDiscarded.set(true);
        return;
      }
      this.advanceAfterSwipeStage(currentStage);
    }
  }

  undoLastSwipe(): void {
    const currentStage = this.stage();
    if (
      currentStage !== 'exploration' &&
      currentStage !== 'development' &&
      currentStage !== 'comparison'
    ) {
      return;
    }

    const past = this.stageHistory();
    if (past.length > 0) {
      this.allDiscarded.set(false);
      const last = past[past.length - 1];
      this.stageHistory.set(past.slice(0, -1));

      if (last.direction === 'left') {
        this.discardedMbtis.update((prev) => {
          const next = new Set(prev);
          next.delete(last.card.persona.mbti);
          return next;
        });
      } else {
        this.keptByStage.update((prev) => ({
          ...prev,
          [currentStage]: prev[currentStage].filter((c) => c.id !== last.card.id),
        }));
      }

      this.activeDeck.update((current) => [last.card, ...current]);
      return;
    }

    const snapshots = this.stageSnapshots();
    if (snapshots.length === 0) {
      return;
    }

    const previous = snapshots[snapshots.length - 1];
    this.stageSnapshots.set(snapshots.slice(0, -1));
    this.allDiscarded.set(false);
    this.stage.set(previous.stage);
    this.discardedMbtis.set(new Set(previous.discardedMbtis));
    this.keptByStage.set({
      exploration: [...previous.keptByStage.exploration],
      development: [...previous.keptByStage.development],
      comparison: [...previous.keptByStage.comparison],
    });
    this.stageHistory.set([...previous.stageHistory]);
    this.activeDeck.set([]);
    this.undoLastSwipe();
  }

  private advanceAfterSwipeStage(completedStage: SwipeStage): void {
    const keptSnapshot = this.keptByStage();
    this.stageSnapshots.update((prev) => [
      ...prev,
      {
        stage: completedStage,
        stageHistory: [...this.stageHistory()],
        keptByStage: {
          exploration: [...keptSnapshot.exploration],
          development: [...keptSnapshot.development],
          comparison: [...keptSnapshot.comparison],
        },
        discardedMbtis: new Set(this.discardedMbtis()),
      },
    ]);

    if (completedStage === 'exploration') {
      this.enterSwipeStage('development');
      return;
    }
    if (completedStage === 'development') {
      this.enterSwipeStage('comparison');
      return;
    }
    this.buildConclusions();
  }

  private buildConclusions(): void {
    const discarded = this.discardedMbtis();
    const surviving = this.councilPersonas.filter((p) => !discarded.has(p.mbti));

    if (surviving.length === 0) {
      this.allDiscarded.set(true);
      return;
    }

    const options: ConclusionOption[] = surviving.map((persona) => ({
      id: crypto.randomUUID(),
      persona,
      verdict: `Lead with ${persona.lens.toLowerCase()}.`,
      summary: `Anchor your decision on "${this.dilemma()}" in ${persona.lens.toLowerCase()}. Validate the next step before committing fully.`,
      reasoning: `${persona.mbti} (${persona.title}) evaluates "${this.dilemma()}" through the lens of ${persona.lens.toLowerCase()}. Rather than optimizing for immediate comfort or external consensus, this archetype prioritizes structural coherence: test a small, reversible commitment first, observe real-world friction, and scale only when evidence confirms alignment.`,
    }));

    this.conclusions.set(options);
    this.stage.set('conclusion');
  }

  selectConclusionAndContinue(option: ConclusionOption): void {
    const convId = crypto.randomUUID();
    const initialMessages: ChatMessage[] = [
      {
        id: crypto.randomUUID(),
        sender: 'persona',
        text: `I've been sitting with what you shared about "${this.dilemma()}." You leaned toward my perspective—"${option.verdict.toLowerCase()}"—so let's look at this honestly together. What part of this choice still feels unresolved for you?`,
      },
    ];

    const updatedChoices = [...this.counselorChoices(), option.persona.mbti];
    this.counselorChoices.set(updatedChoices);
    localStorage.setItem(STORAGE_COUNSELOR_CHOICES_KEY, JSON.stringify(updatedChoices));

    this.selectedConclusion.set(option);
    this.messages.set(initialMessages);
    this.activeConversationId.set(convId);
    this.chatReturnStage.set('conclusion');
    this.stage.set('continuation');
    this.persistCurrentConversation();
  }

  sendMessage(rawText: string): { ok: boolean; reason?: 'no_gems' } {
    const text = rawText.trim().slice(0, 280);
    const chosen = this.selectedConclusion()?.persona;
    if (!text || !chosen) return { ok: false };

    const nextReplyNumber = this.totalAiReplies() + 1;
    const requiresGemCharge = nextReplyNumber % 3 === 0;

    if (this.gems() <= 0 || (requiresGemCharge && this.gems() < 1)) {
      return { ok: false, reason: 'no_gems' };
    }

    if (requiresGemCharge) {
      const remaining = Math.max(0, this.gems() - 1);
      this.gems.set(remaining);
      localStorage.setItem(STORAGE_GEMS_KEY, String(remaining));
    }

    this.totalAiReplies.set(nextReplyNumber);
    localStorage.setItem(STORAGE_REPLIES_KEY, String(nextReplyNumber));

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      sender: 'user',
      text,
    };

    const replyMsg: ChatMessage = {
      id: crypto.randomUUID(),
      sender: 'persona',
      text: `When you put it that way—"${text}"—the real tension becomes clearer. Viewed through ${chosen.lens.toLowerCase()}, what is the smallest concrete step you could take this week to test that instinct without burning bridges?`,
    };

    this.messages.update((prev) => [...prev, userMsg, replyMsg]);
    this.persistCurrentConversation();
    return { ok: true };
  }

  resetToCrossroads(): void {
    this.allDiscarded.set(false);
    this.draftDilemma.set(this.dilemma());
    this.stage.set('triage');
    this.activeDeck.set([]);
    this.stageHistory.set([]);
    this.stageSnapshots.set([]);
    this.keptByStage.set({ exploration: [], development: [], comparison: [] });
    this.discardedMbtis.set(new Set());
    this.conclusions.set([]);
    this.selectedConclusion.set(null);
    this.messages.set([]);
    this.activeConversationId.set(null);
  }

  private persistCurrentConversation(): void {
    const chosen = this.selectedConclusion();
    const id = this.activeConversationId();
    if (!chosen || !id) return;

    const entry: SavedConversation = {
      id,
      dilemma: this.dilemma(),
      conclusion: chosen,
      messages: [...this.messages()],
      updatedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    const existing = this.history().filter((item) => item.id !== id);
    const updated = [entry, ...existing];
    this.history.set(updated);
    localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(updated));
  }

  private loadUser(): UserAccount | null {
    try {
      const raw = localStorage.getItem(STORAGE_USER_KEY);
      return raw ? (JSON.parse(raw) as UserAccount) : null;
    } catch {
      return null;
    }
  }

  private loadGems(): number {
    const raw = localStorage.getItem(STORAGE_GEMS_KEY);
    if (raw === null) return 6;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : 6;
  }

  private loadReplyCount(): number {
    const raw = localStorage.getItem(STORAGE_REPLIES_KEY);
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
  }

  private loadHistory(): SavedConversation[] {
    try {
      const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
      return raw ? (JSON.parse(raw) as SavedConversation[]) : [];
    } catch {
      return [];
    }
  }

  private loadCounselorChoices(): MbtiArchetype[] {
    try {
      const raw = localStorage.getItem(STORAGE_COUNSELOR_CHOICES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as MbtiArchetype[]) : [];
    } catch {
      return [];
    }
  }

  private loadLastDilemma(): string {
    return localStorage.getItem(STORAGE_DILEMMA_KEY) ?? '';
  }
}
