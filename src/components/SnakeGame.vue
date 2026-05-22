<script setup lang="ts">
import { ref, computed } from 'vue'
import { useGameStore } from '../stores/game'
import { useRouter } from 'vue-router'
import { onMounted, onUnmounted } from 'vue'
import LeaderBoard from './LeaderBoard.vue'

const game = useGameStore()
const router = useRouter()
const nameInput = ref('')
const CELL_PX = 24
const lbMode = ref<'overall' | 'personal'>('overall')

const leaderboardEntries = computed(() => {
  if (lbMode.value === 'overall') {
    return game.leaderboard.slice(0, 5).map((e) => ({ ...e, rankChange: null }))
  }
  return game.liveLeaderboard
})

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'

const transitionDuration = computed(() => {
  if (!game.isRunning || game.isPaused || game.isWaiting) return 0
  const base = 180 / (1 + 0.1 * (game.level - 1))
  return Math.round(game.isBoosting ? base / 1.05 : base)
})

function getSegmentStyle(idx: number): Record<string, string> {
  const seg = game.snake[idx]
  if (!seg) return { display: 'none' }
  const len = game.snake.length
  const pct = len > 1 ? idx / (len - 1) : 0
  const lightness = 45 + pct * 35
  return {
    transform: `translate(${seg.x * CELL_PX}px, ${seg.y * CELL_PX}px)`,
    backgroundColor: `hsl(30, 100%, ${lightness}%)`,
  }
}

function handleKeydown(e: KeyboardEvent) {
  const isPauseKey = e.key === game.keyPause || (game.keyPause === ' ' && (e.key === ' ' || e.code === 'Space'))
  if (isPauseKey) {
    e.preventDefault()
    game.togglePause()
    return
  }

  const isBoostKey = e.key.toLowerCase() === game.keyBoost.toLowerCase()
  if (isBoostKey) {
    e.preventDefault()
    game.setBoosting(true)
    return
  }

  const map: Record<string, string> = {}
  game.keysMoveUp.forEach((key: string) => {
    map[key] = 'UP'
    map[key.toLowerCase()] = 'UP'
    map[key.toUpperCase()] = 'UP'
  })
  game.keysMoveDown.forEach((key: string) => {
    map[key] = 'DOWN'
    map[key.toLowerCase()] = 'DOWN'
    map[key.toUpperCase()] = 'DOWN'
  })
  game.keysMoveLeft.forEach((key: string) => {
    map[key] = 'LEFT'
    map[key.toLowerCase()] = 'LEFT'
    map[key.toUpperCase()] = 'LEFT'
  })
  game.keysMoveRight.forEach((key: string) => {
    map[key] = 'RIGHT'
    map[key.toLowerCase()] = 'RIGHT'
    map[key.toUpperCase()] = 'RIGHT'
  })

  const dir = map[e.key]
  if (!dir) return
  e.preventDefault()

  if (game.isGameOver || game.isPaused) return

  if (game.isWaiting) {
    const name = nameInput.value.trim() || '匿名'
    game.playerName = name
    game.startGame()
    game.changeDirection(dir as Direction)
    return
  }

  game.changeDirection(dir as Direction)
}

function handleKeyup(e: KeyboardEvent) {
  const isBoostKey = e.key.toLowerCase() === game.keyBoost.toLowerCase()
  if (isBoostKey) {
    game.setBoosting(false)
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('keyup', handleKeyup)
  game.initBoard()
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('keyup', handleKeyup)
  game.stopGame()
})
</script>

