export type Locale = 'it' | 'en' | 'es' | 'fr' | 'de' | 'pt' | 'nl' | 'pl' | 'ro' | 'sv' | 'ca'

export interface ShortcutRow {
  keys: string
  action: string
}

export interface Messages {
  home: {
    title: string
    subtitle: string
    newGame: string
    continue: string
    editor: string
    settings: string
    rules: string
    shortcutsHint: string
  }
  themes: {
    title: string
    subtitle: string
    search: string
    random: string
    randomHint: string
    empty: string
    back: string
  }
  setup: {
    title: string
    teams: string
    teamCount: string
    addTeam: string
    removeTeam: string
    randomOrder: string
    shuffling: string
    categories: string
    questionSet: string
    randomBoard: string
    selectedTheme: string
    changeTheme: string
    timer: string
    timerOff: string
    timerHint: string
    optionalRules: string
    steal: string
    doubleBet: string
    freeChoice: string
    sounds: string
    back: string
    start: string
    duplicateNames: string
    emptyNames: string
    setNotFound: string
  }
  board: {
    aria: string
    doubleBet: string
    doubleActive: string
    turnOf: string
    undo: string
    skipTurn: string
    pause: string
    correctScore: string
    reopen: string
    reopenSelect: string
    end: string
    endConfirm: string
    apply: string
    cancel: string
    team: string
    delta: string
    reason: string
    used: string
  }
  question: {
    doubleBanner: string
    revealAnswer: string
    answer: string
    correct: string
    wrong: string
    correctPts: string
    wrongPts: string
    pauseTimer: string
    resumeTimer: string
    trueLabel: string
    falseLabel: string
    timeLeft: string
    options: string
    selectHint: string
    confirm: string
    typeAnswer: string
  }
  reveal: {
    correct: string
    incorrect: string
    answer: string
    continue: string
    gained: string
    lost: string
  }
  steal: {
    title: string
    canTry: string
    start: string
    skip: string
    remainingOne: string
    remainingMany: string
  }
  final: {
    title: string
    early: string
    podium: string
    ranking: string
    stats: string
    correctCol: string
    wrongCol: string
    accuracy: string
    bestStreak: string
    bestCategory: string
    exportCsv: string
    exportPng: string
    rematch: string
    menu: string
  }
  editor: {
    title: string
    newSet: string
    importJson: string
    importFile: string
    empty: string
    edit: string
    export: string
    delete: string
    save: string
    cancel: string
    addCategory: string
    setName: string
    editSet: string
  }
  settings: {
    title: string
    audio: string
    volume: string
    mute: string
    animations: string
    intensity: string
    full: string
    reduced: string
    off: string
    reducedMotionNote: string
    language: string
    data: string
    reset: string
    resetConfirm: string
    confirmReset: string
    cancel: string
    back: string
  }
  rules: {
    title: string
    back: string
    goalTitle: string
    goal: string
    boardTitle: string
    board: string
    turnsTitle: string
    turns: string
    scoringTitle: string
    scoring: string
    optionalTitle: string
    optional: string
  }
  shortcuts: {
    title: string
    close: string
    rows: ShortcutRow[]
  }
  pause: {
    title: string
    hint: string
    resume: string
  }
  common: {
    points: string
    questions: string
    close: string
  }
}
