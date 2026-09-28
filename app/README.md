# Voice Coach application

## Stack

React + TypeScript, Vinext/Vite using the Next.js App Router conventions; Cloudflare Worker runtime; D1 for account-scoped recording records; R2 for private audio; Sites-provided ChatGPT identity in production. OpenAI `whisper-1` returns `verbose_json` with word and segment timestamps.

## Local setup

Requires Node >=22.13. For the built-in TypeScript test runner, use Node >=22.18.

```sh
npm ci
npm run db:generate  # only after editing db/schema.ts
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_lovely_dracula.sql
npm run dev
```

Apply each migration only once, in order, to a fresh database. Both `0000_lovely_dracula.sql` and `0001_odd_oracle.sql` have already been applied locally on this computer. For future schema edits, generate new migrations rather than changing applied ones. The preview is bound to loopback; microphone capture works on localhost. Hosted phone/computer access requires HTTPS and actual production sign-in.

Use secure key setup to provide `OPENAI_API_KEY` in the ignored `.env.local`. A blank `.env.example` documents the variable without containing credentials. Never put keys in client code, source control, logs, hosting.json, or browser storage. The starter loads `.env.local` into local Worker bindings. Configure production runtime secrets separately using Sites; do not deploy the env file.

The starter's local mock sign-in uses “Seedy” / `seedy@sites.test`. Production identity comes from the Sites dispatcher, which must be the only public entry to the Worker. Do not run this app as a standalone public server accepting arbitrary `oai-authenticated-*` headers.

If newly added styles or component dependencies appear stale during HMR, restart the dev server and reload the page.

## Verification

```sh
npm test
npm run typecheck
npm run build
```

With the dev server on port 5173, `npm run test:access` tests account isolation using temporary local-only database fixtures.

`npm run test:api` expects `/tmp/voice-coach-test.wav` and makes one paid OpenAI transcription call with synthetic speech. It verifies authentication, cross-origin rejection, upload retry idempotence, private audio, byte ranges, analysis persistence, and deletion. It deletes its own recording. To generate the test speech on macOS:

```sh
say -v Samantha -o /tmp/voice-coach-test.wav --file-format=WAVE --data-format=LEI16@22050 'I recommend a small pilot next week. We can test the idea with five customers. The main risk is timing. Let us review the results on Friday.'
```

The API test reports transcription failures without calling them a pass and checks that audio is retained. Run only on the local preview, never production.

## Measurement contract (m1.1)

- Speaking rate: recognized words / full audio duration × 60, including silence.
- Clear filler tokens: um, uh, erm, er, hmm; whole-token counting, case-insensitive. ASR can omit audible fillers.
- Context-dependent phrases (like, you know, I mean, sort of, kind of) are shown separately and never automatically counted as mistakes.
- Pause estimates: gaps >=0.5 seconds between recognized words, excluding initial/trailing silence. Timestamp gaps are not acoustic silence detection.
- Sentence distribution: word counts per ASR-punctuated sentence, including average and longest. Punctuation is inferred, so this is approximate.
- Empty or unrecognized audio is not given zero-quality scores. Transcription must produce timestamped words.
- No pitch, stress, vocal confidence, qualitative coaching, or overall scoring in M1.

## Assessment / Profile (M2)

Open `/assessment` to save selected concerns and a free-form description of what you want to work on. Both persist in the account profile. The description is sent to OpenAI for a tentative interpretation into existing patterns and custom focus areas. Choose one past or new completed 60–90 second recording with the radio buttons. The audio model receives the question and recorded answer audio; `gpt-4o-mini` receives the question, answer transcript, measurements, and audio review to structure the detailed assessment. `whisper-1` remains the transcription model. The result addresses the user directly and can suggest observed patterns to add to saved goals. Older assessments are labeled transcript-only until refreshed. Structure, language, and substance scores (1–5) are provisional and grounded in exact transcript excerpts. A custom pattern is only marked observed when the transcript supports it. Delivery remains descriptive; there is no overall score. Deleting a recording deletes its assessment but preserves the separately saved goals.

The profile table is created by `drizzle/0002_misty_black_bolt.sql`. For a new local database, apply `0000`, then `0001`, then `0002` with the Wrangler command above, changing `--file` each time. All three have already been applied locally.

## Drills (M3)

Open `/drills` as the main recording workspace. Choose General assessment for a 60–90 second answer to review deeply in Assessment / Profile, or choose one of the seven audio drills for focused 10–180 second practice. Both modes share the seed question bank, recorder, playback, measurements, and history. A focused drill uses direct audio listening to return one fix, a provisional drill-only score, a model answer based on the user's own points, and a delivery cue. Retry the same drill and question to practice the fix. General assessment scores appear across Structure, Language, and Substance in Assessment / Profile and as a compact summary in Drills. Rep history and coaching are private to the account. The JSON files in the project-root `seed/` directory are the editable coaching content; video-mode drills are deferred.

The M3 local schema is `drizzle/0003_wakeful_blizzard.sql`; apply it after `0002` on a fresh database. It has already been applied to the current local database. Cloud deployment and phone microphone validation remain future steps.

## Persistence and recovery

Audio is stored before transcription is requested. Each upload uses a client UUID so a network retry returns the same rep. Temporary unsaved drafts use IndexedDB keyed by account; this is a recovery copy, not the authoritative history. Users can download an unsaved rep. Saved records always live in D1/R2. Deletion removes the R2 object and D1 metadata. Every endpoint checks the signed-in account; write requests additionally check Origin. History pages contain 20 records.

Analysis is on demand with a 120-second provider timeout and a database lease. Stale work becomes retryable after three minutes. The browser refreshes a selected in-progress rep. There is no background job queue yet. Failed analysis retains audio and a retry action. Reps target 30–90 seconds, stop at 180 seconds, and have a 12 MB upload limit.

English transcription only in M1. Desktop and phone layouts are checked; physical microphone/codec behavior on actual iOS and Android devices still needs user validation.

## Deployment

The registered owner-private Site is retained in `.openai/hosting.json`. It declares DB and BUCKET; Sites creates the actual production resources and applies migrations. The build exports a Cloudflare Worker with a callable default `fetch`. The hosted OpenAI secret still needs secure configuration. The local mock account, local database, recordings, and `.env.local` must never be uploaded.

The Sites plugin's publishing scripts disappeared from the local plugin cache during setup, so no source push or production deployment has been attempted. Restore that tooling and use the existing project ID. The project can still be built and tested with the npm scripts above.
