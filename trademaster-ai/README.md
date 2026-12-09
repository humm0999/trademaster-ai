# TRADEMASTER AI — Indian Stock Market Analysis & Paper Trading Assistant

**TRADEMASTER AI** is a TradingView-inspired Indian stock market analysis, pre-market scanner, options chain, rule-based intraday signal engine, risk manager, and paper trading platform built for beginners with **English & Marathi (मराठी)** support, Light/Dark & any-color background theming, and an interactive 7-step Marathi Beginner Guide.

> **Important Data Integrity Notice**:
> - When no authorized broker/market data API key is configured, the platform runs strictly in **DEMO MODE** and clearly labels all prices, pre-market gaps, and option chains as simulated demo figures. It never claims demo prices are live.
> - When `MARKET_DATA_PROVIDER=UPSTOX` and a valid `UPSTOX_ACCESS_TOKEN` are configured server-side, it connects to official **Upstox API v2** endpoints (`REAL_TIME` during NSE hours `09:00–15:30 IST`, `DELAYED` / last traded close outside exchange hours).
> - **Rule Score** values are deterministic technical checklist scores (EMA, RSI, MACD, VWAP, ADX, Supertrend, Volume, ORB), not statistical ML probabilities.
> - **Real Order Execution is Disabled by Default**. Paper trading runs first; live orders require official OAuth 2.0 plus explicit multi-step confirmation and server-side opt-in.

---

## Project Tree

```text
├── .env.example
├── .github/workflows/ci.yml
├── netlify.toml
├── public/_redirects
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   ├── page.tsx
│   └── api/
│       ├── health/route.ts
│       ├── market/overview/route.ts
│       ├── market/intraday/route.ts
│       ├── market/options/route.ts
│       ├── brokers/status/route.ts
│       └── alerts/dispatch/route.ts
├── components/
│   ├── AlertsWatchlistView.tsx
│   ├── BrokersSettingsAcademyView.tsx
│   ├── DashboardPreMarketView.tsx
│   ├── IntradaySignalsView.tsx
│   ├── MarathiStepGuideModal.tsx
│   ├── MarketStatusBanner.tsx
│   ├── OptionsScannerView.tsx
│   ├── PaperTradingRiskView.tsx
│   ├── TrademasterWorkspace.tsx
│   └── TradingViewChart.tsx
├── lib/
│   ├── i18n.ts
│   ├── indian-market.ts
│   ├── indicators.ts
│   ├── market-provider.ts
│   ├── risk-engine.ts
│   ├── signal-engine.ts
│   ├── theme-utils.ts
│   └── types.ts
├── tests/
│   ├── indicators.test.ts
│   ├── risk-engine.test.ts
│   └── theme-utils.test.ts
└── backend/
    ├── .env.example
    ├── .htaccess
    ├── config/config.php
    ├── config/database.php
    ├── controllers/
    │   ├── AlertController.php
    │   ├── MarketController.php
    │   └── TradeController.php
    ├── database/schema.sql
    ├── middleware/AuthMiddleware.php
    ├── models/
    │   ├── Alert.php
    │   ├── Trade.php
    │   └── User.php
    ├── public/
    │   ├── .htaccess
    │   └── index.php
    ├── routes/api.php
    └── services/
        ├── MarketDataService.php
        ├── NotificationService.php
        ├── SignalEngine.php
        └── UpstoxService.php
```

---

## 1. Local Development Setup

### Frontend + Built-in Next.js API Routes (Node.js 20+)
```bash
cp .env.example .env.local
npm install
npm run dev
```
Open `http://localhost:3000`.

### Unit Tests, Linting & Production Build
```bash
npx vitest run
npm run lint
npm run build
```

### Local PHP 8.2+ Backend + MySQL 8.0+ (Optional External Backend)
```bash
# 1. Import MySQL database schema
mysql -u root -p < backend/database/schema.sql

# 2. Configure PHP environment
cp backend/.env.example backend/.env
# Edit backend/.env with DB credentials and TOKEN_ENCRYPTION_KEY

# 3. Start PHP built-in development server
php -S 127.0.0.1:8080 -t backend/public
```
Verify health check: `curl http://127.0.0.1:8080/api/health`

---

## 2. Push Project to GitHub (Step-by-Step)

```bash
git init
git add .
git commit -m "Initial TRADEMASTER AI release"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/trademaster-ai.git
git push -u origin main
```
Note: Never commit `.env` or `.env.local` with real secrets to GitHub. Only `.env.example` should be tracked.

---

## 3. Deploy GitHub Repository to Netlify (Step-by-Step)

`netlify.toml` is pre-configured with `@netlify/plugin-nextjs`, so both the React/Next.js frontend and `/api/*` server routes work out of the box when connected to GitHub.

