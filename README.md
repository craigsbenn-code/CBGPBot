# GPBot on Render — Privacy-First FAQ Assistant

## Deploy steps
1) Create a new GitHub repo and upload these files/folders:
   - package.json
   - server.js
   - faqs.json
   - public/
   - README.md
2) Go to https://render.com → New → Web Service → Connect your repo.
3) Settings:
   - Environment: Node
   - Branch: main
   - Build command: (leave blank — Render auto-installs)
   - Start command: node server.js
   - Region: EU (Frankfurt) or US (choose as needed)
4) Click Create Web Service and wait for deploy.
5) Visit your public URL (e.g., https://gpbot-faq.onrender.com).

## Test
- Homepage at `/`.
- API at `/ask` (POST JSON: { "practiceId": "demo-practice", "message": "repeat prescription" }).
- Health check at `/health`.

## Privacy
- No cookies, no uploads, 180-char message limit.
- PII/clinical content is blocked and signposted.
- No explicit request logging in code (platform logs may still show minimal metadata).

## Customise
- Edit `faqs.json` for answers/links.
- Tweak colours/text in `public/index.html`.
