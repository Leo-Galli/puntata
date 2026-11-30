import { test, expect } from '@playwright/test'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.join(__dirname, '../docs/screenshots')

test.beforeAll(() => {
  fs.mkdirSync(outDir, { recursive: true })
})

test('capture board and question screenshots', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 })
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()

  await page.getByRole('button', { name: 'Nuova partita' }).click()
  await page.getByLabel('Numero di squadre').fill('4')
  await page.locator('#setup-catcount').fill('6')
  await page.locator('#setup-set').selectOption('set-classico')
  await page.locator('#setup-timer').fill('0')
  await page.getByRole('button', { name: 'Inizia partita' }).click()
  await expect(page.getByRole('grid')).toBeVisible()
  await page.screenshot({ path: path.join(outDir, 'board-1080.png'), fullPage: true })

  await page.getByRole('gridcell').filter({ hasText: '200' }).first().click()
  await expect(page.getByRole('heading', { level: 2 })).toBeVisible()
  await page.screenshot({ path: path.join(outDir, 'question-1080.png'), fullPage: true })
})
