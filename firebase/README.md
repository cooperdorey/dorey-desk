# Firebase (protected class site)

Students sign in with an email and a password you set. Each student's token carries
a `classes` list (custom claim). Storage and Firestore rules use it, so a student
reads only their own classes' files. Nothing here is public.

## One-time setup (Coop, in the Firebase console, with your Google account)
1. console.firebase.google.com > Add project (name e.g. `dorey-desk-classes`). Turn Google Analytics off.
2. Build > Authentication > Get started > Sign-in method > **Email/Password** > Enable
   (leave "Email link" off). Under Settings > User actions, untick "Enable create (sign-up)"
   so students cannot make their own accounts.
3. Build > Firestore Database > Create database (production mode, an Australian region).
4. Build > Storage > Get started (production mode, same region).
5. Project settings > General > Your apps > Web app (</>) > register; copy the `firebaseConfig`
   block (it is not secret) and send it to Claude.
6. Project settings > Service accounts > **Generate new private key**. Save it as
   `firebase/private/service-account.json` on your computer. It IS secret: never commit, paste or email it.
7. Deploy the rules: `npm i -g firebase-tools`, `firebase login`, then in `firebase/`:
   `firebase deploy --only firestore:rules,storage --project <project id>`.

## Files
- `storage.rules`, `firestore.rules`: access rules (class membership from the token).
- `private/`: your key, rosters and protected files. Git-ignored.

## Student catch-up (run on your own computer, in this `firebase/` folder)
`npm install` once. Then, with `private/service-account.json` in place:
1. `firebase deploy --only firestore:rules,storage --project dorey-desk-classes` (re-run whenever the rules change).
2. `node make_accounts.js <Class Tracker folder>`: a login for each active student in `classes.csv`. The username is the
   student ID (e.g. `12ADV-07`, stored as `12adv-07@dorey.local`; no real emails). Passwords are written to
   `private/passwords-<date>.csv` for printing slips. `--reset 12adv-07,12adv-09` gives new passwords.
3. `node push_catchup.js <Class Tracker folder>` (`--dry` to preview): sends each student's owed lessons
   (same rule as the tracker's catch-up slips; N-award topics first). Re-run after ticking Book work.
Students open `/student/` on the site and log in with their ID and password. Only IDs, class codes and lesson
codes go to Firebase, never names.
