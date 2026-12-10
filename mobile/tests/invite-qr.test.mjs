import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inviteLinkPath, parseInviteQr } from '../src/features/groups/group-invites.ts';

const invite = 'ACAD-7K4P9M';
const path = inviteLinkPath(invite);

test('extrai o código dos links do app instalado e do Expo Go', () => {
  for (const link of [
    `challengeclub://${path}`,
    `challengeclub:///${path}`,
    `exp://192.168.0.20:8081/--/${path}`,
    `exps://projeto.exp.direct/--/${path}`,
    '  challengeclub://convite/acad%2D7k4p9m/?origem=qr#convite  ',
  ]) {
    assert.equal(parseInviteQr(link), invite, link);
  }
});

test('rejeita outros QRs, códigos incompletos e links malformados', () => {
  for (const payload of [
    invite,
    `https://example.com/${path}`,
    `challengeclub://checkin/${invite}`,
    `challengeclub://outro/${path}`,
    `exp://localhost:8081/${path}`,
    `challengeclub://${path}/extra`,
    'challengeclub://convite/ACAD-7K4P',
    'challengeclub://convite/ACAD-7K0P9M',
    'challengeclub://convite/ACAD%2',
  ]) {
    assert.equal(parseInviteQr(payload), null, payload);
  }
});
