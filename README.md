# Kulpreet Singh — Portfolio v2 (Full Stack)

Dark, minimal portfolio with horizontal scroll manifesto, real images, and a Node.js/Express contact backend that sends emails via Gmail.

---

## 📁 Project Structure

```
kulpreet-portfolio-v2/
├── index.html              ← Main frontend page
├── css/
│   └── style.css           ← All styles
├── js/
│   └── main.js             ← Cursor, scroll, parallax, form submit
├── server/
│   └── index.js            ← Express server + Nodemailer contact API
├── assets/
│   └── images/             ← 📸 PUT YOUR PHOTOS HERE (see below)
├── package.json
├── .env.example            ← Copy this to .env and fill in credentials
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env
```
Open `.env` and fill in:
```
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_char_app_password
OWNER_EMAIL=your_gmail@gmail.com
```

> **Getting Gmail App Password:**
> 1. Go to [myaccount.google.com](https://myaccount.google.com)
> 2. Security → 2-Step Verification → Turn ON
> 3. Search "App Passwords" → Select "Mail" → Generate
> 4. Copy the 16-character code into `EMAIL_PASS`

### 3. Run the server
```bash
# Production
npm start

# Development (auto-restart on changes)
npm run dev
```

### 4. Open in browser
```
http://localhost:3000
```

---

## 📸 Where to Put YOUR Images

Replace Unsplash placeholders with your own images by editing `index.html`:

| Section | Current placeholder | Replace with |
|---|---|---|
| **Hero photo** | Unsplash portrait | `assets/images/your-photo.jpg` |
| **XrayAI project** | Medical/blue image | `assets/images/xrayai-screenshot.png` |
| **StoreAI project** | Retail image | `assets/images/storeai-screenshot.png` |
| **CropML project** | Agriculture image | `assets/images/cropml-screenshot.png` |
| **Manifesto 01** | Charts image | `assets/images/manifesto-fullstack.jpg` |
| **Manifesto 02** | AI image | `assets/images/manifesto-ai.jpg` |
| **Manifesto 03** | Server image | `assets/images/manifesto-backend.jpg` |
| **Manifesto 04** | Robot image | `assets/images/manifesto-future.jpg` |
| **Manifesto 05** | Team image | `assets/images/manifesto-impact.jpg` |

Each image in `index.html` has a `📸` comment showing exactly what to replace.

---

## ✉️ How the Contact Form Works

1. User fills form → JS sends `POST /api/contact`
2. Server validates + sanitises input
3. Sends **notification email** to you (with Reply-To set to sender)
4. Sends **auto-reply** to the sender confirming receipt
5. Rate limited to 5 submissions per IP per 15 minutes

---

## 🌐 Deploy to Production

### Option A — Railway (recommended, free tier)
```bash
# Push to GitHub first, then:
# railway.app → New Project → Deploy from GitHub
# Add env vars in Railway dashboard
```

### Option B — Render
```bash
# render.com → New Web Service → Connect GitHub repo
# Build: npm install
# Start: npm start
# Add env vars in Render dashboard
```

### Option C — VPS (DigitalOcean / EC2)
```bash
npm install
npm install -g pm2
pm2 start server/index.js --name portfolio
pm2 save && pm2 startup
```

---

## 🎨 Customise

| What | Where |
|---|---|
| Your name / bio | `index.html` — hero section |
| Your email in footer | `index.html` — contact section `ci-val` |
| Accent color (lime green) | `css/style.css` — `--accent` variable |
| Add more projects | Copy a `<article class="project-row">` block |
| Add more manifesto cards | Copy a `<div class="manifesto-card">` block |

---

## 🛠️ Tech Stack

**Frontend:** HTML5 · CSS3 · Vanilla JS · Bebas Neue + Syne + DM Mono  
**Backend:** Node.js · Express · Nodemailer · express-rate-limit  
**Animations:** CSS scroll-driven · IntersectionObserver · JS parallax  
**Email:** Gmail SMTP via App Password  