1. Log in to **Netlify** → click **Add new site** → **Import an existing project** → **Deploy with GitHub**.
2. Authorize GitHub and select your `trademaster-ai` repository.
3. Verify the build settings (auto-loaded from `netlify.toml`):
   - **Branch to deploy**: `main`
   - **Build command**: `npm run build`
   - **Publish directory**: `.next`
4. Open **Site configuration → Environment variables** and add variables as needed:
   - Demo mode works immediately with zero keys.
   - For **Live Market Data**: set `MARKET_DATA_PROVIDER=UPSTOX` and `UPSTOX_ACCESS_TOKEN=<your_upstox_oauth_token>` (keep it server-side; never use `NEXT_PUBLIC_`).
   - For **External cPanel PHP Backend** (optional): set `NEXT_PUBLIC_API_BASE_URL=https://api.yourdomain.com`.
5. Click **Deploy site**. Once live, open `https://your-site.netlify.app/api/health` (or click **Test `/api/health`** inside the **Settings** tab) to confirm `status: "ok"`, `timezone: "Asia/Kolkata"`, and active data quality.

---

## 4. Enable Live Market Data Anytime (How Live vs After-Hours Works)

- **TradingView Official Charts (24×7)**: Embedded charts work anytime on desktop/mobile (no API key needed) for analyzing historical candles, EMA/RSI/MACD/VWAP, and price levels even on weekends or nights.
- **Official Live Market Quotes & Option Chain (Upstox API v2)**:
  1. Register an app in the **Upstox Developer Console** (`https://account.upstox.com/developer/apps`) to obtain your OAuth 2.0 Client ID/Secret and generate an Access Token.
  2. Add `MARKET_DATA_PROVIDER=UPSTOX` and `UPSTOX_ACCESS_TOKEN=...` in Netlify **Environment variables** (or `.env.local` locally) and redeploy.
  3. **During NSE/BSE hours (`09:00–15:30 IST`, Mon–Fri)**: `UpstoxLiveMarketProvider` fetches live quotes, intraday candles, and option chain + Greeks tagged `REAL_TIME`.
  4. **Outside market hours / weekends / NSE holidays**: Indian exchanges are closed, so Upstox returns the last traded/closing prices (`DELAYED` badge) — TRADEMASTER AI never fakes live ticks when the market is closed.
  5. **Keep Real Orders Disabled Until Ready**: Leave `ALLOW_LIVE_ORDERS=false` and test strategies thoroughly in **Paper Trading** first.

---

## 5. Deploying PHP 8.2+ Backend on cPanel / PHP Hosting (Optional)

1. **PHP Version**: Set PHP version to **8.2 or 8.3** in cPanel → *MultiPHP Manager* (enable `pdo_mysql`, `curl`, `openssl`, `mbstring`).
2. **Upload Files**: Upload the `backend/` folder outside `public_html` (e.g., `/home/username/trademaster-backend/`).
3. **Document Root**: Point subdomain `api.yourdomain.com` document root to `/home/username/trademaster-backend/public`.
   - `backend/.htaccess` blocks direct HTTP access to `.env`, `.sql`, and `config/`.
4. **MySQL Database**:
   - Create database + user in cPanel → *MySQL Databases*.
   - Import `backend/database/schema.sql` via **phpMyAdmin**.
5. **Environment Variables (`backend/.env`)**:
   - Set `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS`.
   - Generate encryption key: `php -r "echo bin2hex(random_bytes(32));"` → paste into `TOKEN_ENCRYPTION_KEY`.
   - Set `CORS_ALLOWED_ORIGINS=https://your-site.netlify.app`.
   - Keep `ALLOW_LIVE_ORDERS=false` until paper trading is verified.
6. **HTTPS & Health Check**:
   - Issue AutoSSL / Let's Encrypt certificate for `api.yourdomain.com`.
   - Verify `https://api.yourdomain.com/api/health` returns `{ "status": "ok" }`.

---

## 6. Troubleshooting

- **Netlify Build Error or 404 on `/api/health`**: Ensure `netlify.toml` has `publish = ".next"` and `[[plugins]] package = "@netlify/plugin-nextjs"`, and ensure `public/_redirects` does not contain an active `/* /index.html 200` rule.
- **CORS Error on Netlify → cPanel**: Confirm `CORS_ALLOWED_ORIGINS` in `backend/.env` matches your exact Netlify `https://...` URL with no trailing slash.
- **404 on `/api/market/overview` in cPanel**: Ensure Apache `mod_rewrite` is enabled and `AllowOverride All` applies to `backend/public/.htaccess`.
- **Upstox OAuth Redirect Mismatch**: `UPSTOX_REDIRECT_URI` in `backend/.env` must exactly match the redirect URL registered in the Upstox Developer Console.
- **Database Connection Error**: Verify `pdo_mysql` PHP extension is active and `DB_HOST` is `127.0.0.1` or `localhost`.
