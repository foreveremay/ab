# 🚀 Solo Business System - CLI 自動化部署指南

## 📌 問題解決方案
如果你遇到網頁授權按鈕無法點擊的問題，可以使用命令行工具(CLI)完成整個部署流程。

---

## 方案 A: 使用 Vercel CLI + Render CLI（推薦）

### Step 1: 安裝 CLI 工具

```powershell
# 安裝 Vercel CLI
npm install -g vercel

# 注意: Render 目前沒有官方 CLI，我們將使用網頁端或 API
```

### Step 2: 部署前端到 Vercel (使用 CLI)

#### 2.1 登入 Vercel
```powershell
cd "d:\Ai Agent\PRD"
vercel login
```
這會打開瀏覽器進行授權（如果瀏覽器授權也有問題，繼續看方案 B）

#### 2.2 部署前端
```powershell
# 第一次部署（會詢問一些問題）
cd "d:\Ai Agent\PRD"
vercel

# 或直接用生產環境部署
vercel --prod
```

在互動式提問中：
- `Set up and deploy`? → Y
- `Which scope`? → 選擇你的帳號
- `Link to existing project`? → N
- `What's your project's name`? → solo-business-frontend
- `In which directory is your code located`? → ./frontend
- `Want to override the settings`? → N

#### 2.3 設置環境變數
```powershell
# 注意: 先用臨時 API URL，稍後會更新
vercel env add VITE_API_URL production
# 輸入: https://solo-business-backend.onrender.com (稍後會更新成實際 URL)
```

#### 2.4 重新部署以套用環境變數
```powershell
vercel --prod
```

部署完成會顯示 URL，例如：`https://solo-business-frontend.vercel.app`

---

### Step 3: 部署後端到 Render (使用網頁端)

由於 Render 沒有官方 CLI，我們需要使用網頁端，但有替代方案：

#### 方案 3A: 使用 Render Blueprint (推薦)

你的項目已經有 `render.yaml` 文件，可以通過 "Blueprint" 方式部署：

1. 前往 https://dashboard.render.com
2. 點擊 **"New" → "Blueprint"**
3. 連接 GitHub 倉庫: `foreveremay/ab`
4. Render 會自動讀取 `render.yaml` 文件
5. 點擊 **"Apply"**

這樣會自動創建：
- PostgreSQL 數據庫
- 後端 Web Service
- 所有環境變數

#### 方案 3B: 手動創建（如果 Blueprint 也有問題）

請看下面的「方案 B」

---

### Step 4: 配置 CORS (部署後端完成後)

#### 4.1 獲取 Render 後端 URL
在 Render Dashboard 中找到你的服務 URL，例如：
`https://solo-business-backend.onrender.com`

#### 4.2 更新 Render 環境變數
1. 進入 Render Dashboard → 你的後端服務
2. 選擇 **"Environment"** 標籤
3. 添加/更新環境變數：
   ```
   CORS_ORIGIN = https://solo-business-frontend.vercel.app
   ```
4. 保存（服務會自動重新部署）

#### 4.3 更新 Vercel 環境變數
```powershell
# 更新前端的 API URL 為實際的 Render URL
vercel env rm VITE_API_URL production
vercel env add VITE_API_URL production
# 輸入實際的 Render URL: https://solo-business-backend.onrender.com

# 重新部署
vercel --prod
```

---

### Step 5: 運行數據庫遷移

在 Render Dashboard:
1. 進入你的後端服務
2. 點擊 **"Shell"** 標籤
3. 運行命令：
```bash
npx prisma migrate deploy
npx prisma db seed
```

---

### Step 6: 測試部署

```powershell
# 打開前端應用
start https://你的vercel網址.vercel.app

# 測試登入
# 帳號: admin@solobusiness.com
# 密碼: admin123
```

---

## 方案 B: 完全使用 Git Push 自動部署

如果 CLI 和網頁都有問題，可以使用這個方法：

### Step 1: 使用 Vercel GitHub Integration

