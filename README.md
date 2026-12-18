# CKS Cricket Fever — Official Cricket Tournaments Hub

Official tournament hub for **Sri Chenna Kesava Swamy Association** — powered by **Firebase Hosting (Free Tier)**, **Keyless GitHub Actions Auto-Deploy (Workload Identity Federation)**, **Firebase Authentication (Google Provider)**, **Cloud Firestore (`ai-studio-ckscricket2027-a3a0e91f`)**, and **Cloud Storage**.

---

## Complete Launch Guide: Free Hosting + Keyless GitHub Auto-Deploy + `cks-cricket-tournaments.com`

Hosting, HTTPS SSL certificates, custom domain mapping, and automated GitHub redeployments are **$0/month** on Firebase Hosting's Spark free plan. You do **NOT** need to download any service account JSON keys—our GitHub workflows use Google's recommended **Workload Identity Federation (keyless OIDC)**.

---

### Stage 1: Go Live Today for $0 with Keyless GitHub Auto-Deploy

#### 1. Push This Project to GitHub
- In Google AI Studio, open the **GitHub** panel and push/sync this workspace to a GitHub repository (branch `main`). Note your `OWNER/REPO` name (for example, `maheshreddy/cks-cricket-tournaments`).

#### 2. Enable Keyless Workload Identity Federation in Google Cloud Shell (One-Time, Zero JSON Keys)
Open [Google Cloud Shell](https://shell.cloud.google.com/?project=indigo-influence-dbpf3), replace `YOUR_GITHUB_USERNAME/YOUR_REPO_NAME` with your actual GitHub repository, and run:

```bash
export PROJECT_ID="indigo-influence-dbpf3"
export PROJECT_NUMBER="261599248865"
export REPO="YOUR_GITHUB_USERNAME/YOUR_REPO_NAME"
export SA_NAME="github-firebase-hosting"
export SA_EMAIL="${SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"

# 1. Enable IAM Credentials API
gcloud services enable iamcredentials.googleapis.com --project="${PROJECT_ID}"

# 2. Create service account (skip if you already created it) & grant Firebase Hosting Admin
gcloud iam service-accounts create "${SA_NAME}" \
  --project="${PROJECT_ID}" \
  --display-name="GitHub Firebase Hosting Deployer" || true

gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/firebasehosting.admin"

# 3. Create Workload Identity Pool & GitHub OIDC Provider
gcloud iam workload-identity-pools create "github-pool" \
  --project="${PROJECT_ID}" \
  --location="global" \
  --display-name="GitHub Actions Pool" || true

gcloud iam workload-identity-pools providers create-oidc "github-provider" \
  --project="${PROJECT_ID}" \
  --location="global" \
  --workload-identity-pool="github-pool" \
  --display-name="GitHub OIDC Provider" \
  --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository" \
  --attribute-condition="assertion.repository == '${REPO}'" \
  --issuer-uri="https://token.actions.githubusercontent.com" || true

# 4. Allow ONLY your GitHub repo to impersonate the service account (no JSON key needed!)
gcloud iam service-accounts add-iam-policy-binding "${SA_EMAIL}" \
  --project="${PROJECT_ID}" \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/github-pool/attribute.repository/${REPO}"
```

#### 3. Add Two Non-Secret Identifiers in GitHub Repository Secrets
Open your GitHub repo → **Settings → Secrets and variables → Actions → New repository secret** and add these two entries (neither is a private key):

| Secret Name | Exact Value |
| :--- | :--- |
| `GCP_WIF_PROVIDER` | `projects/261599248865/locations/global/workloadIdentityPools/github-pool/providers/github-provider` |
| `GCP_SERVICE_ACCOUNT` | `github-firebase-hosting@indigo-influence-dbpf3.iam.gserviceaccount.com` |

#### 4. Trigger Your First Automatic Live Deploy
- Every push to **`main`** automatically runs `.github/workflows/firebase-hosting-merge.yml` (keyless auth → lint → build → verify assets → deploy live).
- You can also run it manually anytime from GitHub → **Actions → Deploy CKS Cricket Fever to Firebase Hosting (Live) → Run workflow**.
- Within ~60 seconds, your website is live worldwide at:
  **`https://indigo-influence-dbpf3.web.app`**

*(Alternative zero-GitHub deploy: run `npx firebase-tools login` and `npm run deploy:hosting` directly in Google Cloud Shell—no service account or keys needed at all.)*

---

### Stage 2: Buy & Connect `cks-cricket-tournaments.com`

> **Note on `.com` Cost:** Hosting + SSL are completely free, while registering a `.com` domain name itself requires purchasing it annually from a registrar (typically ~₹850–₹1,000/year at **Cloudflare Registrar**, **Porkbun**, **Namecheap**, or **GoDaddy**).

1. **Buy the domain**: Register **`cks-cricket-tournaments.com`** at your preferred registrar.
2. **Map the domain in Firebase Hosting**:
   - Open [Firebase Console → Hosting](https://console.firebase.google.com/project/indigo-influence-dbpf3/hosting/sites) → click **Add custom domain**.
   - Enter **`cks-cricket-tournaments.com`** and copy the **TXT** verification record and **A** records Firebase displays into your domain registrar's **DNS Management** page.
3. **Add the `www` redirect (recommended)**:
   - Click **Add custom domain** again, enter **`www.cks-cricket-tournaments.com`**, and select **Redirect `www.cks-cricket-tournaments.com` to `cks-cricket-tournaments.com`**.
4. **Wait for Automatic HTTPS SSL**:
   - Once DNS propagates (usually 15 minutes to a few hours), Firebase provisions a free SSL certificate automatically. Typing **`cks-cricket-tournaments.com`** in any browser opens your live site over HTTPS.

---

### Stage 3: Authorize Domains for Admin Google Sign-In & Storage

1. Open [Firebase Console → Authentication → Settings → Authorized domains](https://console.firebase.google.com/project/indigo-influence-dbpf3/authentication/settings).
2. Ensure all live domains are added:
   - `cks-cricket-tournaments.com`
   - `www.cks-cricket-tournaments.com`
   - `indigo-influence-dbpf3.web.app`
   - `cks-cricket-tournaments.ai.studio`
3. Verify Cloud Storage rules under [Firebase Console → Storage → Rules](https://console.firebase.google.com/project/indigo-influence-dbpf3/storage/rules) (or run `npm run deploy:rules`).
4. *(Optional, for cross-origin gallery uploads/canvas downloads)* Apply `cors.json` in Google Cloud Shell:
   ```bash
   gcloud storage buckets update gs://indigo-influence-dbpf3.firebasestorage.app --cors-file=cors.json
   ```

---

### Stage 4: Redeploying Future Updates & Instant Rollbacks

Once `cks-cricket-tournaments.com` is connected, **you never need to touch DNS again**:

- **To publish changes**: Edit in AI Studio (or locally) and push/sync to GitHub `main`. GitHub Actions automatically builds and updates `https://cks-cricket-tournaments.com` in under a minute.
- **To undo a bad release**: Open [Firebase Console → Hosting → Release History](https://console.firebase.google.com/project/indigo-influence-dbpf3/hosting/sites) and click **Rollback** on any previous release.

---

### Stage 5: Make `cks-cricket-tournaments.com` Appear in Google Search

1. Open [Google Search Console](https://search.google.com/search-console) and add **`cks-cricket-tournaments.com`**.
2. Submit **`https://cks-cricket-tournaments.com/sitemap.xml`** under **Sitemaps**.
3. Use **URL Inspection** on `https://cks-cricket-tournaments.com/` and click **Request Indexing**.

---

## Local Scripts Reference

- `npm run dev` — Start local preview server on port 3000
- `npm run build` — Build production static site into `dist/` and verify all image references
- `npm run lint` — Validate scripts and Firestore security rules
- `npm run deploy:hosting` — Manual one-command build & deploy to Firebase Hosting
- `npm run deploy:rules` — Deploy Firestore (`ai-studio-ckscricket2027-a3a0e91f`) and Storage rules