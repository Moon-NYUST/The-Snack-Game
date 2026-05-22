<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '../stores/game'

const router = useRouter()
const game = useGameStore()

const activeTab = ref<'keys' | 'rules' | 'colors'>('keys')
const bindingAction = ref<string | null>(null)

function startBinding(action: string) {
  bindingAction.value = action
  window.addEventListener('keydown', handleKeydownCapture)
}

function stopBinding() {
  bindingAction.value = null
  window.removeEventListener('keydown', handleKeydownCapture)
}

function handleKeydownCapture(e: KeyboardEvent) {
  e.preventDefault()
  if (!bindingAction.value) return

  const key = e.key
  if (bindingAction.value === 'UP') {
    if (!game.keysMoveUp.includes(key)) game.keysMoveUp.push(key)
  } else if (bindingAction.value === 'DOWN') {
    if (!game.keysMoveDown.includes(key)) game.keysMoveDown.push(key)
  } else if (bindingAction.value === 'LEFT') {
    if (!game.keysMoveLeft.includes(key)) game.keysMoveLeft.push(key)
  } else if (bindingAction.value === 'RIGHT') {
    if (!game.keysMoveRight.includes(key)) game.keysMoveRight.push(key)
  } else if (bindingAction.value === 'PAUSE') {
    game.keyPause = key
  } else if (bindingAction.value === 'BOOST') {
    game.keyBoost = key
  }

  game.saveAllSettings()
  stopBinding()
}

function clearKeys(action: string) {
  if (action === 'UP') game.keysMoveUp = []
  else if (action === 'DOWN') game.keysMoveDown = []
  else if (action === 'LEFT') game.keysMoveLeft = []
  else if (action === 'RIGHT') game.keysMoveRight = []
  game.saveAllSettings()
}

function resetSection() {
  if (activeTab.value === 'keys') {
    game.keysMoveUp = ["ArrowUp", "w", "W"]
    game.keysMoveDown = ["ArrowDown", "s", "S"]
    game.keysMoveLeft = ["ArrowLeft", "a", "A"]
    game.keysMoveRight = ["ArrowRight", "d", "D"]
    game.keyPause = ' '
    game.keyBoost = 'j'
  } else if (activeTab.value === 'rules') {
    game.INITIAL_SPEED = 180
    game.FOODS_PER_LEVEL = 10
    game.SCORE_PER_FOOD = 10
    game.SPIKE_SPAWN_SCORE = 400
    game.SPEEDUP_FACTOR = 10
  } else if (activeTab.value === 'colors') {
    game.colorPageBg = '#ffffff'
    game.colorGridBg = '#ecf0f1'
    game.colorPanelBg = '#f8f9fa'
  }
  game.saveAllSettings()
}

function handleInputChange() {
  game.saveAllSettings()
}

onUnmounted(() => {
  stopBinding()
})
</script>

