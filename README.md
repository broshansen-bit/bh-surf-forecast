# BH Surf Forecast

Deploy-ready Version 1 web app prototype for your custom Mokulēʻia surf rules.

## What is included
- Mokulēʻia-only ruleset
- Editable thresholds
- 3–4 day alert window logic
- Phone-friendly web UI
- Sample forecast cards
- Ready to deploy on Vercel as a Vite React app

## Costs for Version 1
- Vercel Hobby plan: free for small personal projects
- NOAA API: free
- Browser notifications: free
- Windy API and any future paid services are not wired into this prototype yet

## Local run
```bash
npm install
npm run dev
```

## Build
```bash
npm install
npm run build
```

## Deploy on Vercel
1. Put this folder in a GitHub repository.
2. In Vercel, choose **Add New Project**.
3. Import the GitHub repository.
4. Vercel should detect **Vite** automatically.
5. Click **Deploy**.

## What still needs to be added for a true live Version 1
- NOAA forecast integration
- Wind forecast integration
- Buoy observations integration
- Notification permission flow
- Session feedback form and storage
