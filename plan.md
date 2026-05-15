# Snack Game 開發計畫

## 三大階段

### 階段一：HTML (Static) → Vue 元件
- [x] 開始畫面（`StartScreen.vue`）
- [x] 遊戲畫面（`GameView.vue` + `SnakeGame.vue`）
- [x] 路由配置（`router/index.ts`）

### 階段二：Data（變數）
- [x] 蛇（`snake`）：座標陣列 `Position[]`
- [x] 食物（`foods`）：多個食物，陣列 `Position[]`，數量 = `max(1, floor(score/100)+1)`
- [x] 分數（`score`）：累計進食得分
- [x] 方向（`direction` / `nextDirection`）：當前與下一幀方向
- [x] 遊戲狀態（`isRunning` / `isGameOver` / `isWaiting` / `isPaused`）
- [x] 加速狀態（`isBoosting`）：按住 J 觸發
- [x] 排行榜（`leaderboard` / `liveLeaderboard`）：前五名最高分、即時更新、排名變動箭頭
- [x] 玩家名稱（`playerName`）：開始前輸入，預設匿名
- [x] 食物計數（`foodEaten`）：累計進食次數，用於計算等級
- [x] 等級（`level`）：`computed` = `floor(foodEaten/10) + 1`
- [x] 刺球（`spikeBalls`）：2×2 紫色障礙物陣列

### 階段三：Function（Game Policy）
- [x] **移動邏輯（`move`）**：每 tick 向目前方向前進一格
- [x] **方向控制（`changeDirection`）**：禁止 180° 迴轉
- [x] **碰撞規則**：牆壁碰撞（超出邊界）、自身碰撞（頭碰到身體）、刺球碰撞
- [x] **進食規則**：蛇頭座標等於食物座標 → 身體增長、加分、重生食物
- [x] **食物生成（`generateFood`）**：隨機出現在空格上，避開蛇身與現有食物
- [x] **虛擬進食（`eatVirtualFood`）**：無空格生成食物時，視為食物已在蛇內被吃掉
- [x] **食物同步（`syncFoodCount`）**：根據分數維持對應數量的食物
- [x] **遊戲生命週期（`startGame` / `resetGame` / `stopGame`）**

## 已修正問題

### ❌ 離開遊戲頁面時未停止遊戲迴圈
- `SnakeGame.vue` 的 `onUnmounted` 僅移除鍵盤監聽，但 `setInterval` 仍在背景執行
- **修正**：store 新增 `stopGame()`，並在 `onUnmounted` 中調用

### ❌ Game Over 缺少返回選單
- 遊戲結束只有 Restart，無法回到開始畫面重新選擇
- **修正**：Game Over 遮罩中新增「返回選單」按鈕

### ❌ 單一食物限制
- 食物只有一個，遊戲節奏單調
- **修正**：改為 `foods: Position[]` 陣列，隨分數增加食物數量

### ❌ 無暫停功能
- 遊戲開始後無法暫停
- **修正**：新增暫停/繼續功能（Space 鍵 + 暫停按鈕），暫停覆蓋層含繼續/設定/退出

### ❌ 蛇移動跳格生硬
- 蛇每 tick 直接跳到下一格，視覺不流暢
- **修正**：蛇段改為絕對定位覆蓋層 (`snake-overlay`)，搭配 CSS `transition: transform` 達到平滑移動

### ❌ 超過 500 分卡死（無窮迴圈）
- `updateSpikeBalls()` 中 `while (spikeBalls.value.length < target) spawnSpikeBall()`，若 `spawnSpikeBall` 找不到可放置位置（蛇太長），直接 return 不 push，length 永不增加 → 無窮迴圈卡死遊戲
- **修正**：加入 `attempts` 計數器，超過 100 次強制 break

### ❌ 加速倍率不精確
- 加速使用 `getInterval() * 0.95`，實際約 1.0526×，非精確 1.05×
- **修正**：改為 `getInterval() / 1.05`，CSS 過渡時長同步更新