<template>
  <div class="settings-page">
    <!-- Background visual elements -->
    <div class="mesh-overlay"></div>

    <div class="adjustment-panel">
      <!-- Decorative Gears on Border -->
      <svg class="gear gear-top-left" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="15" fill="none" stroke="#7f8c8d" stroke-width="8" />
        <g fill="#7f8c8d">
          <rect x="45" y="8" width="10" height="84" rx="3" />
          <rect x="45" y="8" width="10" height="84" rx="3" transform="rotate(30 50 50)" />
          <rect x="45" y="8" width="10" height="84" rx="3" transform="rotate(60 50 50)" />
          <rect x="45" y="8" width="10" height="84" rx="3" transform="rotate(90 50 50)" />
          <rect x="45" y="8" width="10" height="84" rx="3" transform="rotate(120 50 50)" />
          <rect x="45" y="8" width="10" height="84" rx="3" transform="rotate(150 50 50)" />
        </g>
        <circle cx="50" cy="50" r="28" fill="none" stroke="#7f8c8d" stroke-width="8" />
        <circle cx="50" cy="50" r="8" fill="#111" />
      </svg>

      <svg class="gear gear-mid-right" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="15" fill="none" stroke="#7f8c8d" stroke-width="8" />
        <g fill="#7f8c8d">
          <rect x="45" y="8" width="10" height="84" rx="3" />
          <rect x="45" y="8" width="10" height="84" rx="3" transform="rotate(30 50 50)" />
          <rect x="45" y="8" width="10" height="84" rx="3" transform="rotate(60 50 50)" />
          <rect x="45" y="8" width="10" height="84" rx="3" transform="rotate(90 50 50)" />
          <rect x="45" y="8" width="10" height="84" rx="3" transform="rotate(120 50 50)" />
          <rect x="45" y="8" width="10" height="84" rx="3" transform="rotate(150 50 50)" />
        </g>
        <circle cx="50" cy="50" r="28" fill="none" stroke="#7f8c8d" stroke-width="8" />
        <circle cx="50" cy="50" r="8" fill="#111" />
      </svg>

      <svg class="gear gear-bottom-left" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="15" fill="none" stroke="#7f8c8d" stroke-width="8" />
        <g fill="#7f8c8d">
          <rect x="45" y="8" width="10" height="84" rx="3" />
          <rect x="45" y="8" width="10" height="84" rx="3" transform="rotate(30 50 50)" />
          <rect x="45" y="8" width="10" height="84" rx="3" transform="rotate(60 50 50)" />
          <rect x="45" y="8" width="10" height="84" rx="3" transform="rotate(90 50 50)" />
          <rect x="45" y="8" width="10" height="84" rx="3" transform="rotate(120 50 50)" />
          <rect x="45" y="8" width="10" height="84" rx="3" transform="rotate(150 50 50)" />
        </g>
        <circle cx="50" cy="50" r="28" fill="none" stroke="#7f8c8d" stroke-width="8" />
        <circle cx="50" cy="50" r="8" fill="#111" />
      </svg>

      <!-- Panel Header Tabs -->
      <div class="tabs-header">
        <button
          class="tab-btn"
          :class="{ active: activeTab === 'keys' }"
          @click="activeTab = 'keys'"
        >
          1. 按鍵設定
        </button>
        <button
          class="tab-btn"
          :class="{ active: activeTab === 'rules' }"
          @click="activeTab = 'rules'"
        >
          2. 規則設定
        </button>
        <button
          class="tab-btn"
          :class="{ active: activeTab === 'colors' }"
          @click="activeTab = 'colors'"
        >
          3. 顏色設定
        </button>
      </div>

      <!-- Tab Contents -->
      <div class="panel-body">
        <!-- 1. Keyboard settings -->
        <div v-if="activeTab === 'keys'" class="tab-content">
          <h3 class="section-title">基礎操作按鍵設定</h3>
          
          <div class="key-row">
            <span class="action-label">向上移動:</span>
            <div class="keys-display">
              <span v-for="k in game.keysMoveUp" :key="k" class="key-badge">{{ k === ' ' ? 'Space' : k }}</span>
              <span v-if="game.keysMoveUp.length === 0" class="no-keys">未綁定</span>
            </div>
            <div class="btn-group">
              <button class="action-btn bind-btn" @click="startBinding('UP')">綁定</button>
              <button class="action-btn clear-btn" @click="clearKeys('UP')">清除</button>
            </div>
          </div>

          <div class="key-row">
            <span class="action-label">向下移動:</span>
            <div class="keys-display">
              <span v-for="k in game.keysMoveDown" :key="k" class="key-badge">{{ k === ' ' ? 'Space' : k }}</span>
              <span v-if="game.keysMoveDown.length === 0" class="no-keys">未綁定</span>
            </div>
            <div class="btn-group">
              <button class="action-btn bind-btn" @click="startBinding('DOWN')">綁定</button>
              <button class="action-btn clear-btn" @click="clearKeys('DOWN')">清除</button>
            </div>
          </div>

          <div class="key-row">
            <span class="action-label">向左移動:</span>
            <div class="keys-display">
              <span v-for="k in game.keysMoveLeft" :key="k" class="key-badge">{{ k === ' ' ? 'Space' : k }}</span>
              <span v-if="game.keysMoveLeft.length === 0" class="no-keys">未綁定</span>
            </div>
            <div class="btn-group">
              <button class="action-btn bind-btn" @click="startBinding('LEFT')">綁定</button>
              <button class="action-btn clear-btn" @click="clearKeys('LEFT')">清除</button>
            </div>
          </div>

          <div class="key-row">
            <span class="action-label">向右移動:</span>
            <div class="keys-display">
              <span v-for="k in game.keysMoveRight" :key="k" class="key-badge">{{ k === ' ' ? 'Space' : k }}</span>
              <span v-if="game.keysMoveRight.length === 0" class="no-keys">未綁定</span>
            </div>
            <div class="btn-group">
              <button class="action-btn bind-btn" @click="startBinding('RIGHT')">綁定</button>
              <button class="action-btn clear-btn" @click="clearKeys('RIGHT')">清除</button>
            </div>
          </div>

          <div class="key-row">
            <span class="action-label">暫停遊戲:</span>
            <div class="keys-display">
              <span class="key-badge primary-key">{{ game.keyPause === ' ' ? 'Space' : game.keyPause }}</span>
            </div>
            <button class="action-btn bind-btn solo-btn" @click="startBinding('PAUSE')">更換</button>
          </div>

          <div class="key-row">
            <span class="action-label">加速前進:</span>
            <div class="keys-display">
              <span class="key-badge primary-key">{{ game.keyBoost }}</span>
            </div>
            <button class="action-btn bind-btn solo-btn" @click="startBinding('BOOST')">更換</button>
          </div>

          <div v-if="bindingAction" class="binding-modal">
            <p class="binding-text">正在為 <span class="highlight">{{ bindingAction }}</span> 偵測按鍵...</p>
            <p class="binding-subtext">請在鍵盤按下欲設定的按鍵</p>
            <button class="cancel-bind-btn" @click="stopBinding">取消</button>
          </div>
        </div>

        <!-- 2. Rules settings -->
        <div v-if="activeTab === 'rules'" class="tab-content">
          <h3 class="section-title">蛇、尖刺球與分數規則設定</h3>
          
          <div class="rule-control">
            <div class="control-header">
              <label>初始速度 (ms):</label>
              <span class="control-value">{{ game.INITIAL_SPEED }}ms</span>
            </div>
            <input
              type="range"
              min="50"
              max="500"
              step="10"
              v-model.number="game.INITIAL_SPEED"
              @input="handleInputChange"
              class="range-slider"
            />
            <span class="rule-hint">數值越低，蛇移動速度越快。</span>
          </div>

          <div class="rule-control">
            <div class="control-header">
              <label>升級所需食物數量:</label>
              <span class="control-value">{{ game.FOODS_PER_LEVEL }} 個</span>
            </div>
            <input
              type="range"
              min="3"
              max="30"
              step="1"
              v-model.number="game.FOODS_PER_LEVEL"
              @input="handleInputChange"
              class="range-slider"
            />
            <span class="rule-hint">吃滿多少食物後提升等級並加速。</span>
          </div>

          <div class="rule-control">
            <div class="control-header">
              <label>每顆食物基本分數:</label>
              <span class="control-value">{{ game.SCORE_PER_FOOD }} 分</span>
            </div>
            <input
              type="range"
              min="1"
              max="50"
              step="1"
              v-model.number="game.SCORE_PER_FOOD"
              @input="handleInputChange"
              class="range-slider"
            />
          </div>

          <div class="rule-control">
            <div class="control-header">
              <label>尖刺球生成觸發分數:</label>
              <span class="control-value">{{ game.SPIKE_SPAWN_SCORE }} 分</span>
            </div>
            <input
              type="range"
              min="0"
              max="1000"
              step="50"
              v-model.number="game.SPIKE_SPAWN_SCORE"
              @input="handleInputChange"
              class="range-slider"
            />
            <span class="rule-hint">達到多少分數後，遊戲內開始產出移動式尖刺球。</span>
          </div>

          <div class="rule-control">
            <div class="control-header">
              <label>每升一級速度提升 (%):</label>
              <span class="control-value">{{ game.SPEEDUP_FACTOR }}%</span>
            </div>
            <input
              type="range"
              min="1"
              max="50"
              step="1"
              v-model.number="game.SPEEDUP_FACTOR"
              @input="handleInputChange"
              class="range-slider"
            />
          </div>
        </div>

        <!-- 3. Color settings -->
        <div v-if="activeTab === 'colors'" class="tab-content">
          <h3 class="section-title">每個區域的背景顏色設定</h3>
          
          <div class="color-picker-row">
            <label>1. 遊戲頁面背景色:</label>
            <div class="color-inputs">
              <input
                type="color"
                v-model="game.colorPageBg"
                @input="handleInputChange"
                class="color-picker"
              />
              <input
                type="text"
                v-model="game.colorPageBg"
                @input="handleInputChange"
                class="color-hex"
                placeholder="#ffffff"
              />
            </div>
          </div>

          <div class="color-picker-row">
            <label>2. 遊戲格子背景色:</label>
            <div class="color-inputs">
              <input
                type="color"
                v-model="game.colorGridBg"
                @input="handleInputChange"
                class="color-picker"
              />
              <input
                type="text"
                v-model="game.colorGridBg"
                @input="handleInputChange"
                class="color-hex"
                placeholder="#ecf0f1"
              />
            </div>
          </div>

          <div class="color-picker-row">
            <label>3. 資訊與排行面板背景色:</label>
            <div class="color-inputs">
              <input
                type="color"
                v-model="game.colorPanelBg"
                @input="handleInputChange"
                class="color-picker"
              />
              <input
                type="text"
                v-model="game.colorPanelBg"
                @input="handleInputChange"
                class="color-hex"
                placeholder="#f8f9fa"
              />
            </div>
          </div>

          <div class="color-presets">
            <p class="presets-title">預設主題推薦配色</p>
            <div class="presets-grid">
              <button class="preset-btn theme-light" @click="() => { game.colorPageBg = '#ffffff'; game.colorGridBg = '#ecf0f1'; game.colorPanelBg = '#f8f9fa'; game.saveAllSettings(); }">極簡亮白</button>
              <button class="preset-btn theme-dark" @click="() => { game.colorPageBg = '#1a1a2e'; game.colorGridBg = '#16213e'; game.colorPanelBg = '#0f172a'; game.saveAllSettings(); }">極客深藍</button>
              <button class="preset-btn theme-cyber" @click="() => { game.colorPageBg = '#0a0a0c'; game.colorGridBg = '#201a30'; game.colorPanelBg = '#0d0d13'; game.saveAllSettings(); }">霓虹極客</button>
              <button class="preset-btn theme-wood" @click="() => { game.colorPageBg = '#efe5d9'; game.colorGridBg = '#d7ccc8'; game.colorPanelBg = '#efe5d9'; game.saveAllSettings(); }">典雅木質</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Panel Footer -->
      <div class="panel-footer">
        <button class="reset-btn" @click="resetSection">重設此分頁</button>
        <button class="save-btn" @click="router.back()">返回</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Page Layout */
