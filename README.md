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

Requirements: Node.js and npm. MongoDB is optional; when MongoDB is not available, FinBuddy stores account and finance data in `Server/data/finbuddy.json` (ignored by Git).

1. Copy `Server/.env.example` to `Server/.env` and set a private `JWT_SECRET`.
2. To use MongoDB, set `MONGO_URI` to a reachable MongoDB connection string. Without a working connection, the backend automatically uses the local JSON store.
   Set `FINBUDDY_USE_LOCAL_STORE=true` to skip the MongoDB connection attempt and use the local store directly.
3. Open two terminals from the project root:

   ```powershell
   npm run server
   npm run client
   ```

4. Open [http://localhost:5173](http://localhost:5173), create an account, and start tracking.

The API listens on port `5000` by default. Set `PORT` to change it and `VITE_API_URL` in the client environment if the API runs at a different URL.
FinBuddy does not connect directly to payment-provider accounts or handle payment credentials. Payment history is imported from a CSV selected by the user; provider exports differ, so review the in-app preview before saving.

## Checks

```powershell
npm run lint
npm run build
```

The backend scripts are available from the `Server` directory with `npm start` and `npm run dev`.
