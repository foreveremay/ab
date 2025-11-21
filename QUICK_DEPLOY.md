# Solo Business System - 快速部署腳本

## 🚀 Vercel 前端部署

### 方法 1: 使用 Vercel CLI (需要登入)

```powershell
# 登入 Vercel (會打開瀏覽器)
vercel login

# 等待瀏覽器授權完成後,運行:
vercel --prod

# 按照提示回答:
# - Set up and deploy? Y
# - Which scope? 選擇你的帳號
# - Link to existing project? N  
# - Project name? solo-business-frontend
# - Directory? ./frontend
# - Override settings? N

# 部署完成後會顯示 URL
```

### 方法 2: 使用 Vercel Token (無需瀏覽器)

如果瀏覽器授權有問題:

1. 前往 https://vercel.com/account/tokens
2. 創建一個新的 Token
3. 複製 Token
4. 使用 Token 部署:

```powershell
# 設置環境變數
$env:VERCEL_TOKEN="your-token-here"

# 或在命令中直接使用
vercel --token="your-token-here" --prod
```

---

## 🗄️ Render 後端部署

### 使用 Blueprint (自動部署)

1. 訪問: https://dashboard.render.com/blueprints
2. 點擊 "New Blueprint Instance"
3. 連接 GitHub: `foreveremay/ab`
4. Render 會讀取 `render.yaml` 並自動創建:
   - PostgreSQL 數據庫
   - 後端 Web Service
   - 所有環境變數

5. 點擊 "Apply"

### 部署後的步驟

1. 獲取後端 URL (例如: https://solo-business-backend.onrender.com)
2. 在 Render Dashboard 更新環境變數:
   ```
   CORS_ORIGIN = https://你的vercel前端.vercel.app
   ```
3. 在 Shell 中運行:
   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```

---

## 🔄 更新前端環境變數

部署後端完成後,更新前端的 API URL:

```powershell
# 方法 1: 使用 Vercel CLI
vercel env add VITE_API_URL production
# 輸入: https://solo-business-backend.onrender.com

# 重新部署
vercel --prod

# 方法 2: 在 Vercel Dashboard
# 前往: https://vercel.com/你的項目/settings/environment-variables
# 添加: VITE_API_URL = https://solo-business-backend.onrender.com
# 重新部署
```

---

## 🎯 完整流程 (推薦順序)

1. ✅ 安裝 Vercel CLI: `npm install -g vercel`
2. 🔐 登入 Vercel: `vercel login` (或使用 Token)
3. 🌐 部署前端: `vercel --prod`
4. 📝 記錄前端 URL
5. 🗄️ 在 Render 使用 Blueprint 部署後端
6. 📝 記錄後端 URL
7. 🔧 更新 Render 的 CORS_ORIGIN
8. 🔧 更新 Vercel 的 VITE_API_URL
9. 💾 運行數據庫遷移
10. ✅ 測試應用

---

## 🆘 如果 Vercel 登入失敗

### 選項 1: 使用 Email Token
```powershell
vercel login --email your@email.com
# 檢查郵箱,點擊驗證鏈接
```

### 選項 2: 使用 Vercel Dashboard
直接在網頁端操作:
1. 前往 https://vercel.com/new
2. 導入 GitHub 倉庫: `foreveremay/ab`
3. 配置:
   - Root Directory: `frontend`
   - Framework: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Environment Variables: `VITE_API_URL=https://solo-business-backend.onrender.com`
4. 點擊 Deploy

### 選項 3: 使用 Netlify 替代
```powershell
npm install -g netlify-cli
netlify login
cd frontend
netlify deploy --prod
```

---

## 📋 當前狀態檢查

運行以下命令檢查狀態:

```powershell
# 檢查 Vercel 登入狀態
vercel whoami

# 檢查當前項目
vercel ls

# 檢查環境變數
vercel env ls
```

---

## 🔗 重要鏈接

- **Vercel Dashboard**: https://vercel.com/dashboard
- **Render Dashboard**: https://dashboard.render.com
- **GitHub 倉庫**: https://github.com/foreveremay/ab
- **Vercel Tokens**: https://vercel.com/account/tokens
- **Render Blueprints**: https://dashboard.render.com/blueprints