.settings-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #2b2b2b;
  position: relative;
  overflow: hidden;
  padding: 40px 20px;
  box-sizing: border-box;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

/* Mechanical Grid Mesh Style Background */
.mesh-overlay {
  position: absolute;
  inset: 0;
  background-image: 
    linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
  background-size: 24px 24px;
  mask-image: radial-gradient(circle, black, transparent 90%);
  pointer-events: none;
}

/* Vertical Rectangle Adjustment Panel (Black background, white text) */
.adjustment-panel {
  width: 440px;
  height: 640px;
  background-color: #111111;
  border: 4px solid #444444;
  box-shadow: 
    0 0 0 1px #222,
    0 20px 50px rgba(0, 0, 0, 0.8),
    inset 0 0 20px rgba(255,255,255,0.05);
  border-radius: 6px;
  position: relative; /* Gear attachments overlap absolute borders */
  display: flex;
  flex-direction: column;
  color: #ffffff;
  z-index: 2;
  box-sizing: border-box;
}

/* Decorative border gears rotating */
.gear {
  position: absolute;
  width: 56px;
  height: 56px;
  z-index: 10;
  filter: drop-shadow(0 2px 5px rgba(0,0,0,0.5));
}

.gear-top-left {
  top: 80px;
  left: -28px;
  animation: spin-clockwise 14s linear infinite;
}