## 已實現功能

### 玩家名稱輸入
- 遊戲等待狀態顯示名稱輸入欄，輸入後按方向鍵即開始
- 未輸入時預設為「匿名」
- 名稱傳入 store 的 `playerName`，Game Over 時自動記錄

### 排行榜
- 遊戲畫面**左側**顯示前五名排行
- 欄位：排名、名稱、最高紀錄、變動
- 變動顯示：`↑N`（紅上升）、`↓N`（綠下降）、`—`（持平/新進）
- **即時變動**：`liveLeaderboard` computed 在遊玩期間插入當前分數，排行榜即時更新
- **分數進步但排名不變**：顯示 `↑` 箭頭（不帶數字）
- **金銀銅牌**：前三名 🥇🥈🥉
- 資料存於 `localStorage`，跨 session 保留

### 等待按鍵再開始
- 進入遊戲先顯示「按方向鍵開始」，蛇與食物就位但不會移動
- 在此狀態先輸入名稱，再按方向鍵啟動

### 暫停系統
- 遊戲中按 Space 或點擊 ⏸ 按鈕暫停
- 暫停覆蓋層：繼續遊戲 / 設定 / 退出遊戲
- 暫停時 `stopLoop()` 停止 game loop，繼續時重新 `startLoop()`

### 等級系統
- 每吃 10 個食物升一級，等級 = `floor(foodEaten/10) + 1`
- 每級速度 +10%（interval = 180ms / (1 + 0.1 × (level-1))）
- 升級時額外加分：`score += newLevel`
- 等級變化時自動重啟 game loop 以套用新間隔

### 刺球障礙物
- 2×2 紫色方塊，500 分開始出現，之後每 100 分 +1 顆
- 固定速度（180ms 累進器），與蛇等級無關
- 對角線移動，碰到邊界反彈
- 隨機改變方向（15% 機率每 tick）
- 生成時距蛇頭 ≥10 格（任一軸）
- 蛇頭碰到刺球即 Game Over

### 加速系統
- 按住 J 加速，放開恢復
- 加速期間 interval ÷ 1.05（精確 1.05 倍速度）
- 每加速滿 1 秒，蛇身自動縮短一格（分數不變）
- 頭部發光效果（`box-shadow` 外光暈）

### 蛇呈現
- **條狀連續感**：段與段之間無 border、無 margin，緊密相連
- **橘色漸層**：頭部 lightness=45% 最深，尾部 lightness=80% 最淺，HSL(30°, 100%, L)
- **平滑移動**：絕對定位覆蓋層 + CSS `transition: transform`，過渡時長同步遊戲間隔

### 分數排行頁
- 開始畫面「分數排行」按鈕導航至 `/highscores`
- 顯示前 20 名玩家與分數，前三名 🥇🥈🥉

### 排行榜切換（遊戲中）
- 左側新增「總排行」/「個人排行」切換按鈕
- 總排行：靜態前 5 名（不變動）
- 個人排行：即時顯示當前玩家分數與排名變動

### 排名變動每局重置
- `startGame()` 時快照當前排行榜（`rankSessionSnapshot`）
- 遊戲期間排名變動箭頭對比該局快照，非即時 localStorage
- 下一局開始時重新拍快照

### 操作規則提示
- 方格下方顯示三項操作規則：移動、暫停、加速

## 剩餘待辦
- [ ] 設定頁面（調整每級速度增加比例等）
- [ ] 手機觸控滑動手勢
- [ ] 音效
- [ ] 刺球視覺美化（尖刺造型）
- [ ] **血條模式**：蛇有血量，撞牆/撞身扣血而非即死，可透過吃食物回血
- [ ] **無限模式**：蛇穿牆從另一側出現（環繞邊界），無 Game Over 條件，追求最高分
