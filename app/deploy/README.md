# Private Fly host

This deployment keeps the existing compiled Worker and scoring pipeline. The Node gateway validates owner sessions before it injects identity headers into workerd. Miniflare provides the same D1/R2-compatible interfaces, persisted on the Fly volume at `/data/d1` and `/data/r2`. This is a single-machine initial deployment; it is not a distributed database setup.

## Secrets

`OPENAI_API_KEY`, `OWNER_PASSWORD_HASH`, and `OWNER_SESSION_SECRET` must be supplied by Fly secrets at runtime. Never copy `.env` files or owner credentials into the image or commit them. `.dockerignore` and `.gitignore` exclude these, local recordings, databases, build outputs, and dependencies.

The initial generated owner password is in the ignored `.owner-login.txt` at the project root. It is separate from the API key and only readable by the local owner. The hosted app receives a salted password hash, not the plaintext password. Rotate the password hash and session secret together to invalidate existing sessions.

## Checks before deployment

From `app/`:

```sh
npm test
npm run test:host
npm run typecheck
npm run lint
npm run build
node deploy/run-local.mjs
```

The private host test uses `http://localhost:5180` and isolated `.sites-runtime/fly-host-test` storage. Only this explicit loopback test origin permits a non-Secure test cookie. Hosted access requires HTTPS and Secure cookies.

`node deploy/smoke.mjs` uses an explicitly disposable synthetic 23.408-second audio clip at `/tmp/voice-coach-m3-canonical.wav` (or `SMOKE_AUDIO`). It exercises login, header-spoof rejection, cross-origin write rejection, upload/playback, transcription, direct-audio coaching, and the scorecard page. It makes paid OpenAI calls. Never use existing personal recordings as its input without explicit permission. `SMOKE_KEEP=1` retains its own rep and marker for restart verification; `node deploy/verify-persistence.mjs` then checks exact audio and feedback and cleans up. Local delete-all verification refuses to run if other recordings exist in the isolated test account.

## Deploy from Git

Confirm the chosen app name and `APP_ORIGIN` in `fly.toml`. Create the app in the authorized organization, create one encrypted `speech_data` volume in `sjc`, and import secrets securely from the ignored local file. Use `--scheduled-snapshots=false` for this initial privacy policy. Commit the tested source before running `fly deploy --remote-only --ha=false`; do not deploy a dirty checkout. The remote build needs no local Docker installation.

No application data from localhost is included in the image or automatically uploaded. Runtime secrets are imported from Fly's secret store. A full record-to-scorecard test and a restart-persistence test must be run against the hosted URL before claiming deployment acceptance. A physical phone must also verify HTTPS microphone access; a synthetic API test or narrow browser viewport does not prove phone recording works.

## Delete hosted data

Individual recording deletion removes its audio, transcript, measurements, and coaching. Owner accounts can open `/owner/privacy` and explicitly confirm deletion of all hosted recordings, feedback, and goals. The endpoint rejects deletion while transcription or scoring is active. The hosted volume is encrypted; scheduled snapshots are disabled. These actions do not delete localhost data.