.gear-mid-right {
  top: 280px;
  right: -28px;
  animation: spin-counter 12s linear infinite;
}

.gear-bottom-left {
  bottom: 80px;
  left: -28px;
  animation: spin-clockwise 16s linear infinite;
}

@keyframes spin-clockwise {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes spin-counter {
  from { transform: rotate(0deg); }
  to { transform: rotate(0deg); }
  to { transform: rotate(-360deg); }
}

/* Panel Header Tabs */
.tabs-header {
  display: flex;
  background-color: #1e1e1e;
  border-bottom: 2px solid #333333;
}

.tab-btn {
  flex: 1;
  padding: 14px 4px;
  font-size: 14px;
  font-weight: 600;
  background: transparent;
  color: #888888;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  text-align: center;
  border-bottom: 3px solid transparent;
}

.tab-btn:hover {
  color: #ffffff;
  background-color: rgba(255,255,255,0.02);
}

.tab-btn.active {
  color: #2ecc71;
  border-bottom-color: #2ecc71;
  background-color: #111111;
}

/* Panel Body container */
.panel-body {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

.section-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0 0 20px;
  color: #eeeeee;
  border-left: 4px solid #2ecc71;
  padding-left: 10px;
}

/* Keybindings Settings styling */
.key-row {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  background: #1a1a1a;
  padding: 10px 14px;
  border-radius: 4px;
  border: 1px solid #2d2d2d;
}

.action-label {
  width: 80px;
  font-size: 14px;
  font-weight: 600;
  color: #b3b3b3;
}

.keys-display {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 0 10px;
}

.key-badge {
  background-color: #333333;
  border: 1px solid #555555;
  color: #ffffff;
  padding: 3px 8px;
  border-radius: 3px;
  font-size: 12px;
  font-family: monospace;
}

.key-badge.primary-key {
  background-color: #243e30;
  border-color: #2ecc71;
  color: #2ecc71;
}

.no-keys {
  color: #666666;
  font-size: 13px;
  font-style: italic;
}

.btn-group {
  display: flex;
  gap: 4px;
}

.action-btn {
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  border-radius: 3px;
  cursor: pointer;
  transition: all 0.15s;
}

.bind-btn {
  background-color: #2ecc71;
  border: none;
  color: #000000;
}

.bind-btn:hover {
  background-color: #27ae60;
}

.clear-btn {
  background-color: transparent;
  border: 1px solid #e74c3c;
  color: #e74c3c;
}

.clear-btn:hover {
  background-color: #e74c3c;
  color: #ffffff;
}

.solo-btn {
  width: 70px;
}

/* Key Binding Capture Dialog */
.binding-modal {
  position: absolute;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.95);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 100;
  border-radius: 2px;
}

