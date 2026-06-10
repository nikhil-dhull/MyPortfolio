const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

/* ===== MIDDLEWARE ===== */
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..'))); // serve frontend

/* ===== RATE LIMITER — max 5 contact submissions per 15 min per IP ===== */
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { success: false, message: 'Too many requests. Please try again in 15 minutes.' }
});

/* ===== NODEMAILER TRANSPORTER ===== */
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,   // your Gmail address
    pass: process.env.EMAIL_PASS    // Gmail App Password (NOT your real password)
  }
});

/* ===== INPUT SANITISER ===== */
function sanitize(str) {
  return String(str).trim().replace(/<[^>]*>/g, '').slice(0, 2000);
}

/* ===== CONTACT API ===== */
app.post('/api/contact', contactLimiter, async (req, res) => {
  const { name, email, subject, message } = req.body;

  // Basic validation
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ success: false, message: 'All fields are required.' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
  }

  const cleanName    = sanitize(name);
  const cleanEmail   = sanitize(email);
  const cleanSubject = sanitize(subject);
  const cleanMessage = sanitize(message);

  /* ── Email to YOU (portfolio owner) ── */
  const ownerMail = {
    from: `"Portfolio Contact" <${process.env.EMAIL_USER}>`,
    to: process.env.OWNER_EMAIL || process.env.EMAIL_USER,
    replyTo: cleanEmail,
    subject: `[Portfolio] ${cleanSubject}`,
    html: `
      <div style="font-family: 'Helvetica Neue', sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #f0ede8; padding: 40px; border-radius: 12px;">
        <div style="border-bottom: 1px solid #1c1c1c; padding-bottom: 20px; margin-bottom: 30px;">
          <span style="font-size: 28px; font-weight: 800; letter-spacing: 0.05em;">KS<span style="color:#c8ff00;">.</span></span>
          <span style="margin-left: 12px; font-size: 12px; color: #555; font-family: monospace; letter-spacing: 0.1em;">NEW MESSAGE FROM PORTFOLIO</span>
        </div>

        <table style="width:100%; border-collapse: collapse; margin-bottom: 24px;">
          <tr>
            <td style="padding: 12px 0; border-bottom: 1px solid #1c1c1c; color:#888; font-size:12px; font-family:monospace; letter-spacing:0.1em; width:100px;">NAME</td>
            <td style="padding: 12px 0; border-bottom: 1px solid #1c1c1c; font-size:15px;">${cleanName}</td>
          </tr>
          <tr>
            <td style="padding: 12px 0; border-bottom: 1px solid #1c1c1c; color:#888; font-size:12px; font-family:monospace; letter-spacing:0.1em;">EMAIL</td>
            <td style="padding: 12px 0; border-bottom: 1px solid #1c1c1c; font-size:15px;">
              <a href="mailto:${cleanEmail}" style="color:#c8ff00; text-decoration:none;">${cleanEmail}</a>
            </td>
          </tr>
          <tr>
            <td style="padding: 12px 0; border-bottom: 1px solid #1c1c1c; color:#888; font-size:12px; font-family:monospace; letter-spacing:0.1em;">SUBJECT</td>
            <td style="padding: 12px 0; border-bottom: 1px solid #1c1c1c; font-size:15px;">${cleanSubject}</td>
          </tr>
        </table>

        <div style="background:#111; border-radius:8px; padding:20px; margin-bottom:24px; border:1px solid #1c1c1c;">
          <div style="font-family:monospace; font-size:11px; color:#555; letter-spacing:0.1em; margin-bottom:10px;">MESSAGE</div>
          <p style="font-size:15px; line-height:1.8; color:#ccc; margin:0;">${cleanMessage.replace(/\n/g, '<br/>')}</p>
        </div>

        <a href="mailto:${cleanEmail}?subject=Re: ${encodeURIComponent(cleanSubject)}"
           style="display:inline-block; background:#c8ff00; color:#000; padding:12px 24px; border-radius:50px; text-decoration:none; font-weight:700; font-size:14px;">
          Reply to ${cleanName} ↗
        </a>

        <div style="margin-top:32px; padding-top:20px; border-top:1px solid #1c1c1c; font-size:11px; color:#333; font-family:monospace;">
          Sent via kulpreetsingh.dev contact form
        </div>
      </div>
    `
  };

  /* ── Auto-reply to SENDER ── */
  const senderMail = {
    from: `"Kulpreet Singh" <${process.env.EMAIL_USER}>`,
    to: cleanEmail,
    subject: `Got your message, ${cleanName.split(' ')[0]}! 👋`,
    html: `
      <div style="font-family: 'Helvetica Neue', sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #f0ede8; padding: 40px; border-radius: 12px;">
        <div style="border-bottom: 1px solid #1c1c1c; padding-bottom: 20px; margin-bottom: 30px;">
          <span style="font-size: 28px; font-weight: 800; letter-spacing: 0.05em;">KS<span style="color:#c8ff00;">.</span></span>
        </div>

        <h2 style="font-size: 28px; font-weight: 800; margin-bottom: 16px;">
          Thanks for reaching out, ${cleanName.split(' ')[0]}!
        </h2>
        <p style="font-size: 15px; line-height: 1.8; color: #888; margin-bottom: 24px;">
          I've received your message about <strong style="color:#f0ede8;">"${cleanSubject}"</strong>
          and will get back to you within <strong style="color:#c8ff00;">24 hours</strong>.
        </p>
        <p style="font-size: 15px; line-height: 1.8; color: #888; margin-bottom: 32px;">
          In the meantime, feel free to check out my work on GitHub or connect on LinkedIn.
        </p>

        <div style="display:flex; gap:12px; margin-bottom:32px;">
          <a href="https://github.com/nikhil-dhull"
             style="background:#1c1c1c; color:#f0ede8; padding:10px 20px; border-radius:50px; text-decoration:none; font-size:13px; font-weight:600;">
            GitHub ↗
          </a>
          <a href="https://linkedin.com/in/kulpreet-singh"
             style="background:#1c1c1c; color:#f0ede8; padding:10px 20px; border-radius:50px; text-decoration:none; font-size:13px; font-weight:600;">
            LinkedIn ↗
          </a>
        </div>

        <div style="background:#111; border-radius:8px; padding:16px 20px; border:1px solid #1c1c1c; margin-bottom:32px;">
          <div style="font-family:monospace; font-size:11px; color:#555; letter-spacing:0.1em; margin-bottom:8px;">YOUR MESSAGE</div>
          <p style="font-size:13px; line-height:1.7; color:#555; margin:0;">${cleanMessage.replace(/\n/g, '<br/>')}</p>
        </div>

        <div style="font-size:11px; color:#333; font-family:monospace;">
          Kulpreet Singh · Full Stack Developer & ML Enthusiast · Jind, Haryana
        </div>
      </div>
    `
  };

  try {
    await transporter.sendMail(ownerMail);
    await transporter.sendMail(senderMail);
    console.log(`[Contact] Message from ${cleanName} <${cleanEmail}>`);
    res.json({ success: true, message: 'Message sent successfully!' });
  } catch (err) {
    console.error('[Email Error]', err.message);
    res.status(500).json({ success: false, message: 'Failed to send email. Please try again.' });
  }
});

/* ===== HEALTH CHECK ===== */
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

/* ===== CATCH-ALL — serve frontend ===== */
app.get('*', (req, res) => res.sendFile(path.join(__dirname, '..', 'index.html')));

app.listen(PORT, () => {
  console.log(`\n🚀 Portfolio server running at http://localhost:${PORT}`);
  console.log(`📧 Emails will be sent from: ${process.env.EMAIL_USER || '(set EMAIL_USER in .env)'}\n`);
});
