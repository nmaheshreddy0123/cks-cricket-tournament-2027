# CKS Cricket Fever — Official Cricket Tournaments Hub

Official tournament hub for **Sri Chenna Kesava Swamy Association** — configured for **`https://cks-cricket-tournaments.ai.studio`** and **`https://cks-cricket-tournaments.com`** with Firebase Hosting, Firebase Authentication, Cloud Firestore (`ai-studio-ckscricket2027-a3a0e91f`), Cloud Storage, and full technical SEO.

---

## Step-by-Step Guide: Deploy on `cks-cricket-tournaments.ai.studio` & `cks-cricket-tournaments.com`

Everything in the codebase (`firebase.json`, `.firebaserc`, `firestore.rules`, `storage.rules`, `cors.json`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, structured JSON-LD data, and `npm run build`) is already configured for your Firebase project **`indigo-influence-dbpf3`**.

---

### Step 1: Authorize Both Domains in Firebase Authentication (Critical!)

Firestore DB reads and Cloud Storage reads work from **any** domain automatically once rules are published. However, Admin Google Sign-In (`signInWithPopup`) requires every live domain to be authorized:

1. Open [Firebase Console → Authentication → Settings → Authorized domains](https://console.firebase.google.com/project/indigo-influence-dbpf3/authentication/settings).
2. Click **Add domain** and add all three:
   - `cks-cricket-tournaments.ai.studio`
   - `cks-cricket-tournaments.com`
   - `www.cks-cricket-tournaments.com`

---

### Step 2: Publish Cloud Storage Rules & Optional CORS Config

Firestore rules are deployed automatically to database **`ai-studio-ckscricket2027-a3a0e91f`**. To ensure Cloud Storage reads/uploads work without fail on both domains:

1. Open [Firebase Console → Storage → Rules](https://console.firebase.google.com/project/indigo-influence-dbpf3/storage/rules), paste the contents of `storage.rules`, and click **Publish** (or run `npm run deploy:rules` via Firebase CLI).
2. *(Optional, for cross-origin media uploads/canvas access)* Apply `cors.json` to your bucket from Google Cloud Shell:
   ```bash
   gcloud storage buckets update gs://indigo-influence-dbpf3.firebasestorage.app --cors-file=cors.json
   ```

---

### Step 3: Deploy to Firebase Hosting & Connect `cks-cricket-tournaments.com`

```bash
npm install
npx firebase-tools login
npm run deploy:hosting
```

1. Open [Firebase Console → Hosting](https://console.firebase.google.com/project/indigo-influence-dbpf3/hosting/sites) → **Add custom domain**.
2. Enter **`cks-cricket-tournaments.com`** and add the DNS TXT and A records Firebase provides at your domain registrar.
3. *(Optional)* Add **`www.cks-cricket-tournaments.com`** and redirect it to `cks-cricket-tournaments.com`.

---

### Step 4: Verify & Index in Google Search Console

1. Open [Google Search Console](https://search.google.com/search-console) and add **`cks-cricket-tournaments.com`**.
2. Submit **`sitemap.xml`** under **Sitemaps**.
3. Use **URL Inspection** on `https://cks-cricket-tournaments.com/` and click **Request Indexing**.

---

## Local Development & Build Scripts

- `npm run dev` — Start local Express preview server on port 3000
- `npm run build` — Build production static bundle into `dist/`
- `npm run deploy:hosting` — Build `dist/` and deploy to Firebase Hosting (`indigo-influence-dbpf3`)
- `npm run deploy:rules` — Deploy both Firestore rules (`ai-studio-ckscricket2027-a3a0e91f`) and Storage rules
- `npm run lint` — Validate server/build syntax and Firestore security rules