<template>
  <div class="game-container" :style="{ backgroundColor: game.colorPageBg }">
    <div v-if="game.isWaiting" class="name-section">
      <input
        v-model="nameInput"
        class="name-input"
        type="text"
        maxlength="10"
        placeholder="請輸入你的名字"
      />
    </div>

    <div class="game-area">
      <div class="left-panel">
        <div class="lb-toggle">
          <button
            class="lb-toggle-btn"
            :class="{ active: lbMode === 'overall' }"
            @click="lbMode = 'overall'"
          >總排行</button>
          <button
            class="lb-toggle-btn"
            :class="{ active: lbMode === 'personal' }"
            @click="lbMode = 'personal'"
          >個人排行</button>
        </div>
        <LeaderBoard :entries="leaderboardEntries" :style="{ backgroundColor: game.colorPanelBg }" />
        <div class="game-info" :style="{ backgroundColor: game.colorPanelBg }">
          <div class="info-label">Level</div>
          <div class="info-value info-level">{{ game.level }}</div>
          <div class="info-label">Score</div>
          <div class="info-value info-score">{{ game.score }}</div>
        </div>
      </div>

      <div class="game-center">
        <h1 class="title">Snack Game</h1>
        <div class="grid-section">
          <button
            v-if="!game.isWaiting && !game.isGameOver"
            class="pause-btn"
            @click="game.togglePause()"
          >⏸</button>
          <div
            class="grid-wrapper"
            :style="{ 
              '--snake-transition': transitionDuration + 'ms',
              backgroundColor: game.colorGridBg
            }"
          >
            <div v-for="(_, y) in game.GRID_SIZE" :key="y" class="grid-row">
              <div
                v-for="(_, x) in game.GRID_SIZE"
                :key="x"
                class="cell"
                :class="{
                  'cell-food': game.foods.some((f) => f.x === x && f.y === y),
                  'cell-spike': game.spikeBalls.some(
                    (b) => x >= b.x && x <= b.x + 1 && y >= b.y && y <= b.y + 1,
                  ),
                }"
              />
            </div>
            <div class="snake-overlay">
              <div
                v-for="(seg, idx) in game.snake"
                :key="idx"
                class="snake-segment"
                :class="{ 'snake-boosting': game.isBoosting && idx === 0 }"
                :style="getSegmentStyle(idx)"
              />
            </div>
            <div v-if="game.isWaiting" class="overlay">
              <div class="overlay-content">
                <p class="waiting-text">按設定之移動鍵開始</p>
              </div>
            </div>
            <div v-if="game.isPaused" class="overlay">
              <div class="overlay-content">
                <p class="pause-title">暫停</p>
                <button class="pause-action-btn" @click="game.togglePause()">繼續遊戲</button>
                <button class="pause-action-btn secondary" @click="router.push('/settings')">設定</button>
                <button class="pause-action-btn secondary" @click="router.push('/')">退出遊戲</button>
              </div>
            </div>
            <div v-if="game.isGameOver" class="overlay">
              <div class="overlay-content">
                <p class="game-over-text">GAME OVER</p>
                <p class="final-score">Score: {{ game.score }}</p>
                <button class="restart-btn" @click="game.resetGame()">Restart</button>
                <button class="back-btn" @click="router.push('/')">返回選單</button>
              </div>
            </div>
          </div>
        </div>
        <div class="rules">
          <span class="rule-item">按鍵移動: 上[{{ game.keysMoveUp.join(',') }}] 下[{{ game.keysMoveDown.join(',') }}] 左[{{ game.keysMoveLeft.join(',') }}] 右[{{ game.keysMoveRight.join(',') }}]</span>
          <span class="rule-item">[{{ game.keyPause === ' ' ? 'Space' : game.keyPause }}] 暫停</span>
          <span class="rule-item">[{{ game.keyBoost.toUpperCase() }}] 加速</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.game-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.title {
  font-size: 28px;
  font-weight: 700;
  color: #2c3e50;
  margin: 0 0 8px;
  letter-spacing: 2px;
  text-align: center;
  width: 100%;
}

.name-section {
  margin-bottom: 12px;
}

.name-input {
  width: 240px;
  padding: 8px 14px;
  font-size: 16px;
  border: 2px solid #2ecc71;
  border-radius: 6px;
  background: transparent;
  color: #2c3e50;
  outline: none;
  text-align: center;
  box-sizing: border-box;
}

.name-input::placeholder {
  color: #95a5a6;
}

.name-input:focus {
  border-color: #27ae60;
}

