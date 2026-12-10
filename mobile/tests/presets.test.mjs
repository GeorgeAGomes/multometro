import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getChallengeSummary } from '../src/features/groups/challenge-summary.ts';
import { challengePresets, createChallengeFromPreset } from '../src/features/groups/presets.ts';

const timezone = 'America/Sao_Paulo';
const results = Object.fromEntries(challengePresets.map((preset) => [
  preset.id, createChallengeFromPreset(preset, timezone),
]));

test('inclui os nove presets em ordem e com conteúdo para os cartões', () => {
  assert.deepEqual(challengePresets.map(({ id }) => id), [
    'gym', 'reading', 'early_bird', 'late', 'qr_checkin', 'phone_down', 'no_delivery', 'swear_jar', 'custom',
  ]);
  for (const { icon, section, title, subtitle } of challengePresets) {
    assert.ok(icon && section && title && subtitle);
  }
});

test('cada preset gera um desafio completo com os padrões do grupo', () => {
  for (const [id, challenge] of Object.entries(results)) {
    assert.equal(challenge.preset, id);
    assert.equal(challenge.timezone, timezone);
    assert.equal(challenge.periodKind, 'month');
    assert.equal(challenge.dailyLimit, 1);
    assert.equal(challenge.entryMode, 'declare');
    assert.equal(challenge.noRecordPolicy, 'separate');
    assert.ok(challenge.stakes.length <= 120);
    assert.equal(challenge.highlight, id === 'custom' ? 'winner' : 'loser');
  }
  assert.equal(results.custom.stakes, '');
});

test('separa as regras de pontualidade, janela de horário e QR', () => {
  assert.deepEqual(results.late.countedWeekdays, [1, 2, 3, 4, 5]);
  assert.equal(results.early_bird.timeWindowBefore, '08:00');
  assert.deepEqual(Object.keys(results).filter((id) => results[id].requiresQR), ['qr_checkin']);
  assert.equal(results.qr_checkin.whoCanRecord, 'self');
});

test('mantém direção do ranking e permissões conforme cada preset', () => {
  assert.deepEqual(Object.keys(results).filter((id) => results[id].winnerRule === 'fewest'), [
    'late', 'phone_down', 'no_delivery', 'swear_jar',
  ]);
  assert.deepEqual(Object.keys(results).filter((id) => results[id].whoCanRecord === 'anyone'), [
    'late', 'phone_down', 'swear_jar',
  ]);
  assert.deepEqual(Object.keys(results).filter((id) => results[id].whoCanDelete === 'admin'), ['late', 'swear_jar']);
});

test('editar o calendário de um grupo não muda o preset nem outro grupo', () => {
  const gym = challengePresets[0];
  const first = createChallengeFromPreset(gym, timezone);
  first.countedWeekdays.pop();
  assert.deepEqual(createChallengeFromPreset(gym, timezone).countedWeekdays, [0, 1, 2, 3, 4, 5, 6]);
});

test('o resumo usa o período e o combinado escolhidos no formulário', () => {
  assert.equal(
    getChallengeSummary({ preset: 'gym', periodKind: 'week', stakes: ' Quem for menos paga o açaí! ' }),
    'toda semana, cada ida à academia vale um check-in por dia. Quem for menos paga o açaí!',
  );
  assert.equal(
    getChallengeSummary({ preset: 'custom', periodKind: 'month', stakes: '  ' }),
    'todo mês, cada registro válido soma à contagem do desafio.',
  );
});
