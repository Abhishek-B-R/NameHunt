# NameHunt API on Cloudflare Containers

Replaces the DigitalOcean droplet. Runs on the **Social0** Cloudflare account
(wrangler profile `social0`, bound to this repo with `wrangler auth activate`).

The Worker forwards every request to one container built `FROM abhibr/namehunt-backend:latest`
(pushed by `.github/workflows/deploy.yml`) plus a local Redis. It sleeps after 10 idle minutes.

```bash
cd cloudflare
npm install
npx wrangler deploy                 # rebuilds the image from Docker Hub latest
npx wrangler secret put NAMECOM_TOKEN   # one per registrar key, see PASSTHROUGH in src/index.ts
```

Secrets the container reads: everything in `PASSTHROUGH` in `src/index.ts` (same names as `backend/.env`).
After a backend change: push to main (CI pushes the image), then `npx wrangler deploy` here.
