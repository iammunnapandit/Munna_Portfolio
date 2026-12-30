# munnakumar.in

| Address | Where it comes from |
| --- | --- |
| `/` | React portfolio in `src/` |
| `/blog`, `/tools`, `/about`, `/contact`, `/privacy`, `/terms` | Backend in `worker/` |
| `/admin` | The blog desk in `src/admin/`, where posts are written |
| `/wedding` | Plain HTML invitation in `wedding/`, copied into the build as it is. The backend only puts the guest’s name into the WhatsApp preview |
| `/wedding/invite` | Makes a link for each guest and opens WhatsApp. The names stay in the browser |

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

## Readers

Views, "Was this helpful?", comments and email are on `/admin` and `/admin/readers`. A comment shows on the site only after you allow it. Your own visits aren't counted while you're signed in.

Blessings from the wedding page (`wedding/bless.js`) wait on the same page and show on `/wedding` after you allow them.

New posts by email stay off until this is done:

1. Make a free account at [resend.com](https://resend.com), add the domain `munnakumar.in` and put the DNS records it shows into Cloudflare.
2. Make an API key there. In the Worker, Settings, Variables and secrets, add it as `RESEND_API_KEY`, type **Secret**.

The subscribe box then shows under every post. Emails go out only when you press **Email this post** on the Readers page. The sender is `MAIL_FROM` in `wrangler.jsonc`.

## Change things

| What | Where |
| --- | --- |
| Portfolio text | `src/content.js` |
| About, Contact, Privacy, Terms | `worker/info.js` |
| Free tools | The page in `worker/tools.js`, the work in `src/tools/` |
| How a post looks | `src/prose.css` and `src/blog/blog.css` |
| AdSense ID and Search Console code | `/admin/settings` on the live site |
| A post written somewhere else | `/admin`, then Open a draft file. It is one HTML file with the pictures inside; `src/admin/bring.js` says what it reads |

Certificate PDFs are in `public/certificates/`, named after the exam code.
