# Social Synce — Social Media Intelligence & Fleet Dashboard

A clean, structured enterprise social media intelligence dashboard built with **React 19**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

## 🚀 Key Features

### 1. Mandatory Box 1 & Box 2 Health System
- **Box 1 (Lifetime Health)**: Evaluates account against minimum lifetime views and subscriber benchmarks.
- **Box 2 (Today's Activity)**: Evaluates account against daily view targets and publishing targets.
- **Strict Logic Rule**: If Box 1 is **RED**, Box 2 is **MANDATORILY LOCKED TO RED**. Box 2 can only turn **GREEN** if Box 1 is **GREEN** and today's targets are met. If unconfigured or missing data, displays neutral **GREY** status. Every status shows a clear reason.

### 2. Complete Account Directory & Dynamic Platforms
- Initial fleet populated from `social_media_accounts_simple_template.xlsx`:
  - **8 YouTube Channels** (IDs preserved exactly):
    1. *Digital Intertia* (`UCJs4-8CiBOQkHSxGZ0NxQSQ`)
    2. *Podcast Tamil* (`UCMD8-A2NoaDVVGZ7JFzNcEw`)
    3. *Tamil podcast clips* (`UC8atsdl0aLOlNag191lsLNg`)
    4. *Evolve unto the* (`UCSYIHqylbY2rgy-nZhtEgEA`)
    5. *The upside down* (`UC_lop0TAwbgFNhwnBflvT8A`)
    6. *Unfiltered podcast* (`UC9ZWe6ovI5Hz63umkZBFa_w`)
    7. *Best podcast tamil* (`UCepswvUFYkYed3hL84scL5Q`)
    8. *Tamil spotlight* (`UCqsgvFbumZmi57kslMTX5_A`)
  - **2 Instagram Professional Accounts**:
    1. *Podcuts30* (Profile ID: `54262176288`)
    2. *Tamil spotlight* (Profile ID: `11018272935`)
- Supports dynamic creation of platforms (TikTok, LinkedIn, Facebook, X), categories, and subdivisions without code modifications.

### 3. Click-Through Behavior
- Clicking the external link on YouTube channel cards opens the public YouTube channel in a new tab (or fallback to `https://www.youtube.com/channel/CHANNEL_ID`).
- Clicking Instagram cards opens the verified Instagram profile in a new tab. Never routes to Instagram Reels.
- Clicking an account card opens the comprehensive **Internal Account Detail View** with interactive charts, history logs, and target benchmarks.

### 4. Admin Panel & Excel Import
- Role-based permissions (**Super Admin**, **Admin**, **Viewer**).
- Full CRUD for accounts, dynamic categories, subdivisions, tasks, and target thresholds.
- Built-in Excel/CSV parser (`xlsx`) that skips template rows and imports accounts with validation.

---

## 🛠️ Local Development

```bash
npm install
npm run dev
```

---

## 🌐 Render Deployment Guide

### Deploying as a Render Static Site:

1. **Create Static Site on Render:**
   - Go to the [Render Dashboard](https://dashboard.render.com).
   - Click **New +** -> **Static Site**.
   - Connect your GitHub repository.
2. **Build & Publish Configuration:**
   - **Build Command:** `npm install && npm run build` (or `npm run build`)
   - **Publish Directory:** `dist`
   - *(If your repository root contains a subfolder, set Root Directory to `SocialMediaDashboard-main`)*
3. **SPA Rewrite Rule (Crucial for client-side routing):**
   - Go to **Redirects/Rewrites** in your Render service settings.
   - Add a rule:
     - **Type:** `Rewrite`
     - **Source:** `/*`
     - **Destination:** `/index.html`
4. **Environment Variables:**
   - Add the following variables under **Environment**:
     - `VITE_SUPABASE_URL`: Your Supabase Project URL (`https://<project-ref>.supabase.co`)
     - `VITE_SUPABASE_ANON_KEY`: Your Supabase public anon key (`sb_publishable_...` or JWT)
5. **Deploy:**
   - Click **Create Static Site** / **Manual Deploy** -> **Clear build cache & deploy**.
