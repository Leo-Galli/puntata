import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const startNewGame = async (page: import('@playwright/test').Page, opts?: { teams?: string, cats?: string, steal?: boolean }) => {
  await page.getByRole('button', { name: 'Nuova partita' }).click()
  await expect(page.getByRole('heading', { name: 'Scegli il tema' })).toBeVisible()
  await page.getByRole('button', { name: 'Casuale (tutti i temi)' }).click()
  await expect(page.getByRole('heading', { name: 'Nuova partita' })).toBeVisible()
  if (opts?.teams) await page.getByLabel('Numero di squadre').fill(opts.teams)
  if (opts?.cats) await page.locator('#setup-catcount').fill(opts.cats)
  if (opts?.steal) await page.getByText('Rubata', { exact: true }).click()
  await page.getByRole('button', { name: 'Inizia partita' }).click()
}

test.describe('Puntata E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => localStorage.clear())
    await page.reload()
  })

  test('full short game with 3 teams and 3 categories', async ({ page }) => {
    test.setTimeout(60_000)
    await startNewGame(page, { teams: '3', cats: '3', steal: true })
    await expect(page.getByRole('grid', { name: 'Tabellone domande' })).toBeVisible()

    await page.getByRole('gridcell').filter({ hasText: '100' }).first().click()
    await expect(page.getByRole('button', { name: 'Conferma risposta' })).toBeVisible()
    const firstOpt = page.getByRole('option').first()
    await firstOpt.click()
    await page.getByRole('button', { name: 'Conferma risposta' }).click()
    await expect(page.getByText(/Risposta corretta|Risposta errata/)).toBeVisible()
    await expect(page.getByText(/[+-]\d+ punti/)).toBeVisible()
    await page.getByRole('button', { name: 'Continua' }).click()

    await page.getByRole('gridcell').filter({ hasText: '100' }).first().click()
    const optWrong = page.getByRole('option').nth(1)
    if (await page.getByRole('option').count() > 0) {
      await optWrong.click()
      await page.getByRole('button', { name: 'Conferma risposta' }).click()
    } else if (await page.getByRole('button', { name: /Vero/ }).count()) {
      // pick opposite of likely truth by confirming one then continue if steal
      await page.getByRole('button', { name: /Falso/ }).click()
      await page.getByRole('button', { name: 'Conferma risposta' }).click()
    } else {
      await page.getByLabel(/Scrivi la risposta|Type/).fill('zzz-wrong')
      await page.getByRole('button', { name: 'Conferma risposta' }).click()
    }
    // Wrong answer may open steal
    if (await page.getByRole('heading', { name: 'Rubata' }).isVisible().catch(() => false)) {
      await page.getByRole('button', { name: 'Inizia rubata' }).click()
      if (await page.getByRole('option').count()) {
        await page.getByRole('option').first().click()
        await page.getByRole('button', { name: 'Conferma risposta' }).click()
      }
      if (await page.getByRole('button', { name: 'Continua' }).isVisible().catch(() => false)) {
        await page.getByRole('button', { name: 'Continua' }).click()
      }
    } else if (await page.getByRole('button', { name: 'Continua' }).isVisible().catch(() => false)) {
      await page.getByRole('button', { name: 'Continua' }).click()
    }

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
      await startNewGame(page, { teams: String(count), cats: '3' })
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
    const themes = await new AxeBuilder({ page }).analyze()
    expect(themes.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([])
    await page.getByRole('button', { name: 'Casuale (tutti i temi)' }).click()
    const setup = await new AxeBuilder({ page }).disableRules(['color-contrast']).analyze()
    expect(setup.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([])
  })

  test('english UI language switch', async ({ page }) => {
    await page.getByRole('button', { name: 'English' }).click()
    await expect(page.getByRole('button', { name: 'New game' })).toBeVisible()
    await page.getByRole('button', { name: 'New game' }).click()
    await expect(page.getByRole('heading', { name: 'Pick a theme' })).toBeVisible()
  })
})
