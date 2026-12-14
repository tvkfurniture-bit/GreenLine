# Garia Green Hub (GGH Platform) — Free Zero-OAuth Deployment & Setup Guide

**Target Running Cost:** ₹0/month (Google Sheets + Google Apps Script + Google Drive + Built-in Gmail OTP + GitHub Pages)  
**Zero Google Cloud Console / Zero OAuth Client ID required.**

---

## Step 1: Create the Authoritative Google Sheet & Apps Script Project

1. Sign in with your Founder Google account and create a new blank Google Sheet named **`GGH_MASTER_DB`**.
2. Copy the **Spreadsheet ID** from its URL (`https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`).
3. Inside the Sheet, open **Extensions → Apps Script**.
4. Create script files matching your `backend/` and `tests/` folders:
   - `Code` (`backend/Code.gs` — replace default contents)
   - `Config` (`backend/Config.gs`)
   - `SeedData` (`backend/SeedData.gs`)
   - `DataStore` (`backend/DataStore.gs`)
   - `Auth` (`backend/Auth.gs`)
   - `DriveService` (`backend/DriveService.gs`)
   - `OrderService` (`backend/OrderService.gs`)
   - `CRMService` (`backend/CRMService.gs`)
   - `NurseryService` (`backend/NurseryService.gs`)
   - `AutomationTriggers` (`backend/AutomationTriggers.gs`)
   - `BackendTests` (`tests/BackendTests.gs`)
5. Press `Ctrl+S` to save every file.

---

## Step 2: Configure Script Properties (Zero Secrets in Frontend or GitHub)

In the Apps Script editor, open **Project Settings (gear icon) → Script Properties → Add script property**:

| Property Name | Value |
| :--- | :--- |
| `SPREADSHEET_ID` | Your `GGH_MASTER_DB` Google Sheet ID from Step 1 |
| `ADMIN_EMAIL` | Your exact Founder Gmail address (receives 6-digit login codes & daily briefs) |
| `INNER_CIRCLE_TOKEN` | A private passphrase/token you choose for Inner Circle rare drops |
| `GEMINI_API_KEY` | *(Optional — leave blank to keep Phase 1 strictly zero-AI)* |

---

## Step 3: Initialize Database, Run Automated Tests & Install Triggers

1. In Apps Script, open `AutomationTriggers.gs`, select **`initializeGGHWorkbook`** in the top toolbar, and click **Run**.
   - Grant Google Sheets, Drive, and Gmail permissions when prompted.
   - Verify in `GGH_MASTER_DB` that all **21 tabs** were created and `Products` (100 plants), `Bundles` (4 kits), `BundleItems` (11), `MessageTemplates` (13), and `Settings` are populated.
2. Open `tests/BackendTests.gs`, select **`runAllGGHBackendTests`**, and click **Run**.
   - Check **Execution log** and confirm all 5 test suites report `PASS` (`failed: 0`).
3. Open `AutomationTriggers.gs`, select **`installGGHTriggers`**, and click **Run**.
   - Confirm under **Triggers (clock icon)** that 4 triggers are active:
     - `triggerReleaseExpiredRareHolds` (every 5 minutes)
     - `triggerDailySubscriptionBilling` (daily ~7 AM IST)
     - `triggerDailyFounderDigest` (daily ~8 AM IST)
     - `triggerWeeklyBackup` (weekly Sunday ~2 AM IST)

---

## Step 4: Deploy Apps Script as Web App

1. In Apps Script, click **Deploy → New deployment**.
2. Select type: **Web app**.
3. Description: `GGH Platform v1.0`
4. **Execute as:** `Me` (your Founder account)
5. **Who has access:** `Anyone`
6. Click **Deploy** and copy the **`Web app URL`** ending in `/exec`.
7. Quick verification: open `<WEB_APP_URL>?action=health` in a browser tab and confirm `"status": "ONLINE"`.

---

## Step 5: Configure & Deploy Frontend via GitHub Pages (₹0/month)

1. Open `frontend/js/config.js` and paste your Apps Script `/exec` URL into `API_BASE_URL`. *(No other variables or keys are needed in `config.js` or GitHub.)*
2. Push your repository (containing `frontend/` and `.github/workflows/deploy-pages.yml`) to `main` on GitHub.
3. In your GitHub repo, open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
4. Check the **Actions** tab until `Validate & Deploy GGH Frontend to GitHub Pages` turns green, then open your live `https://<username>.github.io/<repo>/` URL.

---

## Step 6: First-Day Founder Operational Checklist (Before Sharing Publicly)

1. Open `#admin` on your live site, enter your Founder Gmail (`ADMIN_EMAIL`), click **Send 6-Digit Login Code**, and enter the code from your Gmail inbox.
2. Go to **Settings & Audit**:
   - Enter your real **Business UPI ID** (`upi_id`) and **Business WhatsApp number** (`business_whatsapp`).
   - Settle your preferred values for Open Issues #1–#5 (`delivery_fee`, `free_delivery_threshold`, `cutoff_time`, `guarantee_window_text`, and NASA Kit price under **Nurseries & Catalogue → Bundles**).
   - Add your 2–3 dedicated **Toto Drivers** and copy their daily manifest links (`#driver?token=...`).
3. Go to **Nurseries & Catalogue**:
   - Add your real EM Bypass / Patuli partner nurseries (with phone numbers & deal terms).
   - Verify `pet_safe` flags (`Yes` / `No` / `Unverified`) before launch.
   - Upload wide & close-up photos for your top-selling starter plants using your phone.
4. Run 3 end-to-end test orders (Order → UPI Verify → Sourcing Cost → Toto Delivery → Day 1/7 Follow-Up → QR Scan) to confirm live profit math.

---

## Step 7: Backup & Disaster Recovery

- **Automated Backups:** Every Sunday at 2:00 AM IST, `triggerWeeklyBackup` saves a complete copy (`GGH_MASTER_BACKUP_YYYY-MM-DD`) in Google Drive `/GGH_Backups/` and prunes backups older than 90 days.
- **Manual Snapshot:** Anytime before major catalogue updates, click **Backup Now** inside **Admin → Settings & Audit**.
- **Restore Procedure:** Open the backup file in `/GGH_Backups/`, copy its Spreadsheet ID into `Script Properties → SPREADSHEET_ID` (or restore individual sheet tabs into `GGH_MASTER_DB`).
