# 📧 Newsletter System - Setup Guide Lengkap

System newsletter dengan MongoDB, auto-send email, dan admin dashboard.

## 🎯 Fitur Lengkap

### Backend:
- ✅ Subscribe/Unsubscribe email
- ✅ Auto-send thank you email
- ✅ MongoDB database untuk menyimpan subscribers
- ✅ Send mass email campaigns
- ✅ Campaign history tracking
- ✅ Beautiful HTML email templates
- ✅ Rate limiting untuk prevent spam

### Frontend Admin Panel:
- ✅ View subscriber list
- ✅ Statistics dashboard
- ✅ Send campaign form
- ✅ Campaign history
- ✅ Delete subscribers
- ✅ Responsive UI

---

## 🚀 Setup Backend (Step-by-Step)

### Step 1: Install MongoDB

**Option A: MongoDB Local**
```bash
# Windows (gunakan MongoDB Installer)
# Download dari: https://www.mongodb.com/try/download/community

# Atau install via Chocolatey
choco install mongodb

# Start MongoDB service
net start MongoDB
```

**Option B: MongoDB Atlas (Cloud - Gratis)**
1. Buka https://www.mongodb.com/cloud/atlas
2. Sign up / Login
3. Create New Cluster (pilih FREE tier M0)
4. Tunggu cluster selesai deploy (~3-5 menit)
5. Klik "Connect" → "Connect your application"
6. Copy connection string

### Step 2: Install Dependencies

```bash
cd newsletter-backend
npm install
```

Dependencies yang diinstall:
- express: Web framework
- cors: Handle CORS
- nodemailer: Send emails
- mongoose: MongoDB ODM
- dotenv: Environment variables

### Step 3: Setup Gmail App Password

**PENTING:** Gunakan App Password, bukan password Gmail biasa!

1. Buka https://myaccount.google.com/security
2. Enable **"2-Step Verification"** jika belum aktif
3. Scroll down, cari **"App passwords"**
4. Klik → Pilih **"Mail"** → **"Other (Custom name)"**
5. Beri nama: "Newsletter Backend"
6. Copy password 16 karakter (format: xxxx-xxxx-xxxx-xxxx)

### Step 4: Setup Environment Variables

```bash
cp .env.example .env
```

Edit file `.env`:

```env
PORT=5000

# Gmail configuration
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=abcd-efgh-ijkl-mnop    # 16 char app password

# Admin secret (ganti dengan random string yang kuat)
ADMIN_SECRET=rahasia-super-kuat-jangan-dibagikan-123

# MongoDB URI
# Local:
MONGODB_URI=mongodb://localhost:27017/newsletter

# Atau Atlas (cloud):
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/newsletter

# Portfolio URL (opsional)
PORTFOLIO_URL=https://your-portfolio.com
```

### Step 5: Run Backend Server

```bash
npm run dev
```

Output yang benar:
```
✅ Newsletter backend running on port 5000
📧 Email service configured
✅ Email server is ready to send messages
✅ Connected to MongoDB
```

### Step 6: Test API

Test dengan Postman atau curl:

**1. Health Check:**
```bash
curl http://localhost:5000/health
```

**2. Subscribe:**
```bash
curl -X POST http://localhost:5000/api/newsletter/subscribe \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'
```

Jika berhasil, email "test@example.com" akan terima email ucapan terima kasih!

---

## 🎨 Setup Frontend Admin Panel

### Step 1: Akses Admin Panel

Buka browser: `http://localhost:3000/admin/newsletter`

### Step 2: Login

Masukkan **ADMIN_SECRET** yang Anda set di file `.env` backend.

Contoh: `rahasia-super-kuat-jangan-dibagikan-123`

### Step 3: Explore Features

1. **Subscribers Tab:**
   - View all subscribers
   - See active/inactive status
   - Delete subscribers

2. **Send Campaign Tab:**
   - Form untuk kirim email massal
   - Fields: Title, Subject, Description, Link
   - Send to all active subscribers

3. **Campaign History Tab:**
   - View semua campaign yang pernah dikirim
   - Statistics: sent, success, failed

---

## 📤 Cara Kirim Campaign Email

### Step 1: Isi Form Campaign

```
Title: New Blog Post: React Best Practices
Subject: 🚀 Check out my latest article!
Description:
  Hi there!

  I just published a new article about React best practices
  that I think you'll find interesting.

  In this article, I cover:
  - Performance optimization tips
  - Clean code patterns
  - Common mistakes to avoid

  Happy reading!

Link: https://your-blog.com/react-best-practices
Button Text: Read Article
```

### Step 2: Klik "Send to X Subscribers"

System akan:
1. Send email ke semua active subscribers
2. Track success/failed count
3. Save campaign history
4. Return result summary

### Step 3: Check Result

```json
{
  "success": true,
  "message": "Campaign sent! Success: 48, Failed: 2",
  "data": {
    "campaignId": "...",
    "totalSent": 48,
    "failed": 2,
    "totalRecipients": 50
  }
}
```

---

## 🌐 Deploy ke Production

### Option 1: Backend ke Render.com

