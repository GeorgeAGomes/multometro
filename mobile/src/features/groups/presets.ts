import type Ionicons from '@expo/vector-icons/Ionicons';

export type PresetId =
  | 'gym'
  | 'reading'
  | 'early_bird'
  | 'late'
  | 'qr_checkin'
  | 'phone_down'
  | 'no_delivery'
  | 'swear_jar'
  | 'custom';

type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type Challenge = {
  preset: PresetId;
  stakes: string;
  winnerRule: 'most' | 'fewest';
  highlight: 'winner' | 'loser';
  periodKind: 'week' | 'month';
  timezone: string;
  countedWeekdays: Weekday[];
  dailyLimit: number;
  entryMode: 'declare' | 'clock_in';
  expectedTime: string;
  toleranceMinutes: number;
  timeWindowBefore: string | null;
  noRecordPolicy: 'ignore' | 'count' | 'separate';
  whoCanRecord: 'self' | 'anyone';
  whoCanDelete: 'author_admin' | 'admin';
  requiresQR: boolean;
};

type ChallengeDefaults = Omit<Challenge, 'preset' | 'timezone' | 'countedWeekdays'> & {
  readonly countedWeekdays: readonly Weekday[];
};

type ChallengePreset = {
  id: PresetId;
  section: 'Hábitos' | 'Pontualidade e presença' | 'Brincadeiras da turma' | 'Mais ideias' | 'Do seu jeito';
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  challenge: Readonly<ChallengeDefaults>;
};

const defaults = {
  stakes: '',
  winnerRule: 'most',
  highlight: 'loser',
  periodKind: 'month',
  countedWeekdays: [0, 1, 2, 3, 4, 5, 6],
  dailyLimit: 1,
  entryMode: 'declare',
  expectedTime: '09:00',
  toleranceMinutes: 10,
  timeWindowBefore: null,
  noRecordPolicy: 'separate',
  whoCanRecord: 'self',
  whoCanDelete: 'author_admin',
  requiresQR: false,
} as const satisfies ChallengeDefaults;

export const challengePresets = [
  {
    id: 'gym',
    section: 'Hábitos',
    title: 'Academia',
    subtitle: 'Mais check-ins no mês vence',
    icon: 'barbell-outline',
    challenge: { ...defaults, stakes: 'Quem for menos paga o açaí' },
  },
  {
    id: 'reading',
    section: 'Hábitos',
    title: 'Leitura diária',
    subtitle: 'Um registro por dia em que leu',
    icon: 'book-outline',
    challenge: { ...defaults, stakes: 'Quem ler menos escolhe o próximo livro' },
  },
  {
    id: 'early_bird',
    section: 'Hábitos',
    title: 'Madrugador',
    subtitle: 'Só conta check-in antes das 8h',
    icon: 'alarm-outline',
    challenge: { ...defaults, timeWindowBefore: '08:00', stakes: 'Quem acordar menos cedo faz o café' },
  },
  {
    id: 'late',
    section: 'Pontualidade e presença',
    title: 'Atrasos no trabalho',
    subtitle: 'Qualquer um marca o atraso do outro',
    icon: 'time-outline',
    challenge: {
      ...defaults, countedWeekdays: [1, 2, 3, 4, 5], winnerRule: 'fewest',
      whoCanRecord: 'anyone', whoCanDelete: 'admin', stakes: 'Quem atrasar mais paga uma Coca',
    },
  },
  {
    id: 'qr_checkin',
    section: 'Pontualidade e presença',
    title: 'Check-in com QR',
    subtitle: 'Precisa do QR de outro membro',
    icon: 'qr-code-outline',
    challenge: { ...defaults, requiresQR: true, stakes: 'Quem faltar mais no futebol paga a quadra' },
  },
  {
    id: 'phone_down',
    section: 'Brincadeiras da turma',
    title: 'Celular na mesa',
    subtitle: 'Quem pegar o celular no rolê ganha uma marca',
    icon: 'phone-portrait-outline',
    challenge: {
      ...defaults, winnerRule: 'fewest', whoCanRecord: 'anyone', stakes: 'Quem mexer mais paga a sobremesa',
    },
  },
  {
    id: 'no_delivery',
    section: 'Mais ideias',
    title: 'Sem delivery',
    subtitle: 'Cada pedido conta; quem pedir mais perde',
    icon: 'fast-food-outline',
    challenge: { ...defaults, winnerRule: 'fewest', stakes: 'Quem pedir mais cozinha para a turma' },
  },
  {
    id: 'swear_jar',
    section: 'Mais ideias',
    title: 'Pote do palavrão',
    subtitle: 'Qualquer um marca; quem falar mais paga',
    icon: 'chatbubble-outline',
    challenge: {
      ...defaults, winnerRule: 'fewest', whoCanRecord: 'anyone',
      whoCanDelete: 'admin', stakes: 'Quem falar mais paga a rodada',
    },
  },
  {
    id: 'custom',
    section: 'Do seu jeito',
    title: 'Personalizado',
    subtitle: 'Comece do zero e escolha cada regra',
    icon: 'options-outline',
    challenge: { ...defaults, highlight: 'winner' },
  },
] as const satisfies readonly ChallengePreset[];

export function createChallengeFromPreset(preset: ChallengePreset, timezone: string): Challenge {
  return {
    ...preset.challenge,
    preset: preset.id,
    timezone,
    countedWeekdays: [...preset.challenge.countedWeekdays],
  };
}
