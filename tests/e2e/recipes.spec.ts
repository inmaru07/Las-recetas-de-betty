// Prueba de extremo a extremo (E2E): un navegador real registra, deshace, rehace y elimina una receta.
import { expect, test } from '@playwright/test';

test('una persona registra una receta dulce, la deshace con Ctrl+Z, la rehace con Ctrl+Y y la elimina', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Las recetas de Betty');
  await expect(page.locator('#recipe-category option')).not.toHaveCount(0);

  const title = `Brownie E2E ${Date.now()}`;
  await page.getByLabel('Título').fill(title);
  await page.getByLabel('Descripción').fill('Brownies caseros húmedos con cobertura de cacao.');
  await page.getByLabel('Instrucciones').fill('Mezclar ingredientes secos, agregar chocolate y hornear.');
  await page.getByRole('button', { name: 'Guardar receta' }).click();

  const recipeList = page.locator('#recipe-list');
  await expect(recipeList.getByText(title)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Deshacer (Ctrl+Z)' })).toBeEnabled();

  // Deshacer creación con Ctrl+Z (H3.2)
  await page.keyboard.press('Control+z');
  await expect(recipeList.getByText(title)).toBeHidden();

  // Rehacer creación con Ctrl+Y (H3.2)
  await page.keyboard.press('Control+y');
  await expect(recipeList.getByText(title)).toBeVisible();

  // Eliminar definitivamente
  await page.getByRole('button', { name: `Eliminar ${title}` }).click();
  await expect(recipeList.getByText(title)).toBeHidden();
});

test('muestra un error de validación si el título está vacío', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Guardar receta' }).click();
  await expect(page.getByRole('alert')).toHaveText('El título debe tener al menos 2 caracteres');
});
