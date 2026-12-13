export type MbtiArchetype =
  | 'INTJ' | 'INTP' | 'ENTJ' | 'ENTP'
  | 'INFJ' | 'INFP' | 'ENFJ' | 'ENFP'
  | 'ISTJ' | 'ISFJ' | 'ESTJ' | 'ESFJ'
  | 'ISTP' | 'ISFP' | 'ESTP' | 'ESFP';

export type PersonaFamily = 'Analysts' | 'Diplomats' | 'Sentinels' | 'Explorers';

export type SwipeStage = 'exploration' | 'development' | 'comparison';
export type SessionStage =
  | 'home'
  | 'interlude'
  | 'index'
  | 'profile'
  | 'triage'
  | SwipeStage
  | 'conclusion'
  | 'continuation';

export interface PersonaProfile {
  mbti: MbtiArchetype;
  title: string;
  family: PersonaFamily;
  lens: string;
  personality: string;
  philosophy: string;
  reasoningStyle: string;
  avatarUrl: string;
}

export interface DecisionCard {
  id: string;
  persona: PersonaProfile;
  stage: SwipeStage;
  headline: string;
  argument: string;
  metaTag: string;
}

export interface ConclusionOption {
  id: string;
  persona: PersonaProfile;
  verdict: string;
  summary: string;
  reasoning: string;
}

export interface SwipeAction {
  card: DecisionCard;
  direction: 'left' | 'right';
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'persona';
  text: string;
}

export interface UserAccount {
  name: string;
  email: string;
  mbti?: MbtiArchetype;
  avatarUrl?: string;
}

export interface SavedConversation {
  id: string;
  dilemma: string;
  conclusion: ConclusionOption;
  messages: ChatMessage[];
  updatedAt: string;
}
