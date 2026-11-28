# FinBuddy

FinBuddy is a personal finance app for recording expenses, reviewing spending patterns, setting savings goals, and exploring official financial support programs.

## Features

- Account registration and login with hashed passwords and signed sessions
- Personal expense tracking with categories, dates, descriptions, editing, search, and deletion
- CSV payment-statement import from supported apps/banks, with preview and duplicate protection
- Savings goals with target dates, progress, and contributions
- Public savings planner that works without an account
- Savings-based educational scheme matches with official links and eligibility caveats
- Monthly dashboard with category breakdowns and recent activity
- Responsive navigation and official scheme links
- Smooth card and control transitions, with reduced-motion support

## Run locally

Requirements: Node.js and npm. MongoDB is optional; when local storage is enabled, FinBuddy stores account and finance data in `Server/data/finbuddy.json` (ignored by Git).

1. Copy `Server/.env.example` to `Server/.env` and set a private `JWT_SECRET`.
2. To use the local JSON store, set `FINBUDDY_USE_LOCAL_STORE=true`. To require MongoDB, set `MONGO_URI` to a reachable connection string and `FINBUDDY_USE_LOCAL_STORE=false`; the server exits if MongoDB authentication or connectivity fails.
3. Open two terminals from the project root:

   ```powershell
   npm run server
   npm run client
   ```

4. Open the frontend URL printed by Vite (usually [http://localhost:5173](http://localhost:5173); it may choose another port if that one is busy), create an account, and start tracking.

The API listens on port `5050` by default (macOS uses port 5000 for AirPlay). Set `PORT` to change it and `VITE_API_URL` in the client environment if the API runs at a different URL.
FinBuddy does not connect directly to payment-provider accounts or handle payment credentials. Payment history is imported from a CSV selected by the user; provider exports differ, so review the in-app preview before saving.

## Checks

```powershell
npm run lint
npm run build
```

The backend scripts are available from the `Server` directory with `npm start` and `npm run dev`.
