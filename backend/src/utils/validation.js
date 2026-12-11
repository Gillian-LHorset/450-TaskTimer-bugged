// Contrat explicite (lève A-03) : validateTaskPayload(body) retourne { ok: boolean, errors: string[] }.
export const PRIORITES = ['low', 'medium', 'high'];

export function validateTaskPayload(body) {
  const errors = [];
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  if (!title) errors.push('Le titre est obligatoire et ne peut pas être vide.');
  if (!PRIORITES.includes(body?.priority))
    errors.push('La priorité doit être low, medium ou high.');
  if (body?.description !== undefined && typeof body.description !== 'string')
    errors.push('La description doit être une chaîne de caractères.');
  return { ok: errors.length === 0, errors };
}
