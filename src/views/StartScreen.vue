<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <div class="start-screen">
    <h1 class="title">Snack Game</h1>
    <p class="subtitle">經典貪吃蛇</p>
    <div class="menu">
      <button class="menu-btn start-btn" @click="router.push('/game')">
        開始遊戲
      </button>
      <button class="menu-btn" @click="router.push('/highscores')">
        分數排行
      </button>
      <button class="menu-btn" @click="router.push('/settings')">
        設定
      </button>
    </div>
  </div>
</template>

<style scoped>
.start-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  color: #fff;
}

.title {
  font-size: 52px;
  font-weight: 800;
  letter-spacing: 4px;
  margin: 0 0 8px;
  background: linear-gradient(135deg, #2ecc71, #27ae60);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.subtitle {
  font-size: 18px;
  color: #95a5a6;
  margin: 0 0 48px;
  letter-spacing: 6px;
}

.menu {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 260px;
}

.menu-btn {
  padding: 14px 0;
  font-size: 18px;
  font-weight: 600;
  border: 2px solid #2ecc71;
  border-radius: 8px;
  background: transparent;
  color: #fff;
  cursor: pointer;
  transition: all 0.2s;
  letter-spacing: 2px;
}

.menu-btn:not(:disabled):hover {
  background: #2ecc71;
  color: #1a1a2e;
}

.menu-btn:not(:disabled):active {
  transform: scale(0.97);
}

.menu-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  border-color: #555;
}
</style>