.game-area {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.left-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 220px;
}

.lb-toggle {
  display: flex;
  gap: 0;
  margin-bottom: 4px;
}

.lb-toggle-btn {
  flex: 1;
  padding: 6px 0;
  font-size: 13px;
  font-weight: 600;
  border: 2px solid #34495e;
  background: #f8f9fa;
  color: #7f8c8d;
  cursor: pointer;
  transition: all 0.15s;
  letter-spacing: 1px;
}

.lb-toggle-btn:first-child {
  border-radius: 4px 0 0 4px;
}

.lb-toggle-btn:last-child {
  border-radius: 0 4px 4px 0;
}

.lb-toggle-btn.active {
  background: #34495e;
  color: #fff;
  border-color: #34495e;
}

.game-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px;
  background: #f8f9fa;
  border: 2px solid #34495e;
  border-radius: 4px;
}

.info-label {
  font-size: 12px;
  font-weight: 600;
  color: #7f8c8d;
  letter-spacing: 1px;
  margin-bottom: 1px;
}

.info-value {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 8px;
}

.info-level {
  color: #2980b9;
}

.info-score {
  color: #e74c3c;
  margin-bottom: 0;
}

.game-center {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.grid-section {
  position: relative;
}

.pause-btn {
  position: absolute;
  top: -34px;
  left: 0;
  z-index: 10;
  width: 32px;
  height: 32px;
  font-size: 18px;
  background: #34495e;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
}

.pause-btn:hover {
  background: #2c3e50;
}

.grid-wrapper {
  position: relative;
  display: flex;
  flex-direction: column;
  border: 2px solid #34495e;
  border-radius: 4px;
  background: #ecf0f1;
}

.grid-row {
  display: flex;
}

.cell {
  width: 24px;
  height: 24px;
  box-sizing: border-box;
  border: 1px solid #bdc3c7;
}

.cell-food {
  background-color: #e74c3c;
  border-color: #c0392b;
  border-radius: 50%;
}

.cell-spike {
  background-color: #8e44ad;
  border-color: #6c3483;
  border-radius: 2px;
}

.snake-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.snake-segment {
  position: absolute;
  width: 24px;
  height: 24px;
  transition: transform var(--snake-transition, 0ms) linear;
}

.snake-boosting {
  box-shadow:
    0 0 8px 4px rgba(255, 200, 100, 0.7),
    0 0 16px 8px rgba(255, 180, 50, 0.3);
  z-index: 1;
}

.overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 2px;
}

.overlay-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  color: #fff;
}

.pause-title {
  font-size: 28px;
  font-weight: 800;
  margin: 0 0 20px;
  letter-spacing: 4px;
}

.pause-action-btn {
  width: 180px;
  padding: 10px 0;
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  background: #2980b9;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-bottom: 8px;
}

.pause-action-btn:hover {
  background: #2471a3;
}

.pause-action-btn.secondary {
  background: transparent;
  border: 2px solid #fff;
}

.pause-action-btn.secondary:hover {
  background: #fff;
  color: #1a1a2e;
}

.waiting-text {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 3px;
  animation: pulse 1.2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
}

.game-over-text {
  font-size: 28px;
  font-weight: 800;
  margin: 0 0 8px;
  letter-spacing: 3px;
}

.final-score {
  font-size: 18px;
  margin: 0 0 16px;
}

.restart-btn {
  padding: 8px 24px;
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  background-color: #2980b9;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.restart-btn:hover {
  background-color: #2471a3;
}

.back-btn {
  margin-top: 8px;
  padding: 8px 24px;
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  background: transparent;
  border: 2px solid #fff;
  border-radius: 4px;
  cursor: pointer;
}

.back-btn:hover {
  background: #fff;
  color: #1a1a2e;
}

.rules {
  margin-top: 8px;
  display: flex;
  gap: 16px;
  justify-content: center;
  font-size: 13px;
  color: #7f8c8d;
}

.rule-item {
  white-space: nowrap;
}
</style>
