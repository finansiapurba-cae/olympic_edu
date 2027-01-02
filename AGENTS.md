# Olympic Edu releases

The production site for Olympic Edu is https://olympic-edu.pucciedu21.workers.dev/ and the production branch is `main`. Use this site for links shared with learners and for every published improvement. Keep the Indonesian, English and Traditional Chinese routes on this origin. Branch preview links are for development.

Start with the latest production code, preserve changes by other contributors and test before publishing. Verify the published version on Cloudflare with `npm run verify:production` from the tested build and try the changed activity there. If the site still serves an older version, say so explicitly.

https://olympic-edu.netlify.app/ was the production site until 2 January 2027. It still publishes `main` whenever the free Netlify credits allow, so older links keep working, but it can show an older version. The Threads bot in `netlify/` runs only there.
