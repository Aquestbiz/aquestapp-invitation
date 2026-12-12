# Cloudflare backup deployment

This branch prepares a Cloudflare Pages backup for AQUEST INVITATION without changing the Vercel production site.

## Cloudflare Pages project settings

- Project name: `aquest-invitation-backup`
- Git provider: GitHub
- Repository: `Aquestbiz/aquestapp-invitation`
- Production branch: `backup/cloudflare-hosting`
- Framework preset: None
- Build command: `exit 0`
- Build output directory: `.`
- Root directory: `/` (repository root)

Cloudflare Pages detects the `functions/` directory and deploys `functions/api/upload.js` as the `/api/upload` endpoint.

## Required runtime secret

In Cloudflare Pages > Settings > Variables and Secrets, add this for Production:

- `IMGBB_API_KEY` — the ImgBB API key. Store it as a secret; do not commit it to GitHub or paste it into chat.

Optional:
- `FIREBASE_API_KEY` — Firebase Web API key. The function has the current project's existing web API key as a fallback, so this variable is not required.

Redeploy after adding or changing variables.

## Important

- The existing frontend already posts to the relative path `/api/upload`, so it will use the Pages Function on the Cloudflare domain.
- Firebase Authentication and Realtime Database remain the existing services.
- Vercel remains the primary site. Do not change Vercel production settings or Firebase Realtime Database rules as part of this backup setup.
- Do not declare the backup ready until login, admin/customer dashboards, invitation image upload, and public invitation pages have been tested on the Cloudflare URL.
