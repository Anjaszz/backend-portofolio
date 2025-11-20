# Newsletter Backend

Backend service untuk fitur newsletter subscription dengan automatic thank you email.

## Features

✅ Email subscription dengan validasi
✅ Auto-send thank you email ke subscriber
✅ Prevent duplicate subscriptions
✅ Email template yang professional
✅ API untuk unsubscribe
✅ Protected endpoint untuk view subscribers

## Setup Instructions

### 1. Install Dependencies

```bash
cd newsletter-backend
npm install
```

### 2. Setup Gmail App Password

Karena menggunakan Gmail untuk kirim email, Anda perlu setup App Password:

1. Buka Google Account Settings: https://myaccount.google.com/
2. Pilih "Security" di sidebar
3. Enable "2-Step Verification" jika belum aktif
4. Cari "App passwords" dan klik
5. Pilih "Mail" dan "Other (Custom name)"
6. Beri nama: "Newsletter Backend"
7. Copy password yang dihasilkan (16 karakter)

### 3. Setup Environment Variables

```bash
cp .env.example .env
```

Edit file `.env` dan isi:

```env
PORT=5000
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-16-char-app-password
ADMIN_SECRET=rahasia123
```

### 4. Run Server

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

Server akan berjalan di: http://localhost:5000

## API Endpoints

### 1. Subscribe to Newsletter

**POST** `/api/newsletter/subscribe`

Request:
```json
{
  "email": "user@example.com"
}
```

Response (Success):
```json
{
  "success": true,
  "message": "Successfully subscribed! Check your email for confirmation.",
  "data": {
    "email": "user@example.com"
  }
}
```

### 2. Get All Subscribers (Protected)

**GET** `/api/newsletter/subscribers`

Headers:
```
Authorization: Bearer your-admin-secret
```

Response:
```json
{
  "success": true,
  "count": 5,
  "subscribers": [
    {
      "id": "1234567890",
      "email": "user@example.com",
      "subscribedAt": "2024-01-20T10:30:00.000Z"
    }
  ]
}
```

### 3. Unsubscribe

**POST** `/api/newsletter/unsubscribe`

Request:
```json
{
  "email": "user@example.com"
}
```

### 4. Health Check

**GET** `/health`

## Update Frontend

Update URL di file `NewsLetter.jsx` dan `Footer.jsx`:

```javascript
const response = await axios.post(
  "http://localhost:5000/api/newsletter/subscribe",  // Development
  // "https://your-backend-url.com/api/newsletter/subscribe",  // Production
  {
    email: email,
  }
);
```

## Deploy ke Production

### Option 1: Deploy ke Render.com (Gratis)

1. Push kode backend ke GitHub repository
2. Buka https://render.com
3. Klik "New +" → "Web Service"
4. Connect repository
5. Set environment variables di dashboard
6. Deploy!

### Option 2: Deploy ke Railway.app (Gratis)

1. Buka https://railway.app
2. Klik "New Project" → "Deploy from GitHub repo"
3. Pilih repository
4. Set environment variables
5. Deploy!

### Option 3: Deploy ke Vercel (Serverless)

Perlu ubah structure sedikit untuk serverless functions.

## Database (Optional Upgrade)

Untuk production, disarankan pakai database seperti MongoDB:

```bash
npm install mongoose
```

Buat file `models/Subscriber.js` dan update `server.js` untuk menggunakan MongoDB.

## Security Notes

⚠️ **PENTING:**
- Jangan commit file `.env` ke git
- Gunakan App Password, bukan password email asli
- Update `ADMIN_SECRET` dengan random string yang kuat
- Di production, gunakan proper authentication (JWT, OAuth, etc)

## Troubleshooting

### Email tidak terkirim

1. Pastikan App Password sudah benar
2. Cek "Less secure app access" di Google Account (untuk akun lama)
3. Pastikan 2-Step Verification aktif
4. Cek spam folder email penerima

### CORS Error

Pastikan frontend dan backend domain sudah dikonfigurasi dengan benar di CORS settings.

## License

MIT