1. Push folder `newsletter-backend/` ke GitHub
2. Buka https://render.com → Login
3. New + → Web Service
4. Connect GitHub repository
5. Settings:
   - **Name**: newsletter-backend
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
6. Environment Variables → Add:
   ```
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   ADMIN_SECRET=your-secret
   MONGODB_URI=your-mongodb-atlas-uri
   PORTFOLIO_URL=https://your-portfolio.com
   ```
7. Create Web Service

URL akan jadi: `https://newsletter-backend-xxx.onrender.com`

### Option 2: Backend ke Railway.app

1. Buka https://railway.app
2. New Project → Deploy from GitHub
3. Select repository
4. Add environment variables
5. Deploy

### Option 3: Frontend ke Vercel/Netlify

Update API URL di `NewsletterAdmin.jsx`:

```javascript
const API_URL = process.env.REACT_APP_API_URL || "https://your-backend.onrender.com";
```

Tambah ke `.env`:
```
REACT_APP_API_URL=https://your-backend.onrender.com
```

Deploy frontend seperti biasa dengan Vercel/Netlify.

---

## 🔒 Security Tips

### 1. Protect Admin Secret
```javascript
// GOOD ✅
ADMIN_SECRET=y8K2mP9nX7cV4bQ1wL5zR3tH6jF0

// BAD ❌
ADMIN_SECRET=123456
ADMIN_SECRET=admin
```

### 2. Use Environment Variables
Jangan hardcode credentials di code!

### 3. Rate Limiting (Optional)
Install `express-rate-limit`:
```bash
npm install express-rate-limit
```

Add to `server-mongodb.js`:
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

---

## 📊 Database Schema

### Subscriber Model
```javascript
{
  email: String (unique, required),
  subscribedAt: Date,
  isActive: Boolean,
  unsubscribedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### EmailCampaign Model
```javascript
{
  title: String (required),
  subject: String (required),
  description: String (required),
  link: String,
  linkText: String,
  sentAt: Date,
  recipientCount: Number,
  successCount: Number,
  failCount: Number,
  status: String (sending|completed|failed),
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🎨 Customize Email Templates

Edit di `server-mongodb.js`:

### Thank You Email:
```javascript
const getThankYouEmailHTML = (email) => {
  return `
    <!-- Edit HTML disini -->
    <div style="background: #your-color">
      <!-- Customize content -->
    </div>
  `;
};
```

### Campaign Email:
```javascript
const getCampaignEmailHTML = (campaign) => {
  return `
    <!-- Edit HTML disini -->
  `;
};
```

---

## 🐛 Troubleshooting

### Problem: MongoDB connection failed
**Solution:**
- Check MongoDB service is running: `net start MongoDB`
- Check connection string di `.env`
- For Atlas: Whitelist IP address di MongoDB dashboard

### Problem: Email tidak terkirim
**Solution:**
- Pastikan Gmail App Password benar (16 char)
- Check 2-Step Verification aktif
- Cek spam folder
- Pastikan `EMAIL_USER` dan `EMAIL_PASS` benar

### Problem: "Unauthorized" di admin panel
**Solution:**
- Pastikan `ADMIN_SECRET` di frontend sama dengan backend
- Clear localStorage: `localStorage.clear()`
- Re-login dengan secret yang benar

### Problem: CORS error
**Solution:**
Update `server-mongodb.js`:
```javascript
app.use(cors({
  origin: ['http://localhost:3000', 'https://your-frontend-domain.com'],
  credentials: true
}));
```

---

## 📝 API Documentation

### Subscribe
```
POST /api/newsletter/subscribe
Body: { "email": "user@example.com" }
Response: { "success": true, "message": "..." }
```

### Get Subscribers (Protected)
```
GET /api/newsletter/subscribers
Headers: { "Authorization": "Bearer your-secret" }
Response: { "success": true, "subscribers": [...], "stats": {...} }
```

### Send Campaign (Protected)
```
POST /api/newsletter/send-campaign
Headers: { "Authorization": "Bearer your-secret" }
Body: {
  "title": "...",
  "subject": "...",
  "description": "...",
  "link": "...",
  "linkText": "..."
}
```

### Get Campaigns (Protected)
```
GET /api/newsletter/campaigns
Headers: { "Authorization": "Bearer your-secret" }
Response: { "success": true, "campaigns": [...] }
```

### Delete Subscriber (Protected)
```
DELETE /api/newsletter/subscriber/:id
Headers: { "Authorization": "Bearer your-secret" }
```

---

## 🎯 Next Steps

1. ✅ Setup MongoDB (local atau Atlas)
2. ✅ Configure Gmail App Password
3. ✅ Update `.env` file
4. ✅ Run backend: `npm run dev`
5. ✅ Test subscription
6. ✅ Access admin panel: `/admin/newsletter`
7. ✅ Send test campaign
8. ✅ Deploy to production

---

## 💡 Tips

- Gunakan MongoDB Atlas untuk production (gratis tier cukup untuk ribuan subscribers)
- Setup custom domain untuk backend (lebih professional)
- Backup database secara regular
- Monitor email sending limits (Gmail: 500/day for free accounts)
- Consider upgrade to SendGrid/Mailgun untuk scale lebih besar

---

Need help? Check the code comments or create an issue!

Happy sending! 📧✨
