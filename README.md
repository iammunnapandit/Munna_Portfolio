# munnakumar.in

| Address | Where it comes from |
| --- | --- |
| `/` | React portfolio in `src/` |
| `/blog`, `/about`, `/contact`, `/privacy`, `/terms` | Backend in `worker/` |
| `/admin` | The blog desk in `src/admin/`, where posts are written |
| `/wedding` | Plain HTML invitation in `wedding/`, copied into the build as it is |

Posts are kept in Cloudflare D1 (a database) and pictures in Cloudflare KV. They are not in this repository, so publishing a post needs no commit.

## Run it on your computer

Needs Node 22.19 or newer (`node -v` shows yours).

```bash
npm install
npm run dev
```

Open http://localhost:5173. The blog desk is at http://localhost:5173/admin and needs no Google sign-in there. Posts you write on your computer stay on your computer.

## Put it on Cloudflare

1. **Cloudflare**: Workers & Pages, Create application, GitHub, choose this repository. Name `munnakumar`, build command `npm run build`, deploy command `npx wrangler deploy`. The first deploy creates the database and the picture store.
2. **Google sign-in**: in Google Cloud, Google Auth Platform, make a client of type Web application. Add these as Authorized redirect URIs:
   - `https://www.munnakumar.in/auth/callback`
   - `https://munnakumar.<your-subdomain>.workers.dev/auth/callback` (for trying it before the domain moves)
3. In the Worker, Settings, Variables and secrets, add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Choose the type **Secret** for both. A plain text variable is removed at the next deploy.
4. **Domain**: add munnakumar.in to Cloudflare and change the nameservers where the domain was bought. Then in the Worker, Settings, Domains & Routes, add the custom domains `www.munnakumar.in` and `munnakumar.in`. A hostname can't have a CNAME record when you add it, so delete Vercel's first. `munnakumar.in` sends people to `www`.

Only the accounts in `ADMIN_EMAIL` (in `wrangler.jsonc`) can open the desk.

## Change things

| What | Where |
| --- | --- |
| Portfolio text | `src/content.js` |
| About, Contact, Privacy, Terms | `worker/info.js` |
| How a post looks | `src/prose.css` and `src/blog/blog.css` |
| AdSense ID and Search Console code | `/admin/settings` on the live site |
| A post written somewhere else | `/admin`, then Open a draft file. It is one HTML file with the pictures inside; `src/admin/bring.js` says what it reads |

Certificate PDFs are in `public/certificates/`, named after the exam code.
