# 🚀 Solo Business System - 一鍵部署指南

> **解決授權按鈕無法點擊的問題** - 使用 GitHub Integration 直接部署

---

## 🎯 最簡單的部署方法

### 方法 1: 使用一鍵部署按鈕 (推薦!) ⚡

#### 步驟 1: 部署後端到 Render

1. **點擊下方按鈕** (會自動打開 Render)

   [![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/foreveremay/ab)

2. Render 會自動:
   - ✅ 讀取 `render.yaml` 配置
   - ✅ 創建 PostgreSQL 數據庫
   - ✅ 部署後端服務
   - ✅ 設置環境變數

3. **等待部署完成** (約 3-5 分鐘)

4. **記錄後端 URL**，例如: 
   ```
   https://solo-business-backend-xxxx.onrender.com
   ```

5. **運行數據庫遷移**:
   - 在 Render Dashboard 找到你的服務
   - 點擊 **"Shell"** 標籤
   - 複製以下命令並執行:
   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```

6. **更新 CORS 設置**:
   - 點擊 **"Environment"** 標籤
   - 找到 `CORS_ORIGIN` 變數
   - 暫時設置為: `*` (稍後會更新為實際前端 URL)
   - 保存

---

#### 步驟 2: 部署前端到 Vercel

1. **點擊下方按鈕** (會自動打開 Vercel)

   [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/foreveremay/ab&project-name=solo-business-frontend&root-directory=frontend&env=VITE_API_URL&envDescription=Backend%20API%20URL&envLink=https://github.com/foreveremay/ab)

2. 在 Vercel 配置頁面:
   - **Project Name**: `solo-business-frontend`
   - **Root Directory**: `frontend`
   - **Framework Preset**: Vite (自動檢測)
   - **Environment Variables**:
     ```
     VITE_API_URL = https://solo-business-backend-xxxx.onrender.com
     ```
     (使用步驟 1 的後端 URL)

3. 點擊 **"Deploy"**

4. **等待部署完成** (約 1-2 分鐘)

5. **記錄前端 URL**，例如:
   ```
   https://solo-business-frontend-xxxx.vercel.app
   ```

---

#### 步驟 3: 最終配置

1. **更新後端 CORS**:
   - 返回 Render Dashboard
   - 進入後端服務 → **"Environment"** 標籤
   - 更新 `CORS_ORIGIN` 為你的前端 URL:
     ```
     CORS_ORIGIN = https://solo-business-frontend-xxxx.vercel.app
     ```
   - 保存 (服務會自動重新部署)

2. **測試應用**:
   - 打開前端 URL
   - 使用測試帳號登入:
     - **管理員**: `admin@solobusiness.com` / `admin123`
     - **用戶**: `user@solobusiness.com` / `user123`

---

### 方法 2: 手動使用 Dashboard 部署

如果一鍵部署按鈕不起作用,可以手動操作:

#### Render 後端部署

1. 前往 https://dashboard.render.com
2. 點擊 **"New +"** → **"Blueprint"**
3. 連接 GitHub 倉庫: `foreveremay/ab`
4. Render 會讀取 `render.yaml` 文件
5. 點擊 **"Apply"**
6. 按照步驟 1 的第 5-6 步完成配置

#### Vercel 前端部署

1. 前往 https://vercel.com/new
2. 點擊 **"Import Git Repository"**
3. 選擇 `foreveremay/ab`
4. 配置設置:
   - **Root Directory**: 點擊 "Edit" → 選擇 `frontend`
   - **Framework Preset**: Vite (自動檢測)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. 點擊 **"Environment Variables"** → **"Add"**:
   ```
   VITE_API_URL = https://你的render後端.onrender.com
   ```
6. 點擊 **"Deploy"**

---

## 📋 部署檢查清單

完成以下所有項目：

### 後端 (Render)
- [ ] PostgreSQL 數據庫已創建
- [ ] 後端服務已部署
- [ ] 數據庫遷移已運行 (`npx prisma migrate deploy`)
- [ ] 測試數據已載入 (`npx prisma db seed`)
- [ ] 後端 URL 已記錄
- [ ] `CORS_ORIGIN` 已更新為前端 URL

### 前端 (Vercel)
- [ ] 前端應用已部署
- [ ] `VITE_API_URL` 環境變數已設置
- [ ] 前端 URL 已記錄

### 測試
- [ ] 可以訪問前端應用
- [ ] 可以成功登入
- [ ] Dashboard 正常顯示
- [ ] 可以查看合約列表
- [ ] 所有功能正常運作

---

## 🔧 環境變數參考

### 後端環境變數 (Render)
```bash
DATABASE_URL=(自動設置)
JWT_SECRET=(自動生成)
PORT=3000
NODE_ENV=production
CORS_ORIGIN=https://你的vercel前端.vercel.app
```

### 前端環境變數 (Vercel)
```bash
VITE_API_URL=https://你的render後端.onrender.com
```

---

## 🎨 部署架構圖

```
GitHub (foreveremay/ab)
         |
         ├─→ Render Blueprint
         |   ├─→ PostgreSQL Database
         |   └─→ Backend Web Service (Node.js + Prisma)
         |        └─→ https://solo-business-backend.onrender.com
         |
         └─→ Vercel
             └─→ Frontend (React + Vite)
                  └─→ https://solo-business-frontend.vercel.app
```

---

## 🆘 常見問題

### Q: 一鍵部署按鈕沒反應?
**A**: 手動使用方法 2，直接在 Dashboard 操作

### Q: Render 部署失敗?
**A**: 
1. 檢查 Logs 查看錯誤
2. 確認 `render.yaml` 格式正確
3. 確保 GitHub 倉庫是公開的或已授權

### Q: Vercel 部署失敗?
**A**:
1. 確認 Root Directory 設置為 `frontend`
2. 檢查環境變數是否正確
3. 查看 Build Logs 了解錯誤

### Q: 登入後出現 CORS 錯誤?
**A**: 
1. 檢查後端 `CORS_ORIGIN` 是否包含前端 URL
2. 確保沒有末尾斜線 (正確: `https://app.vercel.app`, 錯誤: `https://app.vercel.app/`)
3. 等待後端重新部署完成 (約 1-2 分鐘)

### Q: 數據庫無法連接?
**A**:
1. 檢查 `DATABASE_URL` 環境變數
2. 確認數據庫已創建並在運行
3. 在 Render Shell 中運行: `npx prisma db pull` 測試連接

---

## 🔗 有用的連結

- **Render Dashboard**: https://dashboard.render.com
- **Vercel Dashboard**: https://vercel.com/dashboard  
- **GitHub Repository**: https://github.com/foreveremay/ab
- **Render Blueprints**: https://render.com/docs/blueprint-spec
- **Vercel Deployment**: https://vercel.com/docs/deployments/overview

---

## ✅ 完成!

部署成功後,你應該有:

- ✨ 前端應用: `https://xxxxx.vercel.app`
- 🔧 後端 API: `https://xxxxx.onrender.com`
- 💾 PostgreSQL 數據庫 (自動管理)
- 🔐 HTTPS 加密 (自動啟用)
- 🔄 自動部署 (推送到 GitHub = 自動更新)

**享受你的自動化財務管理系統吧！** 💼✨

---

## 📞 需要幫助?

如果遇到任何問題:
1. 查看部署日誌 (Logs)
2. 檢查環境變數設置
3. 確認 CORS 配置正確
4. 檢查數據庫連接狀態

祝部署順利！🚀
