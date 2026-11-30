import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

test.describe('Puntata E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => localStorage.clear())
    await page.reload()
  })

  test('full short game with 3 teams and 3 categories', async ({ page }) => {
    test.setTimeout(60_000)
    await page.getByRole('button', { name: 'Nuova partita' }).click()
    await page.getByLabel('Numero di squadre').fill('3')
    await page.locator('#setup-catcount').fill('3')
    await page.locator('#setup-set').selectOption('set-classico')
    await page.getByText('Rubata', { exact: true }).click()
    await page.locator('#setup-timer').fill('0')
    await page.getByRole('button', { name: 'Inizia partita' }).click()
    await expect(page.getByRole('grid', { name: 'Tabellone domande' })).toBeVisible()

    await page.getByRole('gridcell').filter({ hasText: '100' }).first().click()
    await expect(page.getByLabel('Corretta (C)')).toBeVisible()
    await page.getByLabel('Corretta (C)').click()
    await expect(page.getByText('Risposta corretta')).toBeVisible()
    await page.getByRole('button', { name: 'Continua' }).click()

    await page.getByRole('gridcell').filter({ hasText: '100' }).first().click()
    await page.getByLabel('Errata (S)').click()
    await expect(page.getByRole('heading', { name: 'Rubata' })).toBeVisible()
    await page.getByRole('button', { name: 'Inizia rubata' }).click()
    await page.getByLabel('Corretta (C)').click()
    await page.getByRole('button', { name: 'Continua' }).click()

    await expect(page.getByRole('grid')).toBeVisible({ timeout: 10000 })
    await page.getByRole('button', { name: 'Annulla' }).click()
    if (await page.getByRole('button', { name: 'Continua' }).isVisible().catch(() => false)) {
      await page.getByRole('button', { name: 'Continua' }).click()
    }
    await expect(page.getByRole('grid')).toBeVisible()
    await page.getByRole('button', { name: 'Correggi punteggio' }).click()
    await page.getByLabel('Variazione').fill('50')
    await page.getByLabel('Motivo').fill('Bonus host')
    await page.getByRole('button', { name: 'Applica' }).click()

    await page.reload()
    await expect(page.getByRole('button', { name: 'Continua partita' })).toBeVisible()
    await page.getByRole('button', { name: 'Continua partita' }).click()
    await expect(page.getByRole('grid')).toBeVisible()

    page.once('dialog', (d) => d.accept())
    await page.getByRole('button', { name: 'Termina' }).click()
    await expect(page.getByText(/Classifica finale/i)).toBeVisible()
  })

  test('layouts for 1 and 20 teams without overflow', async ({ page }) => {
    for (const count of [1, 20]) {
      await page.goto('/')
      await page.evaluate(() => localStorage.clear())
      await page.reload()
      await page.getByRole('button', { name: 'Nuova partita' }).click()
      await page.getByLabel('Numero di squadre').fill(String(count))
      await page.locator('#setup-catcount').fill('3')
      await page.locator('#setup-set').selectOption('set-classico')
      await page.locator('#setup-timer').fill('0')
      await page.getByRole('button', { name: 'Inizia partita' }).click()
      await expect(page.getByRole('region', { name: 'Punteggi' })).toBeVisible()
      const overflowX = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 4)
      expect(overflowX).toBe(false)
    }
  })

  test('invalid JSON import shows Italian error', async ({ page }) => {
    await page.getByRole('button', { name: 'Editor domande' }).click()
    await page.getByLabel('Importa file JSON').setInputFiles(path.join(__dirname, 'fixtures/invalid-set.json'))
    await expect(page.getByRole('alert')).toContainText(/Errore|non valido|campo|domanda/i)
  })

  test('accessibility axe on home and setup', async ({ page }) => {
    const home = await new AxeBuilder({ page }).analyze()
    expect(home.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([])

    await page.getByRole('button', { name: 'Nuova partita' }).click()
    const setup = await new AxeBuilder({ page }).analyze()
    expect(setup.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([])
  })

  test('english UI language switch', async ({ page }) => {
    await page.getByRole('button', { name: 'English' }).click()
    await expect(page.getByRole('button', { name: 'New game' })).toBeVisible()
    await page.getByRole('button', { name: 'New game' }).click()
    await expect(page.getByRole('heading', { name: 'New game' })).toBeVisible()
  })
})
