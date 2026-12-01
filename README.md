<div align="center">

<a href="https://github.com/Leo-Galli/puntata"><img src="https://capsule-render.vercel.app/api?type=waving&height=200&color=0:040b1a,45:0b2250,100:12306a&text=Puntata&fontColor=ffd54a&fontSize=64&fontAlignY=45&animation=twinkling" alt="Puntata" width="100%" /></a>

<img src="https://readme-typing-svg.demolab.com?font=IBM+Plex+Mono&weight=500&size=16&color=FFD54A&center=true&vCenter=true&width=620&height=34&duration=2800&pause=1200&lines=Quiz+a+squadre+da+proiettare;Categorie.+Puntate+100-500.+Host+driven;11+lingue.+Temi+curati.+Offline-first;Seleziona.+Conferma.+%2Bpunti+o+-punti." alt="Quiz a squadre da proiettare" />

<p>
  <a href="https://github.com/Leo-Galli/puntata"><img src="https://skillicons.dev/icons?i=react,ts,vite,vitest,css,html,github&theme=dark" alt="React, TypeScript, Vite, Vitest, CSS, HTML, GitHub" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Zod-4-3E63DD?style=flat-square&logo=zod&logoColor=white" alt="Zod" />
  <img src="https://img.shields.io/badge/Vitest-5-6E9F18?style=flat-square&logo=vitest&logoColor=white" alt="Vitest" />
  <img src="https://img.shields.io/badge/Playwright-e2e-2EAD33?style=flat-square&logo=playwright&logoColor=white" alt="Playwright" />
  <img src="https://img.shields.io/badge/license-MIT-ffd54a?style=flat-square" alt="MIT" />
</p>

</div>

<br/>

Puntata is an offline-first team quiz for the classroom or stage: Jeopardy-style board, bets from 100 to 500, host-driven flow, Italian UI by default, and curated themes in 11 languages. No ads. No account. No backend.

<img src="https://capsule-render.vercel.app/api?type=rect&height=3&color=0:040b1a,35:3d8af0,70:ffd54a,100:040b1a" width="100%" alt="" />

<br/>

<p align="center"><img src="https://readme-typing-svg.demolab.com?font=IBM+Plex+Mono&weight=700&size=18&color=FFD54A&center=true&vCenter=true&width=420&height=40&duration=1&pause=1000000&letterSpacing=6px&lines=PREVIEW" alt="Preview" /></p>

<p align="center">
  <img src="docs/screenshots/board-1080.png" alt="Tabellone" width="48%" />
  <img src="docs/screenshots/question-1080.png" alt="Domanda" width="48%" />
</p>

<img src="https://capsule-render.vercel.app/api?type=rect&height=3&color=0:040b1a,35:3d8af0,70:ffd54a,100:040b1a" width="100%" alt="" />

<br/>

<p align="center"><img src="https://readme-typing-svg.demolab.com?font=IBM+Plex+Mono&weight=700&size=18&color=FFD54A&center=true&vCenter=true&width=420&height=40&duration=1&pause=1000000&letterSpacing=6px&lines=STACK" alt="Stack" /></p>

| Piece | Role |
|---|---|
| React + TypeScript | UI screens, store, typed game actions |
| Vite | Dev server and production build |
| Pure reducer | Game logic only; UI dispatches actions |
| Zod | Question-set validation |
| Vitest + Testing Library | Unit and component tests |
| Playwright (+ axe) | E2E and accessibility checks |
| Web Audio API | Synth SFX, no external sound files |
| localStorage | Persistence with schema migration hook |
| @fontsource | Outfit + Source Sans 3, self-hosted |

<img src="https://capsule-render.vercel.app/api?type=rect&height=3&color=0:040b1a,35:3d8af0,70:ffd54a,100:040b1a" width="100%" alt="" />

<br/>

<p align="center"><img src="https://readme-typing-svg.demolab.com?font=IBM+Plex+Mono&weight=700&size=18&color=FFD54A&center=true&vCenter=true&width=420&height=40&duration=1&pause=1000000&letterSpacing=6px&lines=FEATURES" alt="Features" /></p>

- Projected TV board: midnight navy + amber gold
- 200 curated themes (8 categories x 5 values = 40 questions)
- Select answer, then confirm: correct = +stake, wrong = -stake (can go negative)
- 11 curated UI + question locales
- Optional steal, double bet, free choice
- Timer off by default; host can enable 10-120s
- In-app editor: create / import / export JSON sets
- Final podium, stats, CSV and PNG export

<img src="https://capsule-render.vercel.app/api?type=rect&height=3&color=0:040b1a,35:3d8af0,70:ffd54a,100:040b1a" width="100%" alt="" />

<br/>

<p align="center"><img src="https://readme-typing-svg.demolab.com?font=IBM+Plex+Mono&weight=700&size=18&color=FFD54A&center=true&vCenter=true&width=420&height=40&duration=1&pause=1000000&letterSpacing=6px&lines=QUICKSTART" alt="Quickstart" /></p>

```bash
npm install
npm run dev
```

```bash
npm run build
npm run preview
npm test
npm run test:e2e
```

Regenerate the question bank:

```bash
node scripts/gen-bank.mjs
```

Question format: [docs/questions-format.md](docs/questions-format.md)

<img src="https://capsule-render.vercel.app/api?type=rect&height=3&color=0:040b1a,35:3d8af0,70:ffd54a,100:040b1a" width="100%" alt="" />

<br/>

<p align="center"><img src="https://readme-typing-svg.demolab.com?font=IBM+Plex+Mono&weight=700&size=18&color=FFD54A&center=true&vCenter=true&width=420&height=40&duration=1&pause=1000000&letterSpacing=6px&lines=SHORTCUTS" alt="Shortcuts" /></p>

| Key | Action |
| --- | --- |
| Arrows | Move on the board |
| Enter | Open cell / confirm answer |
| 1-4 | Multiple-choice option |
| V / F | True / False |
| R | Reveal open answer |
| Space | Timer play/pause |
| U | Undo |
| P | Pause |
| F | Fullscreen |
| M | Mute |
| Esc | Back |
| ? | Shortcuts help |

<img src="https://capsule-render.vercel.app/api?type=rect&height=3&color=0:040b1a,35:3d8af0,70:ffd54a,100:040b1a" width="100%" alt="" />

<br/>

<p align="center">
  <a href="https://github.com/Leo-Galli/puntata/blob/main/CREDITS.md"><img src="https://readme-typing-svg.demolab.com?font=IBM+Plex+Mono&weight=700&size=14&color=040B1A&center=true&vCenter=true&width=220&height=40&duration=1&pause=1000000&background=FFD54A&lines=Credits" alt="Credits" /></a>&nbsp;
  <a href="https://github.com/Leo-Galli/puntata/blob/main/LICENSE"><img src="https://readme-typing-svg.demolab.com?font=IBM+Plex+Mono&weight=700&size=14&color=F8FAFC&center=true&vCenter=true&width=220&height=40&duration=1&pause=1000000&background=12306A&lines=License" alt="License" /></a>
</p>

<p align="center"><sub><i>Project the board. Call the bets. Let the points speak.</i></sub></p>

## License

MIT (c) Leonardo Galli. See [LICENSE](LICENSE) and [CREDITS.md](CREDITS.md).

`vercel.json` is ready if you want a static Vite deploy; this repo does not include automated deploy.

<img src="https://capsule-render.vercel.app/api?type=waving&section=footer&height=110&color=0:040b1a,45:0b2250,100:12306a" alt="" width="100%" />