.binding-text {
  font-size: 18px;
  margin-bottom: 8px;
}

.binding-subtext {
  font-size: 14px;
  color: #888888;
  margin-bottom: 24px;
}

.highlight {
  color: #2ecc71;
  font-weight: 700;
}

.cancel-bind-btn {
  padding: 8px 24px;
  background: transparent;
  color: #999999;
  border: 1px solid #444444;
  border-radius: 4px;
  cursor: pointer;
}

.cancel-bind-btn:hover {
  color: #ffffff;
  border-color: #777777;
}

/* Rules Tab styling */
.rule-control {
  margin-bottom: 20px;
  background: #1a1a1a;
  padding: 14px;
  border-radius: 4px;
  border: 1px solid #2d2d2d;
}

.control-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
}

.control-value {
  color: #2ecc71;
}

.range-slider {
  width: 100%;
  accent-color: #2ecc71;
  margin: 6px 0;
  cursor: pointer;
}

.rule-hint {
  display: block;
  font-size: 11px;
  color: #777777;
  margin-top: 4px;
}

/* Colors Tab styling */
.color-picker-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: #1a1a1a;
  padding: 14px;
  border-radius: 4px;
  border: 1px solid #2d2d2d;
}

.color-picker-row label {
  font-size: 14px;
  color: #cccccc;
}

.color-inputs {
  display: flex;
  align-items: center;
  gap: 8px;
}

.color-picker {
  width: 36px;
  height: 36px;
  border: none;
  background: transparent;
  cursor: pointer;
  padding: 0;
}

.color-hex {
  width: 80px;
  background-color: #222222;
  border: 1px solid #444444;
  color: #ffffff;
  padding: 6px 8px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 13px;
}

.color-hex:focus {
  border-color: #2ecc71;
  outline: none;
}

.color-presets {
  margin-top: 24px;
  background: #1a1a1a;
  padding: 14px;
  border-radius: 4px;
  border: 1px solid #2d2d2d;
}

.presets-title {
  font-size: 13px;
  color: #888888;
  margin: 0 0 10px;
}

.presets-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.preset-btn {
  padding: 8px 0;
  font-size: 13px;
  font-weight: 600;
  border-radius: 4px;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.2s;
}

.theme-light {
  background-color: #ffffff;
  color: #333333;
  border-color: #cccccc;
}

.theme-dark {
  background-color: #1a1a2e;
  color: #ffffff;
  border-color: #16213e;
}

.theme-cyber {
  background-color: #201a30;
  color: #00ffcc;
  border-color: #3d1b5c;
}

.theme-wood {
  background-color: #efe5d9;
  color: #5d4037;
  border-color: #d7ccc8;
}

.preset-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 6px rgba(0,0,0,0.3);
}

/* Panel Footer */
.panel-footer {
  display: flex;
  padding: 18px 24px;
  background-color: #1e1e1e;
  border-top: 2px solid #333333;
  gap: 12px;
}

.reset-btn {
  flex: 1;
  padding: 12px 0;
  font-size: 14px;
  font-weight: 600;
  background: transparent;
  color: #aaaaaa;
  border: 1px solid #444444;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.reset-btn:hover {
  color: #ffffff;
  border-color: #888888;
}

.save-btn {
  flex: 1;
  padding: 12px 0;
  font-size: 14px;
  font-weight: 600;
  background-color: #2ecc71;
  color: #000000;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.save-btn:hover {
  background-color: #27ae60;
}
</style>