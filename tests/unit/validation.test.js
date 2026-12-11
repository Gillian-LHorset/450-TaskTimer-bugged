// TC-01 et TC-02 — Tests unitaires de la validation (sans base ni reseau).
// Le contrat attendu (S-03 / A-03) : validateTaskPayload(body) -> { ok: boolean, errors: string[] }
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateTaskPayload } from '../../backend/src/utils/validation.js';

test('TC-01 — Validation unitaire : titre vide ou espace refuse (CR-2)', () => {
  const vide = validateTaskPayload({ title: '', priority: 'medium' });
  assert.equal(
    vide.ok,
    false,
    `titre vide attendu refuse, observe : ${JSON.stringify(vide)}`
  );
  assert.ok(
    (vide.errors ?? []).some((e) => /titre/i.test(String(e))),
    `erreur explicite sur le titre attendue, observe : ${JSON.stringify(vide.errors)}`
  );

  const espaces = validateTaskPayload({ title: '   ', priority: 'medium' });
  assert.equal(espaces.ok, false, `titre "   " attendu refuse, observe : ${JSON.stringify(espaces)}`);

  const absent = validateTaskPayload({ priority: 'medium' });
  assert.equal(absent.ok, false, `titre absent attendu refuse, observe : ${JSON.stringify(absent)}`);
});

test('TC-02 — Validation unitaire : priorite hors low/medium/high refusee (CR-2)', () => {
  for (const priorite of ['urgent', 1, null, undefined]) {
    const r = validateTaskPayload({ title: 'Tâche test', priority: priorite });
    assert.equal(
      r.ok,
      false,
      `priorite ${JSON.stringify(priorite)} attendue refusee, observe : ${JSON.stringify(r)}`
    );
    assert.ok(
      (r.errors ?? []).some((e) => /priorit/i.test(String(e))),
      `erreur explicite sur la priorite attendue, observe : ${JSON.stringify(r.errors)}`
    );
  }

  // Cas valides : les trois priorites, avec et sans description facultative
  for (const priorite of ['low', 'medium', 'high']) {
    const avecDesc = validateTaskPayload({ title: 'Tâche test', priority: priorite, description: 'ok' });
    assert.equal(avecDesc.ok, true, `payload valide attendu accepte (${priorite}), observe : ${JSON.stringify(avecDesc)}`);
    const sansDesc = validateTaskPayload({ title: 'Tâche test', priority: priorite });
    assert.equal(sansDesc.ok, true, `payload sans description attendu accepte (${priorite}), observe : ${JSON.stringify(sansDesc)}`);
  }
});
