# 🚀 Solo Business System - Render + Vercel 部署指南

## 📌 部署概覽
- **後端 + 數據庫**: Render.com
- **前端**: Vercel.com
- **優勢**: 兩者都有慷慨的免費層，部署簡單，自動 HTTPS

---

## Step 1: 部署後端到 Render 🔧

### 1.1 註冊 Render 帳號
1. 前往 [render.com](https://render.com)
2. 點擊 **"Get Started for Free"**
3. 選擇 **"Sign in with GitHub"**
4. 授權 Render 訪問你的 GitHub

### 1.2 創建 PostgreSQL 數據庫

1. 在 Render Dashboard，點擊 **"New +"** → **"PostgreSQL"**
2. 配置數據庫:
   - **Name**: `solo-business-db`
   - **Database**: `solobusiness`
   - **Region**: Singapore (或選擇離你最近的)
   - **Plan**: Free
3. 點擊 **"Create Database"**
4. **重要**: 複製 **Internal Database URL**（稍後會用到）

### 1.3 部署後端服務

1. 點擊 **"New +"** → **"Web Service"**
2. 選擇 **"Build and deploy from a Git repository"**
3. 連接到 `foreveremay/ab` 倉庫
4. 配置服務:

   **Basic Settings:**
   - **Name**: `solo-business-backend`
   - **Region**: Singapore (與數據庫相同)
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: Node
   - **Build Command**: 
     ```bash
     npm install && npx prisma generate
     ```
   - **Start Command**: 
     ```bash
     npm run start
     ```

   **Advanced Settings:**
   - **Health Check Path**: `/api/health`
   - **Plan**: Free

5. **環境變數** (Environment Variables):
   點擊 "Advanced" → "Add Environment Variable"
   
   ```
   DATABASE_URL = [粘貼步驟 1.2 的 Internal Database URL]
   JWT_SECRET = [生成一個強隨機密鑰，例如: openssl rand -base64 32]
   PORT = 3000
   NODE_ENV = production
   CORS_ORIGIN = https://your-app.vercel.app  (稍後更新)
   ```

6. 點擊 **"Create Web Service"**

### 1.4 運行數據庫遷移

部署完成後:
1. 進入你的後端服務頁面
2. 點擊 **"Shell"** 標籤
3. 運行以下命令:
   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```

### 1.5 獲取後端 URL

部署成功後，你會看到一個 URL，類似:
```
https://solo-business-backend.onrender.com
```
**複製這個 URL**，稍後配置前端時需要用到。

---

## Step 2: 部署前端到 Vercel 🌐

### 2.1 註冊 Vercel 帳號

1. 前往 [vercel.com](https://vercel.com)
2. 點擊 **"Sign Up"**
3. 選擇 **"Continue with GitHub"**
4. 授權 Vercel

### 2.2 導入項目

1. 在 Vercel Dashboard，點擊 **"Add New..." → "Project"**
2. 找到並選擇 `foreveremay/ab` 倉庫
3. 點擊 **"Import"**

### 2.3 配置構建設置

在配置頁面:

**Framework Preset**: Vite

**Build & Development Settings:**
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

**Environment Variables:**
點擊 "Add Environment Variable"
```
VITE_API_URL = https://solo-business-backend.onrender.com
```
（使用步驟 1.5 獲取的 Render 後端 URL）

### 2.4 部署

1. 點擊 **"Deploy"**
2. 等待構建完成（約 1-2 分鐘）
3. 部署成功後會顯示你的網站 URL，例如:
   ```
   https://ab-xxxx.vercel.app
   ```

---

## Step 3: 更新後端 CORS 設置 🔐

現在需要允許前端訪問後端:

1. 返回 **Render Dashboard**
2. 進入 `solo-business-backend` 服務
3. 點擊 **"Environment"** 標籤
4. 找到 `CORS_ORIGIN` 變數
5. 更新值為你的 Vercel URL:
   ```
   https://ab-xxxx.vercel.app
   ```
6. 點擊 **"Save Changes"**
7. 服務會自動重新部署（約 1-2 分鐘）

---

## Step 4: 測試部署 ✨

### 4.1 訪問前端應用

在瀏覽器打開你的 Vercel URL

### 4.2 測試登入

使用預設測試帳號:
- **管理員**: `admin@solobusiness.com` / `admin123`
- **用戶**: `user@solobusiness.com` / `user123`

### 4.3 驗證功能

檢查以下功能:
- ✅ 登入/登出
- ✅ Dashboard 顯示
- ✅ 合約列表和詳情
- ✅ 創建/編輯合約
- ✅ 交易管理
- ✅ 任務中心
- ✅ 設置頁面

---

## 🔒 安全性設置（重要！）

### 立即執行:

1. **更改 JWT Secret**
   - 在 Render Environment Variables 中
   - 生成新的強隨機密鑰（推薦使用 https://randomkeygen.com/）
   - 長度至少 32 字符

2. **更改管理員密碼**
   - 登入系統後立即在設置頁面更改

3. **設置數據庫備份**
   - Render 免費層自動提供 7 天備份
   - Pro 計劃可延長至 30 天

4. **監控服務健康**
   - Render 提供自動健康檢查
   - 檢查 Dashboard 確保服務運行正常

---

## 💰 費用估算

### 免費層（適合開始）
- **Render Web Service**: 免費（750 小時/月）
- **Render PostgreSQL**: 免費（90 天，之後 $7/月）
- **Vercel**: 免費（無限部署）
- **總計**: $0/月（90 天後 $7/月）

> ⚠️ **注意**: Render 免費層會在 15 分鐘無活動後休眠，首次訪問可能需要 30-60 秒喚醒

### 生產層（推薦）
- **Render Web Service**: $7/月（永不休眠）
- **Render PostgreSQL**: $7/月（包含備份）
- **Vercel Pro**: $20/月（可選，提供更多功能）
- **總計**: $14-34/月

---

## 🚀 自動部署（已啟用）

兩個平台都支持自動部署:

1. **推送到 GitHub** → 自動重新部署
2. **Pull Request** → 生成預覽部署
3. **合併到 main** → 部署到生產環境

---

## 🛠️ 常見問題排除

### 問題 1: 後端部署失敗
**解決方案**:
- 檢查 Render Logs 查看錯誤信息
- 確認 `DATABASE_URL` 環境變數正確
- 確認 Root Directory 設置為 `backend`

### 問題 2: 數據庫遷移失敗
**解決方案**:
```bash
# 在 Render Shell 中運行
npx prisma migrate reset --force
npx prisma migrate deploy
npx prisma db seed
```

### 問題 3: 前端無法連接後端
**解決方案**:
- 檢查 `VITE_API_URL` 環境變數是否正確
- 確認後端 `CORS_ORIGIN` 包含前端 URL
- 在瀏覽器控制台查看錯誤信息

### 問題 4: Render 服務休眠
**解決方案**:
- 升級到付費計劃（$7/月）
- 或使用 UptimeRobot 每 5 分鐘 ping 一次服務

### 問題 5: CORS 錯誤
**解決方案**:
確保後端 `CORS_ORIGIN` 精確匹配前端 URL（包括 https://）

---

## 📊 監控與日誌

### Render
- **訪問日誌**: Service → Logs 標籤
- **性能監控**: Service → Metrics 標籤
- **Shell 訪問**: Service → Shell 標籤

### Vercel
- **部署歷史**: Project → Deployments
- **Analytics**: Project → Analytics（Pro 計劃）
- **日誌**: Deployment → Build Logs / Function Logs

---

## 🔗 重要鏈接

- **Render Dashboard**: https://dashboard.render.com
- **Vercel Dashboard**: https://vercel.com/dashboard
- **GitHub Repository**: https://github.com/foreveremay/ab

---

## ✅ 部署檢查清單

- [ ] Render PostgreSQL 數據庫已創建
- [ ] Render 後端服務已部署
- [ ] 數據庫遷移已運行
- [ ] 測試數據已載入
- [ ] Vercel 前端已部署
- [ ] `VITE_API_URL` 指向 Render 後端
- [ ] `CORS_ORIGIN` 指向 Vercel 前端
- [ ] 登入功能正常
- [ ] 所有頁面可訪問
- [ ] JWT_SECRET 已更改
- [ ] 管理員密碼已更改
- [ ] HTTPS 已啟用（自動）

---

## 🎉 完成！

你的 Solo Business System 現在已經部署到雲端了！

- **前端**: https://your-app.vercel.app
- **後端**: https://solo-business-backend.onrender.com

享受你的自動化財務管理系統吧！💼✨

---

**需要幫助？** 查看 Render 和 Vercel 的官方文檔，或檢查部署日誌中的錯誤信息。
