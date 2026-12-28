# BentoDay — Everyday Doodle Planner 🍙🍜🧋

**BentoDay** is a cute, happy, playful **everyday** personal planner in hand-drawn **doodle style** where checking off tasks, habits, and little wins fills your daily **Bento Plate** with smiling food doodles instead of plain checkboxes!

It starts as a **completely clean slate** with zero pre-filled sample data — anyone can open it, type their own name, pick a theme, and make it theirs.

---

## ✨ What You Can Do With BentoDay

- **Today's Kitchen (Overview):** Animated **Morning / Day / Tea / Night** doodle sky banner, daily **Bento Plate** that fills with food as you get things done, interactive **Sip Meter** water glass, **Little Wins** quick-tap buttons, and **Kitchen Level XP**.
- **Calendar & Tasks:** Switch between Day, Week, and Month views and reward tasks with 18 cute food doodles.
- **Daily Menu (Habits):** Track daily habits with streaks, weekly dots, and a 21-week consistency waffle map.
- **Goals & Fun Bingo:** Progress bars with quick `+` / `-` buttons plus a customizable Bingo board you build yourself.
- **Journal & Weekly Letter:** Mood selector, 3 sweet gratitudes, notes, and an automatic end-of-week encouraging letter built from what you actually accomplished.
- **Health & Body OS:** Water, sleep chart, energy slider, meal journal, workout log, and an animated breathing dumpling timer.
- **Reading Café (Bookshelf):** Visual wooden bookshelf with vertical book spines, page counter, and notes.
- **Budget & Savings Cookie Jars:** Track income/expenses with a category chart and fill animated cookie jars with your chosen currency (`₹`, `$`, `€`, `£`, `¥`).
- **Treat Tray (Self-Care):** Gentle rituals + a *"Pick one for me!"* randomizer button.
- **Photos & Vision Board:** Washi-taped vision cards and polaroid photo memories.
- **Home Chores & Trips:** Room-by-room chores plus trip countdowns and packing lists.
- **Yearbook & Year in Pixels:** Dynamic yearly mood grid, food stats, completed bingo badges, and favorite photos.
- **Add / Drop Any Module:** Hide built-in tabs you don't need, or create your own **custom everyday trackers** (checklist or counter) right inside Settings.
- **Multi-User Support:** Different people can each have their own completely separate planner (name, tasks, habits, theme & data) on the same device via **Settings → Users & Separate Planners** — or across devices with optional cloud accounts!
- **8+ Cute Themes & Custom Color Picker:** *Matcha Picnic*, *Strawberry Café*, *Honey Toast*, *Blueberry Milk*, *Taro Boba*, *Mint Choco*, *Peach Mochi*, *Midnight Ramen* (dark mode), **plus a full Custom Color Picker** to design your own palette.
- **Yearbook for Any Year:** Pick or type any year to view mood pixels, completed tasks, habits, bingo badges, and photos.
- **Mobile-Ready + Widget View:** Works great on phones (installable PWA) with a compact **Widget Mode** (`?widget=1`).

---

## 📱 One-Click Download for Mobile (No Play Store / App Store!)

Open the live link on your phone and tap the **`Install`** button inside the app:

- **Live App:** **https://m2a31h8i.github.io/bentoday/**
- **Quick Widget View:** **https://m2a31h8i.github.io/bentoday/?widget=1**

1. **Android (Chrome / Edge):** Tap the **Install** button at the top of BentoDay → tap **Install** (1 click!).
2. **iPhone / iPad (Safari):** Tap the **Install** button for the quick guide → **Share** → **Add to Home Screen**.

Works **offline** once installed, with its own cute onigiri app icon!

---

## 📥 How to Download the Code (Optional — for Computers)

### Step 1: Install Node.js (one time only)
Download and install the **LTS** version of Node.js from [https://nodejs.org](https://nodejs.org).

### Step 2: Download BentoDay
Pick **either** option:

- **Option A — Download ZIP (no Git needed)**
  1. Click the green **`<> Code`** button at the top of this GitHub page.
  2. Click **`Download ZIP`**.
  3. Right-click the downloaded file and **Extract / Unzip** it to any folder on your computer.

- **Option B — Using Git**
  ```bash
  git clone https://github.com/m2a31h8i/bentoday.git
  cd bentoday
  ```

### Step 3: Start the App
Open a terminal inside the extracted `bentoday` folder (on Windows: open the folder, click the address bar, type `cmd`, and press **Enter**), then run:

```bash
npm install
npm run dev
```

*(Windows PowerShell tip: if `npm` says scripts are disabled, run `npm.cmd install` and `npm.cmd run dev` instead.)*

Now open the link shown in your terminal — usually **`http://localhost:5173`** — in your browser! 🎉

---

## 📱 Use It on Your Phone & Widget View

- **Open on the same Wi-Fi:** Your terminal prints a `Network:` URL (like `http://192.168.x.x:5173`). Open that URL on your phone browser.
- **Install like an app (PWA):**
  - **Android (Chrome):** Tap **⋮** → **Add to Home screen** / **Install app**.
  - **iPhone (Safari):** Tap **Share** → **Add to Home Screen**.
- **Compact Widget Mode:** Add **`/?widget=1`** to the end of the URL (or click **Widget View** in the app) for a mini daily card with your Bento Plate, water `+1` tapper, top tasks, and Little Wins.

> Tip: Pure websites can't place native OS widgets directly on every phone wallpaper without a wrapper app. Pinning `?widget=1` works right away, or you can wrap the built app with **Capacitor** (Android/iOS) later for a native home-screen widget.

---

## ☁️ Saving & Syncing Across Devices

- **By default (no account needed):** Everything saves automatically on your device. You can also download a backup anytime in **Settings → Export JSON** and restore it on another device via **Import JSON**.
- **Optional Cloud Sync (Supabase):**
  1. Create a free project at [https://supabase.com](https://supabase.com).
  2. Open **BentoDay → Settings → Cloud Sync**, click *"Show 1-time Supabase SQL setup table"*, copy the SQL, and run it in your Supabase SQL Editor.
  3. Paste your **Project URL** and **Anon Public Key** into BentoDay Settings, create an account with your email, and use **Push to Cloud** / **Pull Latest** on any device!

---

## 🛠️ Tech Stack

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4**
- **Framer Motion** (bouncy food doodle animations)
- **Recharts** (sleep, workout, and spending charts)
- **Lucide Icons** + **18 custom hand-drawn SVG food doodles**
- **Supabase JS** (optional cloud sync)

---

## 📦 Build for Hosting (Netlify / Vercel / GitHub Pages)

```bash
npm run build
```

This creates a ready-to-host `dist/` folder you can drop into Netlify, Vercel, or any static host.

---

Made to keep everyday planning cute, light, and guilt-free. Enjoy filling your plate! 🍙
