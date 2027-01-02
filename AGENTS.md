# Olympic Edu releases

The production site for Olympic Edu is https://olympic-edu.pucciedu21.workers.dev/ and the production branch is `main`. Use this site for links shared with learners and for every published improvement. Keep the Indonesian, English and Traditional Chinese routes on this origin. Branch preview links are for development.

Start with the latest production code, preserve changes by other contributors and test before publishing. Verify the published version on Cloudflare with `npm run verify:production` from the tested build and try the changed activity there. If the site still serves an older version, say so explicitly.

https://olympic-edu.netlify.app/ was the production site until 2 January 2027. It stays online for older links and for practice saved there without an account. The Threads bot and its scheduling page run on Cloudflare from `worker/threads/`, never on Netlify, so that nothing is posted twice.

Keep the hosting free. Every publish on Netlify uses 15 of the 300 free credits a month, and without credits the site can be paused. A change on `main` is therefore published on Netlify only when the message of its last commit contains `[netlify]`. Use that only when the owner asks to update the earlier address. Cloudflare publishes every change on `main`. Its free plan allows 20,000 files, 25 MiB for one file, 100,000 video and sound requests a day and 3,000 build minutes a month.