1. 打開 GitHub 倉庫頁面: https://github.com/foreveremay/ab
2. 點擊 **Marketplace**
3. 搜尋 **"Vercel"**
4. 安裝 Vercel GitHub App
5. 授權只給 `foreveremay/ab` 倉庫
6. Vercel 會自動檢測並詢問是否導入項目
7. 配置如下：
   - Root Directory: `frontend`
   - Framework: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Environment Variables: `VITE_API_URL=https://solo-business-backend.onrender.com`

### Step 2: 使用 Render GitHub Integration

1. 打開 GitHub 倉庫頁面: https://github.com/foreveremay/ab
2. 訪問 https://dashboard.render.com
3. 使用 **Blueprint** 導入（讀取 render.yaml）

或者手動創建：
1. New → PostgreSQL → 創建數據庫
2. New → Web Service → 選擇 GitHub 倉庫
3. 配置：
   - Name: `solo-business-backend`
   - Root Directory: `backend`
   - Build Command: `npm install && npx prisma generate`
   - Start Command: `npm run start`
   - 添加環境變數（參考 backend/.env.example）

---

## 方案 C: 使用其他平台（備選方案）

如果 Render 和 Vercel 都有授權問題，考慮使用：

### Railway (後端 + 數據庫)
```powershell
# 安裝 Railway CLI
npm install -g @railway/cli

# 登入（會打開瀏覽器）
railway login

# 初始化項目
cd "d:\Ai Agent\PRD\backend"
railway init

# 添加 PostgreSQL
railway add --database postgresql

# 部署
railway up

# 設置環境變數
railway variables set JWT_SECRET="your-secret-key"
railway variables set NODE_ENV="production"
railway variables set PORT="3000"
```

### Netlify (前端替代 Vercel)
```powershell
# 安裝 Netlify CLI
npm install -g netlify-cli

# 登入
netlify login

# 部署
cd "d:\Ai Agent\PRD\frontend"
netlify deploy --prod
```

---

## 🔧 環境變數速查表

### 後端 (Render/Railway)
```
DATABASE_URL = (自動生成)
JWT_SECRET = (生成強隨機密鑰)
PORT = 3000
NODE_ENV = production
CORS_ORIGIN = https://你的vercel網址.vercel.app
```

### 前端 (Vercel/Netlify)
```
VITE_API_URL = https://你的render網址.onrender.com
```

---

## 📊 部署流程圖

```
1. 部署前端 (Vercel CLI)
   ↓
2. 獲取前端 URL
   ↓
3. 部署後端 (Render Blueprint/手動)
   ↓
4. 獲取後端 URL
   ↓
5. 更新前端環境變數 (VITE_API_URL)
   ↓
6. 更新後端環境變數 (CORS_ORIGIN)
   ↓
7. 運行數據庫遷移
   ↓
8. 測試應用
```

---

## 🚨 故障排除

### 問題 1: Vercel CLI 登入失敗
**解決方案**: 使用 Email Token
```powershell
# Vercel 會發送 Token 到你的郵箱
vercel login --email your@email.com
```

### 問題 2: 無法通過瀏覽器授權
**解決方案**: 使用 GitHub Integration（方案 B）

### 問題 3: Render Blueprint 讀取失敗
**解決方案**: 
1. 檢查 `render.yaml` 格式
2. 手動創建服務（方案 3B）
3. 或使用 Railway（方案 C）

### 問題 4: 數據庫連接失敗
**解決方案**:
```bash
# 在 Render Shell 中檢查
echo $DATABASE_URL
npx prisma db pull
```

---

## ✅ 驗證清單

- [ ] Vercel 前端成功部署
- [ ] 獲得前端 URL
- [ ] Render 後端成功部署
- [ ] 獲得後端 URL
- [ ] PostgreSQL 數據庫已創建
- [ ] 數據庫遷移成功
- [ ] 測試數據已載入
- [ ] CORS 配置正確
- [ ] 可以成功登入
- [ ] 所有功能正常運作

---

## 🆘 需要幫助？

如果所有方案都遇到問題，請提供：
1. 具體錯誤訊息
2. 卡在哪個步驟
3. 使用的是哪個方案

我會根據具體情況提供更詳細的解決方案。
