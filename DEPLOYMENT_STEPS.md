# 🚀 Solo Business System - 部署步驟指南

## 📌 當前狀態
✅ **GitHub 倉庫已創建**: https://github.com/foreveremay/ab  
✅ **代碼已推送**: 所有文件已上傳到 GitHub

---

## 🎯 接下來的步驟

### Step 1: 部署後端到 Railway

#### 1.1 註冊 Railway 帳號
1. 前往 [railway.app](https://railway.app)
2. 點擊 **"Login with GitHub"**
3. 授權 Railway 訪問你的 GitHub 帳號

#### 1.2 創建新項目並部署
1. 登入後點擊 **"New Project"**
2. 選擇 **"Deploy from GitHub repo"**
3. 選擇倉庫: `foreveremay/ab`
4. Railway 會自動檢測到項目

#### 1.3 添加 PostgreSQL 數據庫
1. 在項目中點擊 **"+ New"**
2. 選擇 **"Database" → "Add PostgreSQL"**
3. 數據庫會自動創建並連接

#### 1.4 配置後端服務
1. 點擊你的服務（應該顯示為 "ab" 或自動檢測的名稱）
2. 進入 **"Settings"** 標籤
3. 設置 **Root Directory**: `backend`
4. 進入 **"Variables"** 標籤，添加環境變數:
   ```
   DATABASE_URL = ${{Postgres.DATABASE_URL}}
   JWT_SECRET = your-super-secret-jwt-key-change-this
   PORT = 3000
   NODE_ENV = production
   ```
5. 點擊 **"Deploy"**

#### 1.5 運行數據庫遷移
1. 等待部署完成
2. 點擊服務，選擇 **"Deploy Logs"** 標籤
3. 確認沒有錯誤
4. 在 Railway Terminal 中運行:
   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```
   
#### 1.6 獲取後端 URL
1. 在 **"Settings"** → **"Networking"** 中
2. 點擊 **"Generate Domain"**
3. 複製生成的 URL（例如：`https://ab-production-xxxx.up.railway.app`）

---

### Step 2: 部署前端到 Vercel

#### 2.1 註冊 Vercel 帳號
1. 前往 [vercel.com](https://vercel.com)
2. 點擊 **"Sign Up"**
3. 選擇 **"Continue with GitHub"**

#### 2.2 導入項目
1. 在 Vercel Dashboard 點擊 **"Add New..." → "Project"**
2. 從列表中選擇 `foreveremay/ab`
3. 點擊 **"Import"**

#### 2.3 配置構建設置
在配置頁面設置:
- **Framework Preset**: Vite
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

#### 2.4 添加環境變數
在 **"Environment Variables"** 區域添加:
```
VITE_API_URL = https://你的railway後端url.railway.app
```
（使用 Step 1.6 獲取的 URL）

#### 2.5 部署
1. 點擊 **"Deploy"**
2. 等待構建完成（約 1-2 分鐘）
3. 部署成功後會顯示你的網站 URL

---

### Step 3: 更新後端 CORS 設置

#### 3.1 在 Railway 中更新環境變數
1. 返回 Railway 項目
2. 進入後端服務的 **"Variables"** 標籤
3. 添加新變數:
   ```
   CORS_ORIGIN = https://你的vercel網址.vercel.app
   ```
4. 保存後服務會自動重新部署

---

### Step 4: 測試部署

#### 4.1 訪問前端應用
1. 打開 Vercel 提供的 URL
2. 應該能看到登入頁面

#### 4.2 測試登入
使用預設帳號:
- **管理員**: admin@solobusiness.com / admin123
- **用戶**: user@solobusiness.com / user123

#### 4.3 驗證功能
- ✅ 登入功能
- ✅ Dashboard 顯示
- ✅ 合約列表
- ✅ 交易管理
- ✅ 所有 CRUD 操作

---

### Step 5: 安全性設置（重要！）

#### 5.1 更改 JWT Secret
1. 在 Railway 中更新 `JWT_SECRET` 為強隨機字符串
2. 推薦使用工具生成: https://randomkeygen.com/

#### 5.2 更改管理員密碼
1. 登入系統後
2. 前往設置頁面
3. 更改默認密碼

#### 5.3 設置數據庫備份
1. 在 Railway PostgreSQL 服務中
2. 啟用自動備份功能

---

## 📊 部署後檢查清單

- [ ] 後端 API 可訪問
- [ ] 前端應用可訪問
- [ ] 登入功能正常
- [ ] 數據庫連接正常
- [ ] 所有頁面可正常加載
- [ ] CORS 配置正確
- [ ] HTTPS 已啟用（Railway 和 Vercel 自動提供）
- [ ] JWT Secret 已更改
- [ ] 管理員密碼已更改

---

## 🔗 有用的連結

- **Railway Dashboard**: https://railway.app/dashboard
- **Vercel Dashboard**: https://vercel.com/dashboard
- **GitHub Repository**: https://github.com/foreveremay/ab
- **Backend Logs**: Railway → 你的項目 → Deploy Logs
- **Frontend Logs**: Vercel → 你的項目 → Deployments

---

## 💡 提示

1. **免費額度**:
   - Railway: 每月 $5 免費額度
   - Vercel: 無限部署（免費層）

2. **自動部署**:
   - 推送到 GitHub main 分支 = 自動重新部署
   - Pull Request = 生成預覽部署

3. **查看日誌**:
   - 有問題時先查看 Railway 和 Vercel 的部署日誌
   - 使用 `console.log` 調試時記得查看相應的日誌

---

**準備好了嗎？開始部署吧！🚀**
