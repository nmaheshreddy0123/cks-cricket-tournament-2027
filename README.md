# CKS Cricket Fever — Official Cricket Tournaments Hub

Official tournament hub for **Sri Chenna Kesava Swamy Association** — powered by **Firebase Hosting (Free Tier)**, **GitHub Actions Auto-Deploy**, **Firebase Authentication (Google Provider)**, **Cloud Firestore (`ai-studio-ckscricket2027-a3a0e91f`)**, and **Cloud Storage**.

---

## Complete Launch Guide: Free Hosting + GitHub Auto-Deploy + `cks-cricket-tournaments.com`

Hosting, HTTPS SSL certificates, custom domain mapping, and automated GitHub redeployments are **$0/month** on Firebase Hosting's Spark free plan. You can go live today for free on `https://indigo-influence-dbpf3.web.app`, and connect `cks-cricket-tournaments.com` as soon as you buy the domain.

---

### Stage 1: Go Live Today for $0 with GitHub Auto-Deploy

#### 1. Push This Project to GitHub
- In Google AI Studio, open the **GitHub** panel and push/sync this workspace to a new GitHub repository (with default branch `main`).

#### 2. Create a Firebase Deploy Service Account Key (One-Time Setup)
1. Open [Google Cloud Console → IAM & Admin → Service Accounts](https://console.cloud.google.com/iam-admin/serviceaccounts?project=indigo-influence-dbpf3).
2. Click **Create Service Account**:
   - **Name**: `github-firebase-hosting`
   - **Role**: **Firebase Hosting Admin**
3. Click the new service account → **Keys** tab → **Add Key → Create new key → JSON** (downloads a `.json` file).
4. Open the downloaded `.json` file and copy its full contents.

*(Alternative via CLI: run `npx firebase-tools init hosting:github` locally and it creates the secret automatically.)*

#### 3. Save the Secret in GitHub
1. Open your GitHub repository → **Settings → Secrets and variables → Actions → New repository secret**.
2. Set:
   - **Name**: `FIREBASE_SERVICE_ACCOUNT_INDIGO_INFLUENCE_DBPF3`
   - **Secret**: Paste the full JSON key contents.
3. Click **Add secret**.

#### 4. Trigger Your First Automatic Live Deploy
- Every push to **`main`** automatically runs `.github/workflows/firebase-hosting-merge.yml` (lint → build → asset check → deploy to Firebase Hosting).
- You can also run it anytime manually from GitHub → **Actions → Deploy CKS Cricket Fever to Firebase Hosting (Live) → Run workflow**.
- Within ~60 seconds, your website is live worldwide at:
  **`https://indigo-influence-dbpf3.web.app`**

*(Opening a Pull Request against `main` automatically deploys a temporary 7-day preview URL so you can test changes on mobile and desktop before going live.)*

---

### Stage 2: Buy & Connect `cks-cricket-tournaments.com`

> **Note on `.com` Cost:** Hosting + SSL are completely free, while registering a `.com` domain name itself requires purchasing it annually from a registrar (typically ~$10–$12/year at **Cloudflare Registrar**, **Porkbun**, **Namecheap**, or **GoDaddy**).

1. **Buy the domain**: Register **`cks-cricket-tournaments.com`** at your preferred registrar.
2. **Map the domain in Firebase Hosting**:
   - Open [Firebase Console → Hosting](https://console.firebase.google.com/project/indigo-influence-dbpf3/hosting/sites) → click **Add custom domain**.
   - Enter **`cks-cricket-tournaments.com`** and click **Continue**.
   - Copy the **TXT** verification record and **A** records Firebase displays into your domain registrar's **DNS Management** page.
3. **Add the `www` redirect (recommended)**:
   - Click **Add custom domain** again, enter **`www.cks-cricket-tournaments.com`**, and select **Redirect `www.cks-cricket-tournaments.com` to `cks-cricket-tournaments.com`**.
4. **Wait for Automatic HTTPS SSL**:
   - Once DNS propagates (usually 15 minutes to a few hours), Firebase provisions a free SSL certificate automatically. Typing **`cks-cricket-tournaments.com`** in Chrome, Safari, Edge, or Firefox will open your live website over HTTPS.

---

### Stage 3: Authorize Domains for Admin Google Sign-In & Storage

Firestore public reads work automatically from any domain, while **Admin Google Sign-In (`signInWithPopup`)** requires every live domain to be allowlisted:

1. Open [Firebase Console → Authentication → Settings → Authorized domains](https://console.firebase.google.com/project/indigo-influence-dbpf3/authentication/settings).
2. Click **Add domain** and ensure all of these are listed:
   - `cks-cricket-tournaments.com`
   - `www.cks-cricket-tournaments.com`
   - `indigo-influence-dbpf3.web.app`
   - `cks-cricket-tournaments.ai.studio`
3. Verify Cloud Storage rules are published under [Firebase Console → Storage → Rules](https://console.firebase.google.com/project/indigo-influence-dbpf3/storage/rules) (or run `npm run deploy:rules`).
4. *(Optional, for cross-origin gallery uploads/canvas downloads)* Apply `cors.json` in Google Cloud Shell:
   ```bash
   gcloud storage buckets update gs://indigo-influence-dbpf3.firebasestorage.app --cors-file=cors.json
   ```

---

### Stage 4: Redeploying Future Updates & Instant Rollbacks

Once `cks-cricket-tournaments.com` is connected, **you never need to touch DNS again**:

- **To publish changes**: Make edits in AI Studio (or locally) and push/sync to GitHub `main`. GitHub Actions automatically builds and updates `https://cks-cricket-tournaments.com` in under a minute.
- **To undo a bad release**: Open [Firebase Console → Hosting → Release History](https://console.firebase.google.com/project/indigo-influence-dbpf3/hosting/sites), hover over any previous release, and click **Rollback** to restore it immediately.

---

### Stage 5: Make `cks-cricket-tournaments.com` Appear in Google Search

1. Open [Google Search Console](https://search.google.com/search-console) and add **`cks-cricket-tournaments.com`**.
2. Go to **Sitemaps** and submit **`https://cks-cricket-tournaments.com/sitemap.xml`**.
3. Use **URL Inspection** on `https://cks-cricket-tournaments.com/` and click **Request Indexing**.

---

## Local Scripts Reference

- `npm run dev` — Start local preview server on port 3000
- `npm run build` — Build production static site into `dist/` and verify all image references
- `npm run lint` — Validate scripts and Firestore security rules
- `npm run deploy:hosting` — Manual one-command build & deploy to Firebase Hosting
- `npm run deploy:rules` — Deploy Firestore (`ai-studio-ckscricket2027-a3a0e91f`) and Storage rules