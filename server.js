const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage (untuk testing, nanti bisa diganti dengan MongoDB)
let subscribers = [];

// Email transporter configuration
// Gunakan Gmail atau service email lain
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER, // Email Anda
    pass: process.env.EMAIL_PASS  // App Password Gmail
  }
});

// Email template
const getThankYouEmailHTML = (email) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: 'Arial', sans-serif;
          background-color: #f4f4f4;
          margin: 0;
          padding: 0;
        }
        .container {
          max-width: 600px;
          margin: 40px auto;
          background: white;
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
        }
        .header {
          background: linear-gradient(135deg, #14b8a6 0%, #0891b2 100%);
          color: white;
          padding: 40px 20px;
          text-align: center;
        }
        .header h1 {
          margin: 0;
          font-size: 28px;
        }
        .content {
          padding: 40px 30px;
          color: #333;
          line-height: 1.6;
        }
        .content h2 {
          color: #14b8a6;
          margin-top: 0;
        }
        .button {
          display: inline-block;
          padding: 12px 30px;
          background: linear-gradient(135deg, #14b8a6, #0891b2);
          color: white;
          text-decoration: none;
          border-radius: 25px;
          margin: 20px 0;
          font-weight: 600;
        }
        .footer {
          background: #f8f8f8;
          padding: 20px;
          text-align: center;
          color: #666;
          font-size: 14px;
        }
        .social-links {
          margin: 20px 0;
        }
        .social-links a {
          display: inline-block;
          margin: 0 10px;
          color: #14b8a6;
          text-decoration: none;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Welcome to My Newsletter!</h1>
        </div>
        <div class="content">
          <h2>Thank You for Subscribing!</h2>
          <p>Hi there! 👋</p>
          <p>Thank you so much for subscribing to my newsletter. I'm excited to have you on board!</p>
          <p>You'll receive updates about:</p>
          <ul>
            <li>📝 Latest blog posts and articles</li>
            <li>💻 New projects and code tutorials</li>
            <li>🚀 Tech tips and best practices</li>
            <li>🎯 Exclusive content for subscribers</li>
          </ul>
          <p>In the meantime, feel free to explore my portfolio and projects:</p>
          <a href="https://your-portfolio-url.com" class="button">Visit My Portfolio</a>
          <p>If you have any questions or just want to say hi, feel free to reply to this email!</p>
          <p>Best regards,<br><strong>Anjas Rani</strong><br>Frontend Developer</p>
        </div>
        <div class="footer">
          <div class="social-links">
            <a href="https://github.com/Anjaszz">GitHub</a> |
            <a href="https://www.linkedin.com/in/anjas-rani-562396212">LinkedIn</a> |
            <a href="https://instagram.com/anjaszz_">Instagram</a>
          </div>
          <p>You're receiving this email because you subscribed to my newsletter.</p>
          <p style="font-size: 12px; color: #999;">
            If you no longer wish to receive these emails, you can unsubscribe anytime.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// API endpoint untuk subscribe
app.post('/api/newsletter/subscribe', async (req, res) => {
  try {
    const { email } = req.body;

    // Validasi email
    if (!email || !email.includes('@')) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    // Cek duplicate
    const existingSubscriber = subscribers.find(sub => sub.email === email);
    if (existingSubscriber) {
      return res.status(400).json({
        success: false,
        message: 'This email is already subscribed!'
      });
    }

    // Simpan subscriber
    const subscriber = {
      email,
      subscribedAt: new Date(),
      id: Date.now().toString()
    };
    subscribers.push(subscriber);

    // Kirim email ucapan terima kasih
    const mailOptions = {
      from: {
        name: 'Anjas Rani - Portfolio',
        address: process.env.EMAIL_USER
      },
      to: email,
      subject: '🎉 Thank You for Subscribing to My Newsletter!',
      html: getThankYouEmailHTML(email)
    };

    // Send email
    await transporter.sendMail(mailOptions);

    // Response sukses
    res.status(200).json({
      success: true,
      message: 'Successfully subscribed! Check your email for confirmation.',
      data: { email: subscriber.email }
    });

  } catch (error) {
    console.error('Error subscribing:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to subscribe. Please try again later.'
    });
  }
});

// Endpoint untuk mendapatkan semua subscribers (protected dengan simple auth)
app.get('/api/newsletter/subscribers', (req, res) => {
  const authHeader = req.headers.authorization;

  // Simple auth check (ganti dengan auth yang lebih aman di production)
  if (authHeader !== `Bearer ${process.env.ADMIN_SECRET}`) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized'
    });
  }

  res.json({
    success: true,
    count: subscribers.length,
    subscribers: subscribers
  });
});

// Endpoint untuk unsubscribe
app.post('/api/newsletter/unsubscribe', (req, res) => {
  const { email } = req.body;

  const index = subscribers.findIndex(sub => sub.email === email);
  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: 'Email not found in subscribers list'
    });
  }

  subscribers.splice(index, 1);

  res.json({
    success: true,
    message: 'Successfully unsubscribed'
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

app.listen(PORT, () => {
  console.log(`✅ Newsletter backend running on port ${PORT}`);
  console.log(`📧 Email service configured`);
});
