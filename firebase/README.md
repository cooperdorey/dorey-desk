# Firebase (student site)

Project `dorey-desk-classes`. Students log in at `/student/` with their Class Tracker ID and a password; the
teacher makes the logins and sends the lesson lists from `classroom/student-logins.html` (all in the browser:
nothing to install, no key file). Logins are `<id>@dorey.local` (made-up addresses, no real emails); the teacher is
`teacher@dorey.local`. Only IDs, classes and lesson codes go to Firebase, never names.

## One-time setup (Firebase console)
1. Authentication > Sign-in method: Email/Password on, Email link off.
2. Authentication > Users > Add user: email `teacher@dorey.local`, a password only you know.
3. Firestore Database > Rules: paste `firestore.rules`, Publish.
4. Authentication > Settings > User actions: tick "Enable create (sign-up)" only while making logins
   (the page creates accounts through it), then untick it again.

## Using it
Classroom > Student logins: sign in as teacher, open the class folder, Create logins for new students (print the
slips, shown once), Send lesson lists (repeat after updating Book work).
A forgotten password: delete that user in Authentication > Users, then Create logins again.
`storage.rules` is for protected files later (Storage needs the paid plan).
