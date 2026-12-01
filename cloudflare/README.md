# Password-protected student site (Cloudflare Pages)

GitHub Pages can't take a password, so the student site can be hosted on Cloudflare Pages instead.
`functions/_middleware.js` asks for one shared password before serving any file (the browser's sign-in box;
the user name can be anything). The password lives only in Cloudflare, never in this repo.

## One-time setup
1. Make a free Cloudflare account (dash.cloudflare.com). Note the **Account ID** (right-hand side of the Workers & Pages overview).
2. My Profile → API Tokens → Create Token → "Edit Cloudflare Workers" template, or a custom token with **Account · Cloudflare Pages · Edit**. Copy it.
3. GitHub repo → Settings → Secrets and variables → Actions → New repository secret:
   `CLOUDFLARE_API_TOKEN` (the token) and `CLOUDFLARE_ACCOUNT_ID`.
   (Optional variable `CF_PAGES_PROJECT` to name the project; default `dorey-desk-students`.)
4. Push once so the workflow creates and deploys the project. In Cloudflare: Workers & Pages → the project → Settings →
   Variables and Secrets → add a **secret** `STUDENT_PASSWORD` (the shared password) for Production, then redeploy
   (re-run the workflow). Until it is set the site refuses everyone.
5. In `publish/student.json` add `"host": "cloudflare"`, commit and push. The student site then stops being built
   for GitHub Pages and the Cloudflare site (`https://<project>.pages.dev`) is the only copy.

## Changing the password
Change the `STUDENT_PASSWORD` secret in Cloudflare and redeploy (re-run the workflow). Everyone is asked again.

## Notes
- The repo and the main site on GitHub are still public with every lesson and answer. Only the student site is behind the password.
- Publishing lessons to students is unchanged (`audience.py add student …`, commit, push).
