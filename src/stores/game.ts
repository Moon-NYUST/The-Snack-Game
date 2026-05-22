import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

interface Position {
  x: number
  y: number
}

interface SpikeBall {
  x: number
  y: number
  dx: number
  dy: number
}

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'

export interface LeaderboardEntry {
  name: string
  score: number
  rankChange: number | null
  isLive?: boolean
}

const STORAGE_KEY = 'snack-game-leaderboard'

function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export const useGameStore = defineStore('game', () => {
  const GRID_SIZE = 20

  // Configurable settings
  const keysMoveUp = ref<string[]>(JSON.parse(localStorage.getItem('snack-keys-up') || '["ArrowUp", "w", "W"]'))
  const keysMoveDown = ref<string[]>(JSON.parse(localStorage.getItem('snack-keys-down') || '["ArrowDown", "s", "S"]'))
  const keysMoveLeft = ref<string[]>(JSON.parse(localStorage.getItem('snack-keys-left') || '["ArrowLeft", "a", "A"]'))
  const keysMoveRight = ref<string[]>(JSON.parse(localStorage.getItem('snack-keys-right') || '["ArrowRight", "d", "D"]'))
  const keyPause = ref<string>(localStorage.getItem('snack-key-pause') || ' ')
  const keyBoost = ref<string>(localStorage.getItem('snack-key-boost') || 'j')

  const INITIAL_SPEED = ref(Number(localStorage.getItem('snack-initial-speed') || '180'))
  const FOODS_PER_LEVEL = ref(Number(localStorage.getItem('snack-foods-per-level') || '10'))
  const SCORE_PER_FOOD = ref(Number(localStorage.getItem('snack-score-per-food') || '10'))
  const SPIKE_SPAWN_SCORE = ref(Number(localStorage.getItem('snack-spike-spawn-score') || '400'))
  const SPEEDUP_FACTOR = ref(Number(localStorage.getItem('snack-speedup-factor') || '10'))

  const colorPageBg = ref<string>(localStorage.getItem('snack-color-page-bg') || '#ffffff')
  const colorGridBg = ref<string>(localStorage.getItem('snack-color-grid-bg') || '#ecf0f1')
  const colorPanelBg = ref<string>(localStorage.getItem('snack-color-panel-bg') || '#f8f9fa')

  function resetSettings() {
    keysMoveUp.value = ["ArrowUp", "w", "W"]
    keysMoveDown.value = ["ArrowDown", "s", "S"]
    keysMoveLeft.value = ["ArrowLeft", "a", "A"]
    keysMoveRight.value = ["ArrowRight", "d", "D"]
    keyPause.value = ' '
    keyBoost.value = 'j'

    INITIAL_SPEED.value = 180
    FOODS_PER_LEVEL.value = 10
    SCORE_PER_FOOD.value = 10
    SPIKE_SPAWN_SCORE.value = 400
    SPEEDUP_FACTOR.value = 10

    colorPageBg.value = '#ffffff'
    colorGridBg.value = '#ecf0f1'
    colorPanelBg.value = '#f8f9fa'

    saveAllSettings()
  }

  function saveAllSettings() {
    localStorage.setItem('snack-keys-up', JSON.stringify(keysMoveUp.value))
    localStorage.setItem('snack-keys-down', JSON.stringify(keysMoveDown.value))
    localStorage.setItem('snack-keys-left', JSON.stringify(keysMoveLeft.value))
    localStorage.setItem('snack-keys-right', JSON.stringify(keysMoveRight.value))
    localStorage.setItem('snack-key-pause', keyPause.value)
    localStorage.setItem('snack-key-boost', keyBoost.value)

    localStorage.setItem('snack-initial-speed', INITIAL_SPEED.value.toString())
    localStorage.setItem('snack-foods-per-level', FOODS_PER_LEVEL.value.toString())
    localStorage.setItem('snack-score-per-food', SCORE_PER_FOOD.value.toString())
    localStorage.setItem('snack-spike-spawn-score', SPIKE_SPAWN_SCORE.value.toString())
    localStorage.setItem('snack-speedup-factor', SPEEDUP_FACTOR.value.toString())

    localStorage.setItem('snack-color-page-bg', colorPageBg.value)
    localStorage.setItem('snack-color-grid-bg', colorGridBg.value)
    localStorage.setItem('snack-color-panel-bg', colorPanelBg.value)
  }

  const snake = ref<Position[]>([{ x: 10, y: 10 }])
  const foods = ref<Position[]>([])
  const direction = ref<Direction>('RIGHT')
  const nextDirection = ref<Direction>('RIGHT')
  const score = ref(0)
  const isRunning = ref(false)
  const isGameOver = ref(false)
  const isWaiting = ref(true)
  const isPaused = ref(false)
  const isBoosting = ref(false)
  const playerName = ref('')
  const leaderboard = ref<LeaderboardEntry[]>(loadLeaderboard())
  const spikeBalls = ref<SpikeBall[]>([])
  const foodEaten = ref(0)
  const rankSessionSnapshot = ref<LeaderboardEntry[]>([])
  let gameLoop: ReturnType<typeof setInterval> | null = null
  let spikeAccumulator = 0
  let boostAccumulator = 0

  const level = computed(() => Math.floor(foodEaten.value / FOODS_PER_LEVEL.value) + 1)

  function getInterval(): number {
    return INITIAL_SPEED.value / (1 + (SPEEDUP_FACTOR.value / 100) * (level.value - 1))
  }

  function getEffectiveInterval(): number {
    return isBoosting.value ? getInterval() / 1.05 : getInterval()
  }

  const liveLeaderboard = computed<LeaderboardEntry[]>(() => {
    if (!isRunning.value || isGameOver.value || !playerName.value) {
      return leaderboard.value
    }

    const snapshot = rankSessionSnapshot.value
    const oldRanks = new Map<string, number>()
    snapshot.forEach((e, i) => oldRanks.set(e.name, i))

    const storedEntry = snapshot.find((e) => e.name === playerName.value)
    const storedScore = storedEntry?.score ?? 0
    const displayScore = Math.max(storedScore, score.value)
    const scoreImproved = displayScore > storedScore

    let list: { name: string; score: number }[]
    if (storedEntry) {
      list = snapshot.map((e) =>
        e.name === playerName.value
          ? { name: e.name, score: displayScore }
          : { name: e.name, score: e.score },
      )
    } else {
      list = [
        ...snapshot.map((e) => ({ name: e.name, score: e.score })),
        { name: playerName.value, score: displayScore },
      ]
    }

    list.sort((a, b) => b.score - a.score)

    return list.slice(0, 5).map((e) => {
      const isLivePlayer = e.name === playerName.value
      const newRank = list.indexOf(e)
      const oldRank = oldRanks.get(e.name)
      let rankChange: number | null = null
      if (oldRank !== undefined) {
        rankChange = oldRank - newRank
      }
      return {
        name: e.name,
        score: e.score,
        rankChange: isLivePlayer && rankChange === 0 && scoreImproved ? 0 : rankChange,
        isLive: isLivePlayer && scoreImproved && oldRank !== undefined,
      }
    })
  })

  watch(level, () => {
    if (isRunning.value && !isPaused.value) {
      stopLoop(); startLoop()
    }
  })

  function generateFood(): Position | null {
    const maxAttempts = 1000
    for (let i = 0; i < maxAttempts; i++) {
      const candidate: Position = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      }
      const onSnake = snake.value.some(
        (s) => s.x === candidate.x && s.y === candidate.y,
      )
      const onFood = foods.value.some(
        (f) => f.x === candidate.x && f.y === candidate.y,
      )
      if (!onSnake && !onFood) return candidate
    }
    const empty: Position[] = []
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        const onSnake = snake.value.some((s) => s.x === x && s.y === y)
        const onFood = foods.value.some((f) => f.x === x && f.y === y)
        if (!onSnake && !onFood) empty.push({ x, y })
      }
    }
    if (empty.length > 0) return empty[Math.floor(Math.random() * empty.length)]!
    return null
  }

  function eatVirtualFood() {
    const prevLevel = Math.floor(foodEaten.value / FOODS_PER_LEVEL.value) + 1
    foodEaten.value++
    score.value += SCORE_PER_FOOD.value
    const newLevel = level.value
    if (newLevel > prevLevel) score.value += newLevel
  }

  function syncFoodCount() {
    const target = Math.floor(score.value / 100) + 1
    while (foods.value.length < target) {
      const pos = generateFood()
      if (pos) {
        foods.value.push(pos)
      } else {
        eatVirtualFood()
        break
      }
    }
  }

  function spawnSpikeBall() {
    const maxAttempts = 200
    for (let i = 0; i < maxAttempts; i++) {
      const x = Math.floor(Math.random() * (GRID_SIZE - 1))
      const y = Math.floor(Math.random() * (GRID_SIZE - 1))
      const snakeClose = snake.value.some(
        (s) => Math.abs(s.x - x) < 10 && Math.abs(s.y - y) < 10,
      )
      if (snakeClose) continue
      const onFood = foods.value.some(
        (f) => f.x >= x && f.x <= x + 1 && f.y >= y && f.y <= y + 1,
      )
      const onSpike = spikeBalls.value.some(
        (b) => Math.abs(b.x - x) < 2 && Math.abs(b.y - y) < 2,
      )
      if (!onFood && !onSpike) {
        const dirs = [-1, 0, 1]
        const dx: number = dirs[Math.floor(Math.random() * 3)]!
        const dy: number = dirs[Math.floor(Math.random() * 3)]!
        spikeBalls.value.push({ x, y, dx, dy })
        return
      }
    }
  }

  function updateSpikeBalls() {
    const target = Math.max(0, Math.floor((score.value - SPIKE_SPAWN_SCORE.value) / 100))
    let attempts = 0
    while (spikeBalls.value.length < target) {
      spawnSpikeBall()
      if (++attempts > 100) break
    }
  }

  function startLoop() {
    stopLoop()
    spikeAccumulator = 0
    gameLoop = setInterval(move, getEffectiveInterval())
  }

  function stopLoop() {
    if (gameLoop !== null) { clearInterval(gameLoop); gameLoop = null }
  }

  function move() {
    direction.value = nextDirection.value
    const head = snake.value[0]
    if (!head) { gameOver(); return }
    const newHead: Position = { x: head.x, y: head.y }

    switch (direction.value) {
      case 'UP': newHead.y -= 1; break
      case 'DOWN': newHead.y += 1; break
      case 'LEFT': newHead.x -= 1; break
      case 'RIGHT': newHead.x += 1; break
    }

    if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
      gameOver(); return
    }
    if (snake.value.some((s) => s.x === newHead.x && s.y === newHead.y)) {
      gameOver(); return
    }

    snake.value.unshift(newHead)

    const eatenIdx = foods.value.findIndex((f) => f.x === newHead.x && f.y === newHead.y)
    if (eatenIdx !== -1) {
      foods.value.splice(eatenIdx, 1)
      const prevLevel = Math.floor(foodEaten.value / FOODS_PER_LEVEL.value) + 1
      foodEaten.value++
      score.value += SCORE_PER_FOOD.value
      if (level.value > prevLevel) score.value += level.value
      syncFoodCount()
      updateSpikeBalls()
    } else {
      snake.value.pop()
    }

    if (isBoosting.value) {
      boostAccumulator += getEffectiveInterval()
      if (boostAccumulator >= 1000) {
        boostAccumulator -= 1000
        if (snake.value.length > 1) snake.value.pop()
      }
    }

    spikeAccumulator += getInterval()
    if (spikeAccumulator >= INITIAL_SPEED.value) {
      spikeAccumulator -= INITIAL_SPEED.value
      for (const ball of spikeBalls.value) {
        if (Math.random() < 0.15) {
          const dirs = [-1, 0, 1]
          let ndx: number, ndy: number
          do {
            ndx = dirs[Math.floor(Math.random() * 3)]!
            ndy = dirs[Math.floor(Math.random() * 3)]!
          } while (ndx === 0 && ndy === 0)
          ball.dx = ndx; ball.dy = ndy
        }
        ball.x += ball.dx; ball.y += ball.dy
        if (ball.x < 0) { ball.x = 0; ball.dx = Math.abs(ball.dx) }
        if (ball.x > GRID_SIZE - 2) { ball.x = GRID_SIZE - 2; ball.dx = -Math.abs(ball.dx) }
        if (ball.y < 0) { ball.y = 0; ball.dy = Math.abs(ball.dy) }
        if (ball.y > GRID_SIZE - 2) { ball.y = GRID_SIZE - 2; ball.dy = -Math.abs(ball.dy) }
      }
    }

    const headPos = snake.value[0]
    if (headPos && spikeBalls.value.some(
      (b) => headPos.x >= b.x && headPos.x <= b.x + 1 && headPos.y >= b.y && headPos.y <= b.y + 1,
    )) { gameOver(); return }
  }

  function gameOver() {
    isRunning.value = false
    isGameOver.value = true
    isPaused.value = false
    isBoosting.value = false
    stopLoop()
    saveScore(playerName.value, score.value)
  }

  function changeDirection(newDir: Direction) {
    const opposites: Record<Direction, Direction> = {
      UP: 'DOWN', DOWN: 'UP', LEFT: 'RIGHT', RIGHT: 'LEFT',
    }
    if (opposites[newDir] !== direction.value) nextDirection.value = newDir
  }

  function togglePause() {
    if (!isRunning.value || isGameOver.value || isWaiting.value) return
    isPaused.value = !isPaused.value
    if (isPaused.value) stopLoop(); else startLoop()
  }

  function setBoosting(value: boolean) {
    if (isWaiting.value || isGameOver.value) return
    if (value === isBoosting.value) return
    isBoosting.value = value
    if (!isPaused.value && isRunning.value) {
      stopLoop(); startLoop()
    }
  }

  function initBoard() {
    snake.value = [{ x: 10, y: 10 }]
    direction.value = 'RIGHT'
    nextDirection.value = 'RIGHT'
    score.value = 0
    foodEaten.value = 0
    isGameOver.value = false
    isRunning.value = false
    isWaiting.value = true
    isPaused.value = false
    isBoosting.value = false
    foods.value = []
    spikeBalls.value = []
    spikeAccumulator = 0
    boostAccumulator = 0
    rankSessionSnapshot.value = []
    syncFoodCount()
  }

  function startGame() {
    rankSessionSnapshot.value = loadLeaderboard()
    isWaiting.value = false
    isRunning.value = true
    isPaused.value = false
    startLoop()
  }

  function resetGame() { stopLoop(); initBoard() }
  function stopGame() { stopLoop() }

  function saveScore(name: string, newScore: number) {
    if (!name) return
    const entries = loadLeaderboard()
    const oldRanks = new Map<string, number>()
    entries.forEach((e, i) => oldRanks.set(e.name, i))
    const existing = entries.find((e) => e.name === name)
    if (existing) {
      if (newScore <= existing.score) return
      existing.score = newScore
    } else {
      entries.push({ name, score: newScore, rankChange: null })
    }
    entries.sort((a, b) => b.score - a.score)
    const updated: LeaderboardEntry[] = entries.map((e) => {
      const newIndex = entries.indexOf(e)
      const oldRank = oldRanks.get(e.name)
      return { name: e.name, score: e.score, rankChange: oldRank !== undefined ? oldRank - newIndex : null }
    })
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    leaderboard.value = updated
  }

  return {
    GRID_SIZE, snake, foods, direction, score,
    isRunning, isGameOver, isWaiting, isPaused, isBoosting,
    playerName, leaderboard, liveLeaderboard, spikeBalls, level,
    initBoard, startGame, togglePause, setBoosting, changeDirection, resetGame, stopGame,
    keysMoveUp, keysMoveDown, keysMoveLeft, keysMoveRight, keyPause, keyBoost,
    INITIAL_SPEED, FOODS_PER_LEVEL, SCORE_PER_FOOD, SPIKE_SPAWN_SCORE, SPEEDUP_FACTOR,
    colorPageBg, colorGridBg, colorPanelBg, resetSettings, saveAllSettings,
  }
})
