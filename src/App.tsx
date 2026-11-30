import { useCallback, useState } from 'react'
import { GameProvider, useGameStore } from './hooks/useGameStore.ts'
import { useKeyboard } from './hooks/useKeyboard.ts'
import { I18nProvider } from './i18n/I18nContext.tsx'
import { BUNDLED_SETS } from './data/sets/index.ts'
import { HomeScreen } from './components/HomeScreen.tsx'
import { SetupScreen } from './components/SetupScreen.tsx'
import { BoardScreen } from './components/BoardScreen.tsx'
import { QuestionScreen } from './components/QuestionScreen.tsx'
import { RevealScreen } from './components/RevealScreen.tsx'
import { StealScreen } from './components/StealScreen.tsx'
import { FinalScreen } from './components/FinalScreen.tsx'
import { EditorScreen } from './components/EditorScreen.tsx'
import { SettingsScreen } from './components/SettingsScreen.tsx'
import { RulesScreen } from './components/RulesScreen.tsx'
import { PauseOverlay } from './components/PauseOverlay.tsx'
import { ShortcutsOverlay } from './components/ShortcutsOverlay.tsx'

const ScreenRouter = () => {
  const { state, dispatch } = useGameStore()
  const [showShortcuts, setShowShortcuts] = useState(false)

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen()
    } else {
      void document.exitFullscreen()
    }
  }, [])

  const handleToggleMute = useCallback(() => {
    dispatch({ type: 'PATCH_SETTINGS', patch: { muted: !state.settings.muted } })
  }, [dispatch, state.settings.muted])

  useKeyboard({
    state,
    dispatch,
    onToggleShortcuts: () => setShowShortcuts((v) => !v),
    onToggleFullscreen: handleToggleFullscreen,
    onToggleMute: handleToggleMute,
  })

  const phase = state.phase

  return (
    <>
      {phase === 'home' && <HomeScreen />}
      {phase === 'setup' && <SetupScreen />}
      {phase === 'board' && <BoardScreen />}
      {phase === 'question' && <QuestionScreen />}
      {phase === 'reveal' && <RevealScreen />}
      {phase === 'steal' && <StealScreen />}
      {phase === 'final' && <FinalScreen />}
      {phase === 'editor' && <EditorScreen />}
      {phase === 'settings' && <SettingsScreen />}
      {phase === 'rules' && <RulesScreen />}
      {phase === 'pause' && <PauseOverlay />}
      {showShortcuts && <ShortcutsOverlay onClose={() => setShowShortcuts(false)} />}
    </>
  )
}

const App = () => (
  <I18nProvider>
    <GameProvider sets={BUNDLED_SETS}>
      <ScreenRouter />
    </GameProvider>
  </I18nProvider>
)

export default App
