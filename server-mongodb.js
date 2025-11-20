const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const mongoose = require('mongoose');
require('dotenv').config();

const Subscriber = require('./models/Subscriber');
const EmailCampaign = require('./models/EmailCampaign');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ Connected to MongoDB'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Email transporter configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Verify email configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Email configuration error:', error);
  } else {
    console.log('✅ Email server is ready to send messages');
  }
});

// ==================== EMAIL TEMPLATES ====================

const getThankYouEmailHTML = (email) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Arial', sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 40px auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #14b8a6 0%, #0891b2 100%); color: white; padding: 40px 20px; text-align: center; }
        .header h1 { margin: 0; font-size: 28px; }
        .content { padding: 40px 30px; color: #333; line-height: 1.6; }
        .content h2 { color: #14b8a6; margin-top: 0; }
        .button { display: inline-block; padding: 12px 30px; background: linear-gradient(135deg, #14b8a6, #0891b2); color: white; text-decoration: none; border-radius: 25px; margin: 20px 0; font-weight: 600; }
        .footer { background: #f8f8f8; padding: 20px; text-align: center; color: #666; font-size: 14px; }
        .social-links { margin: 20px 0; }
        .social-links a { display: inline-block; margin: 0 10px; color: #14b8a6; text-decoration: none; }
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
          <a href="${process.env.PORTFOLIO_URL || 'https://your-portfolio.com'}" class="button">Visit My Portfolio</a>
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
            <a href="${process.env.PORTFOLIO_URL}/unsubscribe?email=${email}" style="color: #999;">Unsubscribe</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getCampaignEmailHTML = (campaign) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Arial', sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 40px auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #14b8a6 0%, #0891b2 100%); color: white; padding: 40px 20px; text-align: center; }
        .header h1 { margin: 0; font-size: 28px; }
        .content { padding: 40px 30px; color: #333; line-height: 1.8; }
        .content h2 { color: #14b8a6; margin-top: 0; font-size: 24px; }
        .description { font-size: 16px; line-height: 1.8; margin: 20px 0; white-space: pre-wrap; }
        .button { display: inline-block; padding: 14px 40px; background: linear-gradient(135deg, #14b8a6, #0891b2); color: white; text-decoration: none; border-radius: 25px; margin: 30px 0 20px 0; font-weight: 600; font-size: 16px; }
        .button:hover { opacity: 0.9; }
        .footer { background: #f8f8f8; padding: 20px; text-align: center; color: #666; font-size: 14px; }
        .social-links { margin: 20px 0; }
        .social-links a { display: inline-block; margin: 0 10px; color: #14b8a6; text-decoration: none; }
        .divider { border-top: 2px solid #f0f0f0; margin: 30px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📬 Newsletter Update</h1>
        </div>
        <div class="content">
          <h2>${campaign.title}</h2>
          <div class="description">${campaign.description}</div>
          ${campaign.link ? `
            <div style="text-align: center;">
              <a href="${campaign.link}" class="button">${campaign.linkText || 'Read More'}</a>
            </div>
          ` : ''}
          <div class="divider"></div>
          <p style="color: #666; font-size: 14px;">
            Thank you for being a valued subscriber!
            I hope you enjoy this update.
          </p>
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
            <a href="${process.env.PORTFOLIO_URL}/unsubscribe" style="color: #999;">Unsubscribe</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// ==================== MIDDLEWARE ====================

// Simple auth middleware
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (authHeader !== `Bearer ${process.env.ADMIN_SECRET}`) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized'
    });
  }

  next();
};

// ==================== API ENDPOINTS ====================

// Subscribe to newsletter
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

    // Cek apakah email sudah subscribe
    let subscriber = await Subscriber.findOne({ email });

    if (subscriber && subscriber.isActive) {
      return res.status(400).json({
        success: false,
        message: 'This email is already subscribed!'
      });
    }

    // Jika pernah unsubscribe, reactive
    if (subscriber && !subscriber.isActive) {
      subscriber.isActive = true;
      subscriber.subscribedAt = new Date();
      subscriber.unsubscribedAt = null;
      await subscriber.save();
    } else {
      // Buat subscriber baru
      subscriber = new Subscriber({ email });
      await subscriber.save();
    }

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

    await transporter.sendMail(mailOptions);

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

// Get all subscribers (Protected)
app.get('/api/newsletter/subscribers', authMiddleware, async (req, res) => {
  try {
    const { active } = req.query;

    const filter = {};
    if (active !== undefined) {
      filter.isActive = active === 'true';
    }

    const subscribers = await Subscriber.find(filter)
      .sort({ subscribedAt: -1 })
      .select('-__v');

    const stats = {
      total: await Subscriber.countDocuments(),
      active: await Subscriber.countDocuments({ isActive: true }),
      inactive: await Subscriber.countDocuments({ isActive: false })
    };

    res.json({
      success: true,
      stats,
      count: subscribers.length,
      subscribers
    });
  } catch (error) {
    console.error('Error fetching subscribers:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch subscribers'
    });
  }
});

// Unsubscribe
app.post('/api/newsletter/unsubscribe', async (req, res) => {
  try {
    const { email } = req.body;

    const subscriber = await Subscriber.findOne({ email });

    if (!subscriber) {
      return res.status(404).json({
        success: false,
        message: 'Email not found in subscribers list'
      });
    }

    subscriber.isActive = false;
    subscriber.unsubscribedAt = new Date();
    await subscriber.save();

    res.json({
      success: true,
      message: 'Successfully unsubscribed'
    });
  } catch (error) {
    console.error('Error unsubscribing:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to unsubscribe'
    });
  }
});

// Send campaign email to all subscribers (Protected)
app.post('/api/newsletter/send-campaign', authMiddleware, async (req, res) => {
  try {
    const { title, subject, description, link, linkText } = req.body;

    // Validasi input
    if (!title || !subject || !description) {
      return res.status(400).json({
        success: false,
        message: 'Title, subject, and description are required'
      });
    }

    // Get active subscribers
    const subscribers = await Subscriber.find({ isActive: true });

    if (subscribers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No active subscribers found'
      });
    }

    // Create campaign record
    const campaign = new EmailCampaign({
      title,
      subject,
      description,
      link: link || '',
      linkText: linkText || 'Read More',
      recipientCount: subscribers.length,
      status: 'sending'
    });
    await campaign.save();

    // Send emails (in background)
    let successCount = 0;
    let failCount = 0;

    // Process emails in batches to avoid rate limiting
    const batchSize = 10;
    for (let i = 0; i < subscribers.length; i += batchSize) {
      const batch = subscribers.slice(i, i + batchSize);

      const emailPromises = batch.map(async (subscriber) => {
        try {
          const mailOptions = {
            from: {
              name: 'Anjas Rani - Portfolio',
              address: process.env.EMAIL_USER
            },
            to: subscriber.email,
            subject: subject,
            html: getCampaignEmailHTML({
              title,
              description,
              link,
              linkText
            })
          };

          await transporter.sendMail(mailOptions);
          successCount++;
        } catch (error) {
          console.error(`Failed to send to ${subscriber.email}:`, error);
          failCount++;
        }
      });

      await Promise.all(emailPromises);

      // Small delay between batches
      if (i + batchSize < subscribers.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    // Update campaign
    campaign.successCount = successCount;
    campaign.failCount = failCount;
    campaign.status = failCount === 0 ? 'completed' : 'completed';
    await campaign.save();

    res.json({
      success: true,
      message: `Campaign sent! Success: ${successCount}, Failed: ${failCount}`,
      data: {
        campaignId: campaign._id,
        totalSent: successCount,
        failed: failCount,
        totalRecipients: subscribers.length
      }
    });

  } catch (error) {
    console.error('Error sending campaign:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send campaign'
    });
  }
});

// Get campaign history (Protected)
app.get('/api/newsletter/campaigns', authMiddleware, async (req, res) => {
  try {
    const campaigns = await EmailCampaign.find()
      .sort({ sentAt: -1 })
      .select('-__v');

    res.json({
      success: true,
      count: campaigns.length,
      campaigns
    });
  } catch (error) {
    console.error('Error fetching campaigns:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch campaigns'
    });
  }
});

// Delete subscriber (Protected)
app.delete('/api/newsletter/subscriber/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const subscriber = await Subscriber.findByIdAndDelete(id);

    if (!subscriber) {
      return res.status(404).json({
        success: false,
        message: 'Subscriber not found'
      });
    }

    res.json({
      success: true,
      message: 'Subscriber deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting subscriber:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete subscriber'
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Newsletter backend running on port ${PORT}`);
  console.log(`📧 Email service configured`);
  console.log(`🗄️  Database: ${mongoose.connection.readyState === 1 ? 'Connected' : 'Connecting...'}`);
});
