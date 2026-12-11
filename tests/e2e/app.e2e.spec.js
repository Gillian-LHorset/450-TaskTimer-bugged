// TC-09 (parcours E2E succes) et TC-10 (parcours E2E erreur) — navigation reelle dans Vue 3,
// backend de test sur 3001 (base tasktimer_test), frontend Vite de test sur 5174.
import { test, expect } from '@playwright/test';

const CAPTURES = process.env.E2E_CAPTURE_DIR ?? null;

async function capture(page, nom) {
  if (CAPTURES) await page.screenshot({ path: `${CAPTURES}/${nom}.png`, fullPage: true });
}

test('TC-09 — Parcours E2E succes : liste au chargement, creation, modification, suppression persistees (CR-1, CR-3, CR-4, CR-6)', async ({ page }) => {
  // 1. La liste se charge a l'ouverture, sans aucune action (B-21)
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Tâches' })).toBeVisible();
  await capture(page, 'tc09-1-liste-au-chargement');
  await expect(page.locator('.list .item')).toHaveCount(2, { timeout: 5000 });
  await expect(page.locator('.list .item', { hasText: 'Tâche héritée 1' })).toHaveCount(1);

  // 2. Creation via le formulaire (B-01, B-15) — libelles francais (B-19)
  await page.getByPlaceholder('Titre…').fill('[Titre E2E]');
  await page.locator('select').first().selectOption('high');
  await page.getByPlaceholder('Description…').fill('[Desc E2E]');
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click();

  const item = page.locator('.list .item', { hasText: '[Titre E2E]' });
  await expect(item).toHaveCount(1);
  await expect(item).toContainText('Élevée'); // priorite affichee en francais (B-18)
  await capture(page, 'tc09-2-apres-creation');

  // 3. Persistance apres rechargement (CR-1, B-15)
  await page.reload();
  await expect(page.locator('.list .item', { hasText: '[Titre E2E]' })).toHaveCount(1, { timeout: 5000 });

  // 4. Modification via PUT sur le _id reel (CR-4, B-13)
  const itemApresReload = page.locator('.list .item', { hasText: '[Titre E2E]' });
  await itemApresReload.getByRole('button', { name: 'Modifier' }).click();
  // En mode edition le titre est la valeur d'un input (le filtre hasText ne matche plus) :
  // l'element en edition est l'item de liste contenant un champ input.
  const itemEnEdition = page.locator('.list .item').filter({ has: page.locator('input') });
  await itemEnEdition.locator('input').first().fill('[Titre E2E modifié]');
  await itemEnEdition.getByRole('button', { name: 'Enregistrer' }).click();

  const itemModifie = page.locator('.list .item', { hasText: '[Titre E2E modifié]' });
  await expect(itemModifie).toHaveCount(1);
  await capture(page, 'tc09-3-apres-modification');

  await page.reload();
  await expect(page.locator('.list .item', { hasText: '[Titre E2E modifié]' })).toHaveCount(1, { timeout: 5000 });

  // 5. Suppression persistee via DELETE (CR-4, B-14)
  const itemASupprimer = page.locator('.list .item', { hasText: '[Titre E2E modifié]' });
  await itemASupprimer.getByRole('button', { name: 'Supprimer' }).click();
  await expect(page.locator('.list .item', { hasText: '[Titre E2E modifié]' })).toHaveCount(0);
  await capture(page, 'tc09-4-apres-suppression');

  await page.reload();
  await expect(page.locator('.list .item', { hasText: '[Titre E2E modifié]' })).toHaveCount(0, { timeout: 5000 });
  await expect(page.locator('.list .item')).toHaveCount(2); // les tâches heritees restent

  // 6. Charte graphique de l'annexe A (CR-6, B-20) : #007BFF, survol #0056b3, Arial/Roboto 14px
  const boutonPrincipal = page.locator('.btn-primary').first();
  await expect(boutonPrincipal).toHaveCSS('background-color', 'rgb(0, 123, 255)');
  await boutonPrincipal.hover();
  await expect(boutonPrincipal).toHaveCSS('background-color', 'rgb(0, 86, 179)');
  const conteneur = page.locator('.container');
  await expect(conteneur).toHaveCSS('font-family', /Arial|Roboto/);
  await expect(conteneur).toHaveCSS('font-size', '14px');
});

test('TC-10 — Parcours E2E erreur : titre vide et backend injoignable (CR-2, CR-4, CR-6 ; B-15, B-16, B-17)', async ({ page }) => {
  const postsEmis = [];
  page.on('request', (req) => {
    if (req.method() === 'POST' && req.url().includes('/api/tasks')) postsEmis.push(req.url());
  });

  await page.goto('/');
  await expect(page.locator('.list .item')).not.toHaveCount(0, { timeout: 5000 }); // liste chargee a l'ouverture
  const compteInitial = await page.locator('.list .item').count();

  // a) Titre vide : aucun appel reseau, message visible, saisie conservee, aucun faux ajout (B-17, B-15)
  await page.getByPlaceholder('Titre…').fill('   ');
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click();

  const bandeau = page.locator('#errors');
  await expect(bandeau).toBeVisible();
  await expect(bandeau).toContainText('Erreur :');
  // Charte du bandeau d'erreur : #c1121f sur #ffeef0 (CR-6, B-20)
  await expect(bandeau).toHaveCSS('color', 'rgb(193, 18, 31)');
  await expect(bandeau).toHaveCSS('background-color', 'rgb(255, 238, 240)');
  await expect(page.locator('.list .item')).toHaveCount(compteInitial);
  await expect(page.getByPlaceholder('Titre…')).toHaveValue('   ');
  expect(postsEmis).toHaveLength(0);
  await capture(page, 'tc10-1-erreur-titre-vide');

  // b) Backend injoignable (requete avortee) : message visible, pas de faux succes, saisie conservee (B-15, B-16)
  await page.route('**/api/tasks', (route) => route.abort());
  await page.getByPlaceholder('Titre…').fill('Backend down');
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click();

  await expect(bandeau).toBeVisible();
  await expect(bandeau).toContainText('Erreur :');
  await expect(page.locator('.list .item')).toHaveCount(compteInitial);
  await expect(page.getByPlaceholder('Titre…')).toHaveValue('Backend down');
  await capture(page, 'tc10-2-erreur-backend-injoignable');
});
