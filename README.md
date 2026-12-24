# munnakumar.in

| Address | Source |
| --- | --- |
| munnakumar.in | React portfolio in `src/` |
| munnakumar.in/wedding | Plain HTML wedding invitation in `wedding/`, copied into the build as it is |

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:5173 for the portfolio and http://localhost:5173/wedding for the invitation.

## Change the content

All portfolio text (intro, skills, experience, projects, certificates, links) is in `src/content.js`.
Certificate PDFs are in `public/certificates/`, named after the exam code.

Pushing to `main` deploys to Vercel.
