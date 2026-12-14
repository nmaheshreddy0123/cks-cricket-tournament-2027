# CKS Cricket Tournament 2027 (CKS Cricket Fever)

Official tournament hub for **Sri Chenna Kesava Swamy Association** — built for **https://cks-cricket-tournament.com/** with Firebase Hosting, Firebase Authentication, Cloud Firestore, Cloud Storage, and full technical SEO.

---

## Step-by-Step Guide: Host on `https://cks-cricket-tournament.com/` & Rank #1 on Google

Everything in the codebase (`firebase.json`, `.firebaserc`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, structured JSON-LD data, and `npm run build`) is already configured for your existing Firebase project **`indigo-influence-dbpf3`**. Follow these 6 steps to go live on your own `.com` domain:

---

### Step 1: Buy Your Custom Domain (`cks-cricket-tournament.com`)

Choose any reputable domain registrar with free WHOIS privacy and clean DNS controls:

1. **Cloudflare Registrar** (Recommended — wholesale at-cost pricing, ~$10–$11/year, zero renewal markup, fast DNS)
2. **Porkbun** or **Namecheap** (Beginner-friendly, free WHOIS privacy, ~$10–$14/year)
3. **GoDaddy / Squarespace Domains** (Widely used; decline unnecessary paid add-ons like "SSL" or "SEO Booster" because Firebase Hosting gives you free SSL automatically)

> **Tip:** Search for `cks-cricket-tournament.com` (or shorter brand alternatives like `ckscricket.com` / `ckstournament.com` if available). You only need the domain registration itself—no hosting plan or SSL add-on is required.

---

### Step 2: Deploy Your App to Firebase Hosting (Free Global CDN & SSL)

Download/export your project locally (or push to GitHub and clone it on your computer), then run:

```bash
npm install
npx firebase-tools login
npm run deploy:hosting
```

`npm run deploy:hosting` automatically runs `npm run build` (which packages `dist/` with verified images, `robots.txt`, `sitemap.xml`, `site.webmanifest`, and `firebase-applet-config.json`) and deploys directly to **`indigo-influence-dbpf3`**.

Verify your temporary Firebase Hosting URL first (e.g. `https://indigo-influence-dbpf3.web.app`).

---

### Step 3: Connect `cks-cricket-tournament.com` in Firebase Console

1. Open [Firebase Console](https://console.firebase.google.com/project/indigo-influence-dbpf3/hosting/sites) → **Hosting** → **Add custom domain**.
2. Enter **`cks-cricket-tournament.com`** and click **Continue**.
3. Firebase will show you a **TXT verification record** (and/or **A / AAAA records**).
4. Log into your domain registrar's **DNS settings** and add the exact records Firebase gives you:
   - **TXT record** for `@` (root domain) to verify ownership.
   - **A records** (IP addresses provided by Firebase) for `@`.
   - *(Optional)* Add **`www.cks-cricket-tournament.com`** in Firebase Hosting and choose **"Redirect to `cks-cricket-tournament.com`"** so both `www` and apex resolve cleanly to one canonical URL.
5. Wait 15 minutes to a few hours for DNS propagation. Firebase will automatically provision a **free HTTPS SSL certificate** (green padlock).

> **Important if using Cloudflare DNS:** Set the DNS proxy cloud icon to **DNS Only (grey cloud)** while Firebase verifies ownership and issues the SSL certificate.

---

### Step 4: Allowlist Your New Domain in Firebase Authentication (Critical!)

Because captains and admins sign in using Google Sign-In (`signInWithPopup`), you **must** authorize the custom domain or sign-in will fail with `auth/unauthorized-domain`:

1. Open [Firebase Console → Authentication → Settings → Authorized domains](https://console.firebase.google.com/project/indigo-influence-dbpf3/authentication/settings).
2. Click **Add domain** and add:
   - `cks-cricket-tournament.com`
   - `www.cks-cricket-tournament.com`
3. Test signing in on `https://cks-cricket-tournament.com/` and verify Firestore team data and Storage uploads load normally.

---

### Step 5: Verify & Index in Google Search Console

To appear on Google quickly when someone types **`cks crick`** or **`cks tournament`**:

1. Open [Google Search Console](https://search.google.com/search-console) and click **Add property**.
2. Choose **Domain** (`cks-cricket-tournament.com`) and verify via the DNS TXT record in your registrar (or choose URL Prefix and paste the HTML `<meta name="google-site-verification" ... />` tag into `index.html`, then re-run `npm run deploy:hosting`).
3. In the left sidebar, go to **Sitemaps**, enter:
   ```text
   sitemap.xml
   ```
   and click **Submit**.
4. Go to **URL Inspection** at the top, paste `https://cks-cricket-tournament.com/`, and click **Request Indexing**.
5. Validate your rich schema using [Google Rich Results Test](https://search.google.com/test/rich-results).

---

### Step 6: Off-Page & Local SEO Checklist to Rank #1 for "CKS Crick" & "CKS Tournament"

On-page SEO is already built into the app (`<title>`, visible `<h1>`, `WebSite` / `SportsOrganization` / `SportsEvent` / `FAQPage` JSON-LD, `sitemap.xml`, `robots.txt`). Combine it with these high-impact real-world signals:

1. **Link Your Website to CKS Cricket Ground on Google Maps (Biggest Local Boost)**:
   - Open your verified **CKS Cricket Ground** pin on Google Maps / Google Business Profile and set its **Website** field to `https://cks-cricket-tournament.com/`.
   - Ask organizers and players to post match photos and reviews mentioning *"CKS Cricket Tournament"* at CKS Cricket Ground.
2. **Replace Old Links Everywhere**:
   - Update WhatsApp group descriptions, CricHeroes tournament descriptions, YouTube match live streams, Instagram bios, and Facebook posts to link to **`https://cks-cricket-tournament.com/`** instead of `*.ai.studio` or `*.web.app`.
3. **Keep Fresh Updates During Tournament Season**:
   - Updating fixtures, scores, photos, and champions keeps Google re-crawling your homepage frequently.
4. **Monitor Search Queries**:
   - After 1–2 weeks, check Google Search Console → **Performance** to see exact impressions and clicks for *"cks crick"*, *"cks cricket"*, and *"cks tournament"*.

---

## Local Development & Build Scripts

- `npm run dev` — Start local Express preview server on port 3000
- `npm run build` — Build production static bundle into `dist/` (verifies all image references and copies SEO files)
- `npm run deploy:hosting` — Build `dist/` and deploy to Firebase Hosting (`indigo-influence-dbpf3`)
- `npm run lint` — Validate server/build syntax and Firestore security rules

---

## Uploading Photos, Short Videos & YouTube Links (Admin Media Studio)

1. Sign in via **Menu → Admin Login** with a verified Super Admin or Co-Admin Google account.
2. Scroll to **Tournament Gallery & Ground Location** and tap **+ Upload Media**.
3. Choose **Photo** (JPEG/PNG/WebP up to 10 MB), **Short Video** (MP4/WebM/MOV up to 25 MB), or **YouTube Link** (any watch, `youtu.be`, or Shorts URL), add a title/category, and click **Publish to Gallery**.
4. **One-time Firebase Storage rules setup for direct video & original-quality photo uploads**: Ensure Cloud Storage is enabled in [Firebase Console → Storage](https://console.firebase.google.com/project/indigo-influence-dbpf3/storage) and deploy `storage.rules` via:
   ```bash
   npx firebase-tools deploy --only storage
   ```
   *(Or copy `storage.rules` into Firebase Console → Storage → Rules → Publish. Even before Storage rules are deployed, YouTube video links and auto-optimized gallery photos publish immediately.)*