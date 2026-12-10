import type { Challenge, PresetId } from './presets';

const summaries: Record<PresetId, string> = {
  gym: 'cada ida à academia vale um check-in por dia',
  reading: 'cada dia em que você leu vale um registro',
  early_bird: 'contam os check-ins feitos antes das 8h',
  late: 'contam os atrasos registrados de segunda a sexta',
  qr_checkin: 'só contam os check-ins confirmados com o QR de outro membro',
  phone_down: 'pegar o celular no rolê vale uma marcação',
  no_delivery: 'pedir delivery vale uma marcação',
  swear_jar: 'falar um palavrão no grupo vale uma marcação',
  custom: 'cada registro válido soma à contagem do desafio',
};

export function getChallengeSummary(challenge: Pick<Challenge, 'preset' | 'periodKind' | 'stakes'>): string {
  const period = challenge.periodKind === 'week' ? 'toda semana' : 'todo mês';
  const stakes = challenge.stakes.trim();
  const ending = stakes && !/[.!?]$/.test(stakes) ? `${stakes}.` : stakes;
  return `${period}, ${summaries[challenge.preset]}.${ending ? ` ${ending}` : ''}`;
}
