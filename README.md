# Stick Run — Group 7 demo (INFT-3103)

Players scan the QR code, play two 20-second rounds, then vote. Votes update live for everyone.

## Deploy on Netlify (needs the function for live voting)
Drag-and-drop (Netlify Drop) does NOT run the vote function. Use one of these:

**Option A — GitHub (easiest)**
1. Create a new GitHub repo and upload everything in this folder (keep the folder structure).
2. Netlify → Add new site → Import an existing project → GitHub → pick the repo → Deploy.
   (No build command needed. Netlify reads netlify.toml.)

**Option B — Netlify CLI**
    npm install
    npx netlify-cli deploy --prod

## Use in class
- Projector: https://YOUR-SITE.netlify.app/#host  (QR code + live results)
- Reset votes before class: tap "Reset votes" twice on the presenter screen.
