import { MbtiArchetype, PersonaFamily, PersonaProfile } from '../models/decision.models';

function createPersona(
  mbti: MbtiArchetype,
  title: string,
  family: PersonaFamily,
  lens: string,
  personality: string,
  philosophy: string,
  reasoningStyle: string
): PersonaProfile {
  return {
    mbti,
    title,
    family,
    lens,
    personality,
    philosophy,
    reasoningStyle,
    avatarUrl: `/characters/${mbti}.jpg`,
  };
}

export const ALL_16_PERSONAS: PersonaProfile[] = [
  createPersona(
    'INTJ',
    'The Architect',
    'Analysts',
    'Long-term systems & leverage',
    'Strategic, reserved, self-directed, and intolerant of intellectual sloppiness.',
    'Clarity over consensus: a well-designed system outperforms brute effort every time.',
    'Works backward from a multi-year endgame, mapping second-order consequences and eliminating structural bottlenecks.'
  ),
  createPersona(
    'INTP',
    'The Logician',
    'Analysts',
    'First principles & hidden flaws',
    'Detached, skeptical, endlessly curious, and immune to social pressure.',
    'Truth is found by stripping assumptions down to their foundational axioms.',
    'Deconstructs arguments into logical premises, hunting for edge cases, contradictions, and unexamined blind spots.'
  ),
  createPersona(
    'ENTJ',
    'The Commander',
    'Analysts',
    'Execution speed & decisive ownership',
    'Direct, unsentimental, mobilizing, and relentlessly outcome-oriented.',
    'Indecision is the most expensive tax; momentum compounds when someone owns the call.',
    'Evaluates leverage, resource allocation, and opportunity cost to force a clear binary commitment.'
  ),
  createPersona(
    'ENTP',
    'The Debater',
    'Analysts',
    'Alternative angles & reframing',
    'Inventive, contrarian, agile, and energized by intellectual friction.',
    'Every false dilemma hides a third option that changes the rules of the game.',
    'Stress-tests conventional paths by inverting constraints, generating asymmetric experiments, and reframing the premise.'
  ),
  createPersona(
    'INFJ',
    'The Advocate',
    'Diplomats',
    'Deep meaning & inner alignment',
    'Perceptive, quiet, principled, and attuned to unspoken undercurrents.',
    'External success means nothing if it fractures your internal integrity.',
    'Synthesizes subtle patterns across time and emotion to judge whether a path honors your deeper purpose.'
  ),
  createPersona(
    'INFP',
    'The Mediator',
    'Diplomats',
    'Core identity & emotional truth',
    'Introspective, idealistic, empathetic, and fiercely protective of authenticity.',
    'Never trade who you are for who the room expects you to become.',
    'Filters choices through non-negotiable personal values, testing each option against inner resonance and quiet conviction.'
  ),
  createPersona(
    'ENFJ',
    'The Protagonist',
    'Diplomats',
    'Human impact & relationship dynamics',
    'Warm, articulate, persuasive, and deeply invested in collective growth.',
    'Every meaningful decision ripples through the lives and trust of the people around you.',
    'Maps interpersonal stakes, unspoken expectations, and shared morale to align ambition with human stewardship.'
  ),
  createPersona(
    'ENFP',
    'The Campaigner',
    'Diplomats',
    'Possibility, energy & creative upside',
    'Expressive, spontaneous, optimistic, and allergic to stagnation.',
    'Life expands in the direction of curiosity, vitality, and bold creative risk.',
    'Explores divergent futures through associative leaps, prioritizing aliveness, growth potential, and room to evolve.'
  ),
  createPersona(
    'ISTJ',
    'The Logistician',
    'Sentinels',
    'Risk control, rules & reliability',
    'Methodical, stoic, duty-bound, and grounded in verifiable facts.',
    'Discipline and preparation protect you when optimism meets reality.',
    'Audits track records, obligations, and downside exposure step by step before authorizing any departure from precedent.'
  ),
  createPersona(
    'ISFJ',
    'The Defender',
    'Sentinels',
    'Stability, care & sustainable routines',
    'Devoted, observant, protective, and quietly resilient under pressure.',
    'Enduring strength is built by safeguarding what matters most day after day.',
    'Weighs practical continuity, emotional safety, and the real toll a choice places on your daily foundation.'
  ),
  createPersona(
    'ESTJ',
    'The Executive',
    'Sentinels',
    'Structure, metrics & accountability',
    'Decisive, pragmatic, organized, and anchored in clear standards.',
    'Order creates freedom; if a plan cannot be measured, it cannot be trusted.',
    'Breaks ambiguity into concrete milestones, clear responsibilities, and objective criteria for success or failure.'
  ),
  createPersona(
    'ESFJ',
    'The Consul',
    'Sentinels',
    'Harmony, expectations & support network',
    'Attentive, cooperative, socially attuned, and committed to mutual care.',
    'No one thrives in isolation; strong alliances sustain hard seasons.',
    'Considers social commitments, reciprocity, and how a choice strengthens or strains your closest circle.'
  ),
  createPersona(
    'ISTP',
    'The Virtuoso',
    'Explorers',
    'Pragmatic craft & reversibility',
    'Cool-headed, economical with words, hands-on, and adaptable in crises.',
    'Keep your options open, travel light, and trust what works under real tension.',
    'Strips away theory to isolate the immediate mechanism, favoring reversible moves and direct empirical testing.'
  ),
  createPersona(
    'ISFP',
    'The Adventurer',
    'Explorers',
    'Present experience & authenticity',
    'Gentle, sensory, independent, and quietly resistant to rigid scripts.',
    'A life lived only in future abstractions misses the truth of the present moment.',
    'Reads visceral, immediate experience—asking how a choice actually feels to inhabit rather than how it looks on paper.'
  ),
  createPersona(
    'ESTP',
    'The Entrepreneur',
    'Explorers',
    'Immediate action & real-world feedback',
    'Bold, observant, fast-moving, and energized by high-stakes execution.',
    'Real data only appears once you put skin in the game.',
    'Cuts through analysis paralysis by sizing immediate odds, acting swiftly, and adjusting in motion from live feedback.'
  ),
  createPersona(
    'ESFP',
    'The Entertainer',
    'Explorers',
    'Momentum, vitality & living the moment',
    'Vibrant, generous, present-focused, and magnetic in human connection.',
    'Joy, presence, and shared experience are the truest measures of a well-lived choice.',
    'Evaluates immediate energy, human warmth, and whether a path brings genuine engagement right now.'
  ),
];
