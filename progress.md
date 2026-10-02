# Voice Coach: Progress

## Current status — 2026-09-26

M1, M2, and the M3 drill loop are implemented locally. Cross-device delivery and actual phone microphone validation remain.

## Completed

- Read the original plan; created the living `plan.md` and this progress log. Preserved `PROJECT_PLAN.md`.
- Captured founder-first, cross-device web usage; impromptu meeting answers first; supportive, crisp coach later; optional personalities deferred.
- Received authorization to build M1 before M2.
- Created the application in `app/`, with a responsive recording workspace and measurement panel.
- Added microphone start/stop, elapsed time, real input level, playback review, re-record confirmation, download, and 180-second automatic stop.
- Added recoverable local drafts and account-linked server storage before analysis. Upload retries are idempotent.
- Added private history, selected-rep playback, deletion confirmation, pagination, and refresh.
- Added server-side OpenAI transcription with word timestamps, retryable failure states, timeout, and an analysis lease.
- Added versioned measurements for pace, unambiguous filler tokens, context-dependent phrases, timestamp-gap pause estimates, and sentence statistics. No quality scores.
- Added per-account authorization to every recording route and Origin checks for writes.
- Created the user-approved OpenAI key securely in the approved ignored `app/.env.local`. No plaintext key was printed or committed.
- Registered one owner-private Site; its ID is retained in `app/.openai/hosting.json`. Nothing is published.

## Validation performed

- Five deterministic metric tests passed: rate denominator, filler boundaries/context separation, pause edge cases, empty speech, and sentence counts.
- TypeScript checking passed; the production build passed.
- Local integration test passed: simulated sign-in, anonymous denial, cross-origin rejection, upload persistence, idempotent retry, private audio, byte-range playback, live OpenAI transcription of synthetic speech, timestamped results, saved metrics, and deletion.
- Account-isolation test passed: another account could not list, read, play, delete, or analyze the test recording.
- Confirmed failed analysis retains audio. An initial empty synthetic test file caused the first request to fail; generating valid speech fixed the test. A full-audio 206 status bug found by testing was fixed.
- Verified mobile (390px) and desktop (1280px) layouts, no mobile horizontal overflow, local sign-in, and prompt switching in the browser.
- Verified the read-only WebMCP history tool and invalid-input rejection.
- Removed disposable test records. Did not access or record the user's microphone.

## Remaining / limitations

- Private hosting is not live. The Sites publishing helper package disappeared from the plugin cache during setup. Restore that tooling, securely configure the hosted OPENAI_API_KEY, and deploy the existing Site; do not register a duplicate.
- Local preview uses a simulated user (“Seedy”). Actual cross-device account sign-in is unverified until deployment.
- Test a real microphone recording on desktop and physical iOS/Android browsers. Responsive layout testing does not prove device codec/microphone behavior.
- Filler counts can undercount; sentence punctuation is inferred; pause estimates come from timestamps, not direct silence detection. The UI states these limits.
- The local data store and hosted data store are separate. Local recordings are not uploaded by deployment.
- M2 provides a detailed assessment with direct audio feedback and provisional transcript-backed dimension scores. Repeated coaching, training plans, and calibrated acoustic scoring remain for later milestones.

## Next

Have the user try a real 60–90 second meeting answer and review an assessment guided by their saved goals. Restore publishing support for private cross-device access.

## Final verification continuation

- Collected the final typecheck, metric-test, and production-build results; all passed.
- Confirmed the Sites publishing helper is absent from the local plugin cache and no replacement appeared in plugin discovery. Native Site registration remains intact; no deployment was attempted.
- Adjusted the integration test so an unsuccessful live transcription exits with failure instead of only logging a warning.
- Left the localhost development preview available for the user to try. No personal microphone recording has been made by the agent.

## Visual direction — 2026-09-26

- User selected Blue & Iris from the three interface previews.
- Applied the palette, serif headline and prompt treatment, button states, borders, and matching favicon to the working M1 app.

## M2 baseline — 2026-09-26

- Built `/baseline` to select personal speaking concerns and a measured 60–90 second answer. Added a guided baseline recording entry point from practice and a link from eligible completed reps.
- Added a provisional, evidence-backed assessment of structure, language, and substance; a strength to preserve; descriptive delivery measurements; and a gap profile that distinguishes self-reported from observed gaps.
- Saved rubric version, model response, context, and profile privately per account. Reusing a recording returns its saved assessment; editing self-reported concerns updates its profile without another model request. Deleting a rep removes its assessment.
- Applied the generated M2 database migration locally. TypeScript check, production build, and seven deterministic tests passed. A synthetic end-to-end assessment passed eligible-recording selection, write protection, live model response, and profile update; its test records were removed.
- The baseline page was inspected in the local browser with no horizontal overflow at the current narrow viewport. A real 60–90 second microphone answer still needs the user's trial. Private cross-device hosting remains outstanding, and local recordings do not automatically move to hosted storage.

## Assessment / Profile refinement — 2026-09-26

- Replaced the Baseline navigation item with Assessment / Profile. The first assessment is labeled baseline; later recordings are check-ins with saved history. Old `/baseline` links redirect to `/assessment`.
- Added account-scoped saved concerns and an 800-character free-form description. An OpenAI structured response maps relevant pill patterns and preserves other goals as custom focus areas. The UI states these are tentative interpretations.
- New assessments use the saved goals. Custom patterns are marked observed only when model evidence exactly matches the transcript; otherwise they remain unconfirmed goals. Changes to the description can refresh an existing assessment. Plan generation remains future work.
- Added and applied the local profile-table migration. Eight deterministic tests, typecheck, lint (four existing warnings), and production build passed. A synthetic full-flow test passed authorization, goal interpretation, cached saves, and goal-aware assessment; its record and profile changes were removed/restored.
- Inspected the revised screen at phone width: no horizontal overflow. A real microphone and hands-on interaction check remain for the user.

## Direct audio assessment — 2026-09-26

- Changed new assessments to require the saved recording's audio. The browser decodes it and prepares compact 16 kHz mono WAV; the server validates format and duration before sending it to `gpt-audio-1.5`. A transcript-only request is rejected.
- Confirmed the user wants assessment after the recording is complete; no realtime listening or streaming feedback is part of this flow.
- Added a separate direct-listening feedback panel. The existing `gpt-4o-mini` structured pass still grounds scores and quotes in the transcript, while receiving the audio review as context. Older results display a transcript-only label until refreshed.
- Verified the audio model request with a newly generated synthetic speech clip and passed a complete 60-second synthetic assessment through the local API. The temporary assessment and recording were removed. No user's saved audio was sent during this test.
- Browser audio decoding and the real-device assessment flow still need a hands-on user check. Qualitative audio feedback is not a calibrated pitch or energy measurement.

## Detailed assessment refinements — 2026-09-26

- The Assessment / Profile screen now presents one past or new measured answer through radio-button selection and labels every result “Detailed Assessment.” The result shows the question being assessed.
- Goal pills and free-form text remain saved in the account profile. The screen makes saved and unsaved status explicit, and observed assessment patterns can be added to saved goals by choice.
- Both assessment passes now explicitly receive the question and answer in their appropriate form: question plus audio for direct listening, and question plus transcript and audio observations for structured scoring. New prompts require second-person feedback; the screen also adapts common third-person phrasing in older saved results.
- Typecheck, nine tests, lint, and production build pass. The local browser shows the updated screen and existing saved goals. The user has not yet tried the revised end-to-end recording flow on a physical device.
- M2 refinements are complete locally. M3 drill-loop implementation is next; private cross-device deployment remains open.

## M3 drill loop — 2026-09-27

- Added a separate Drills page with the seven audio drills and the executive/AI-PM question bank loaded from `seed/`. The two video drills remain future content.
- Linked drill recordings to their selected drill in the local database. Reused the recoverable recording, account storage, transcription, measurements, audio playback, and deletion flow. Added a separate local draft slot for drill reps.
- Added direct audio coaching plus a structured judge focused on one drill mechanic. Results save one fix, a strength, a model answer grounded in the user's own answer, a delivery cue, audio observations, and a provisional drill score. Relevant seed replacement behaviors inform the judge.
- Added drill history, retry with the same drill and question, and a recent clean-rep count toward three. Deleting a recording deletes its drill feedback.
- Applied the M3 local database migration. Eleven tests, typecheck, lint, and production build passed. A disposable synthetic spoken answer completed upload, transcription, direct audio coaching, saved-history retrieval, and deletion. No personal recording was used in that test.
- Physical-device recording and a human review of coaching quality still need validation. Model answers are prompted to preserve the user's facts, but faithfulness is not yet calibrated against a reference set.

## Unified Drills and clearer scores — 2026-09-27

- Consolidated recording into Drills with a General assessment option beside focused drills; `/` now leads to Drills. Assessment / Profile remains the deep-review and goals tab.
- New General assessment recordings carry an explicit tag and require 60–90 seconds. The deep-assessment picker excludes focused drill reps while retaining older untagged general recordings. A general recording links to its full assessment after measurement.
- Added large scores and text-labeled color bands to the detailed assessment dimensions, a compact dimension summary in Drills after a general assessment, and a large score for focused-drill coaching. No uncalibrated overall score was added.
- A disposable synthetic 70-second general recording passed tagged upload, transcription, Assessment / Profile eligibility, direct-audio detailed assessment, and deletion. No personal recording was used.
- Final verification: all 12 tests, typecheck, and production build pass; lint has zero errors and three existing hook-dependency warnings. Browser checks confirmed the unified selector and saved dimension scores, with visible labels as well as color.

## Broader drill scoring — 2026-09-27

- Added four independent dimension scores beneath the existing drill score, using the same color bands and brief explanations. Missing or unsupported evidence displays “Not assessed” rather than a low score.
- Expanded direct audio listening to cover overall delivery while keeping the coaching fix centered on the chosen drill. New results use rubric drill-2; old feedback stays intact and displays unassessed dimensions.
- All 13 tests, typecheck, and production build pass. Lint has zero errors and the three existing dependency warnings. Browser verification confirms the older-result fallback.
- A disposable synthetic Land the Plane recording completed transcription, direct audio review, four saved dimension scores, and cleanup successfully. No personal audio was submitted for this test.

## Ten-point scoring — 2026-09-27

- Updated validators, model scoring instructions, score labels, color thresholds, and clean-rep threshold to 10 points for drills and detailed assessments.
- Added rubric-aware conversion for completed legacy results at the API boundary. Original stored results remain intact; score fields double while feedback, evidence, missing ratings, and gap severity stay unchanged. The cached goal-update response also uses this conversion.
- Typecheck and production build pass; lint has zero errors and three existing warnings. Regression tests cover legacy scaling, no double scaling, intermediate color bands, and the new score range.

## Inspectable headline score — 2026-09-27

- Explained the independent drill judgment immediately below the headline and exposed success criteria and qualitative scoring anchors. Dimension scores are not averaged or weighted.
- New results capture a criterion-specific score rationale. Legacy results explicitly state that no separate rationale was saved and retain original feedback, evidence, and score scaling.
- All 16 tests, typecheck, and production build pass; lint has zero errors and three existing warnings. A disposable synthetic recording verified the ten-point response and saved score rationale, then was deleted. Browser verification confirmed the user's existing Land the Plane result scales from 3/5 to 6/10 with dimension scores 6, 8, 8, 6 and the scoring explanation.

## GitHub backup — 2026-09-27

- Initialized the project as a Git repository on `main` and prepared the private `manishkurse/speech-coach` GitHub repository.
- Included application source, dependency lockfile, database migrations, seed content, and project plans. Excluded API keys, recordings, local databases, dependencies, generated output, and preview screenshots; scanned staged files for common secret patterns.

- Pushed the initial code to GitHub and renamed both the repository and local project folder to `speech-coach` at the user's request. Updated the origin remote and package name.

## Fly deployment preflight — blocked

- Requested order: deploy existing behavior to Fly.io and verify HTTPS phone recording, scoring, scorecard, and persistent private audio before any further scoring changes.
- No Fly CLI on PATH or in `~/.fly/bin`, no Fly config at `~/.fly/config.yml`, and no `FLY_API_TOKEN` / `FLY_ACCESS_TOKEN` in the current environment. Docker is also absent. No container or Fly configuration exists in the repository.
- Stopped at the account-access blocker as requested. No Fly resources were created, no secrets uploaded, and no scoring code changed. Task 2 evaluations and measurements were not run because Task 1 is unverified.
- Required from the founder: authenticated Fly.io access on this machine with permission to deploy to the intended organization. Install the official Fly CLI and complete `fly auth login`; do not paste tokens into chat. A physical-phone test is still needed for final acceptance.
- Deployment compatibility finding: the app uses Cloudflare D1/R2 bindings and relies on Sites-injected identity headers; its mock sign-in is localhost-only. Fly deployment requires a compatible runtime/storage setup and genuine authentication that validates identity before those headers are trusted. Local mock authentication cannot be exposed as production authentication. Preserve scoring behavior while resolving these hosting dependencies.

### Fly access restored; production sign-in pending

- Confirmed the installed Fly CLI authenticates as the founder and can access the `personal` organization. No Fly apps currently exist in that organization. The account-access blocker is resolved.
- Remaining required choice: production sign-in on Fly. Asked whether to use a private owner password login initially or GitHub OAuth (which requires an OAuth app). The existing Sites sign-in requires its dispatcher and cannot be used directly on Fly.
- No deployment resources created and no scoring changes made while this requirement is pending. Task 2 remains gated on hosted-flow acceptance.

### Fly owner-login deployment prepared

- User chose private owner login. Added a Fly-only signed-session gateway (Secure/HttpOnly/SameSite cookies, same-origin writes, rate limiting, client identity header stripping), container, Fly configuration, and persistent Worker runtime. The existing scoring source files and API logic are unchanged.
- Preserved the Cloudflare-compatible Worker build using pinned Miniflare/workerd on the container, with D1-compatible database and R2-compatible audio files persisted under `/data`. The internal runtime listens only on loopback; the gateway is the public entry point.
- Added an authenticated delete-all hosted-data path and linked it from the recording privacy disclosure for owner accounts. Existing individual recording deletion still works. Automatic volume snapshots are disabled in the initial deployment plan to avoid snapshot retention of deleted recordings.
- Prepared API and owner-session secrets in ignored local files. Owner password is available only in ignored `.owner-login.txt`; no secret is included in the container build context.
- Passed 16 existing tests, two gateway/session tests, typecheck, lint (three existing warnings), production build, and a synthetic direct-audio scoring loop in the Fly runtime locally. Confirmed exact audio bytes, transcript, and coaching survive a runtime restart, then verified delete-all on the isolated synthetic account.
- First app creation attempt reached Fly but failed because `speech-coach` is globally taken. No app was created. Subsequent volume/secrets commands against that unavailable name returned unauthorized and changed nothing.
- Automatic approval review rejected creation of the proposed substitute `speech-coach-manishkurse` because the alternate name was not explicitly authorized. Requested user approval for that exact app name and hostname; cloud work is paused pending the answer.
- Task 2 remains gated on Task 1 hosted-flow verification, including a physical-phone recording test. No five-run scoring consistency or cost/latency measurements have been claimed.

### Available Fly name approved — 2026-09-28

- User explicitly selected `speech-coach-mkurse`. Updated Fly app name, origin, and the ignored owner-credential URL accordingly. Continuing deployment with the locally tested runtime and unchanged scoring logic.

### Fly remote builder credential blocker — 2026-09-28

- Created the explicitly approved `speech-coach-mkurse` app in the founder's personal Fly organization. Created encrypted 1 GB volume `speech_data` in `sjc`; Fly reports `Encrypted: true` and scheduled snapshots disabled. Imported runtime secrets securely; values were not printed or committed.
- Committed and pushed tested deployment source as `2fd0e9c`. Fly configuration validation passed.
- `fly deploy --remote-only --ha=false --yes` failed before building an image: Depot builder initialization returned HTTP 401 Unauthorized and “Invalid token.” No application image or machine was deployed. Stopped at this credential blocker as requested; did not switch builder providers or modify scoring.
- Required next step: refresh the founder's Fly CLI login and retry the same deployment. If the same 401 persists while account login works, resolve remote-builder access with Fly support. The intended URL is `https://speech-coach-mkurse.fly.dev`, but it is not yet serving the app. The allocated volume and staged secrets remain present.
- Task 2 remains unstarted. Consistency numbers and five-rep cost/latency measurements are unavailable because Task 1 is not verified. Physical-phone acceptance remains pending after successful hosting.

### Fly retry and container TLS repair — 2026-09-28

- Retried the same remote builder successfully after the user's request. Image built and one machine launched at `https://speech-coach-mkurse.fly.dev`; health checks pass.
- Hosted synthetic smoke check passed private login, identity-spoof rejection, cross-origin write rejection, recording upload, and ranged playback. Transcription failed because the slim Linux runtime lacked trusted CA certificates. The disposable recording was deleted.
- Added the standard `ca-certificates` package to the runtime image so workerd can verify outbound HTTPS. Certificate verification remains enabled. No scoring source or prompt changed; redeploying before repeating the full pipeline and persistence checks.
- After the certificate repair, hosted transcription and direct-audio scoring passed. Browser verification exposed a separate asset-routing issue: compiled JavaScript returned 404, preventing hydration. Added authenticated static delivery for explicitly enumerated client files and extended the smoke check to verify every script's status and MIME type. No application routes, scoring logic, or prompt changed.

### Hosted pipeline verified; physical-phone acceptance pending — 2026-09-28

- Deployed commit `261e7c6` to `https://speech-coach-mkurse.fly.dev`. Gateway regression tests passed. Hosted smoke checks passed owner login, identity-spoof rejection, same-origin writes, all compiled browser scripts, upload, ranged playback, transcription, direct audio coaching, and scorecard page. CUA verified hydrated recording history and the actual saved scorecard; saved ignored preview `fly-scorecard-preview.png`.
- Restarted machine `850e45b4492568` after scoring completed. Verified exact synthetic audio bytes, saved transcript, and completed coaching persisted. Deleted both disposable hosted test recordings and verified the retained recording's audio now returns 404. No personal localhost recording was uploaded or modified.
- Encrypted volume remains mounted at `/data`; runtime secrets are in Fly's secret store. Local dev flow is unchanged, with separate local data. Owner password remains in ignored `.owner-login.txt`. Working individual deletion is verified on Fly; delete-all was verified in the isolated local host integration run.
- Requested a physical-phone test: owner sign-in, HTTPS microphone permission, focused recording, and visible scorecard. This cannot be proven by synthetic API calls or desktop browser tests. Task 2 remains gated until that check passes; no consistency eval or five-rep cost/latency measurements have been run yet.

### Phone acceptance fixes — 2026-09-28

- User verified login and recording, but reported coaching failure and a broken Assessment/Profile link. Logs show OpenAI HTTP 500 `model_error` on the direct audio step, not a credentials or quota failure.
- Reproduced the navigation failure in the hosted browser: Vinext client link handling throws a function error. Direct `/assessment` loads successfully. Replaced the two workspace screens' client-router links with standard anchors; destinations and styling are unchanged.
- Added bounded retry handling for temporary 500/502/503/504 model responses, with unchanged request input and shared timeout. No retries for invalid input, authentication, permission, or API-limit responses. Applied to drill and detailed-assessment model calls; no prompts, rubric, or models changed. Added tests for temporary recovery, retry limits, access/quota errors, and aborts.
- All 19 unit tests, typecheck, lint (three existing warnings), and production build pass. An 80-second synthetic hosted clip reproduced the coaching error; the simpler direct provider test succeeded. Continuing diagnosis and hosted verification before claiming the phone flow is fixed. The user's recording is untouched.
- Exact synthetic 80-second audio request also succeeded directly against OpenAI over HTTP/1. This establishes that the model accepts the clip and unchanged prompt; it does not establish why the hosted call failed or that retries resolve it.
- Committed fixes as `424c404`. Redeployment failed before building: Fly's Depot builder again returned HTTP 401 Unauthorized after a builder health timeout. Stopped at the credential/access blocker as instructed; did not switch builders. The hosted app still runs the previous code and both reported issues remain unverified. Refresh Fly CLI login/access before retrying. The GitHub push stalled without an acknowledgement and was interrupted; verify and retry the normal push when access recovers.
- One clearly labeled disposable 80-second synthetic recording remains on the hosted account for further diagnosis, with its ID in ignored `app/.sites-runtime/phone-fix-test.json`. Remove only that synthetic recording after verification; never delete or resubmit the user's recording without authorization. Task 2 remains gated.

### Phone acceptance repair deployed — 2026-10-01

- User refreshed Fly CLI login successfully. Pushed the two pending commits to private GitHub `main` and deployed them from Git to `speech-coach-mkurse.fly.dev`; the remote image built and the machine health check passed.
- Verified in the hosted browser that the Drills navigation link opens Assessment/Profile and renders the goals and assessment page. Saved an ignored screenshot as `fly-assessment-navigation-preview.png`.
- Retried coaching for the explicitly disposable 80-second synthetic recording through the deployed host; it completed and returned a scorecard. Removed only that synthetic recording and confirmed its audio URL returns 404.
- Opened the user's already-saved failed phone recording in the hosted browser and selected its existing "Get coaching for this rep" action. Coaching completed, saved a scorecard, and showed 8/10 for First Three Words. The user's recording was not deleted or modified. Saved an ignored scorecard screenshot as `fly-phone-coaching-preview.png`.

## Scoring evidence audit — 2026-10-01

- Found that the drill parser discarded a Structure, Language, or Substance score whenever the model's quote was absent or not an exact transcript substring, even when it retained qualitative feedback. Changed the parser to preserve valid 1–10 ratings, suppress unverified quotes, and mark those scores provisional. Actual model-null ratings and missing source material remain unscored. Older saved results are labeled as older results because discarded numeric ratings cannot be reconstructed.
- Moved the direct-audio and written scoring instructions into a versioned source file. New scored reps retain the prompt version in their saved result; rubric version increments to `drill-5-score10`.
- Ran five independent full-pipeline synthetic recordings with the revised prompt. Headline scores ranged 5–6 (mean 5.60); Structure 5–8 (mean 6.00), Language 6–8 (mean 7.40), Substance 6–7 (mean 6.80), Delivery 4–6 (mean 5.00). Full values and population variances are in `evals/consistency-2026-10-02.md`. All disposable recordings were deleted.
- Tried a tighter rubric in a separate five-run comparison; variation increased, so it was not adopted. Its results remain in `evals/consistency-2026-10-02-v3.md`. The fixed-clip test measures repeatability, not correctness against an expert reference. Human-rated representative recordings are still needed for calibration. Local tests, typecheck, lint, and build passed before the comparison; final verification and deployment are pending.
- Committed and pushed `d9f4d37` to the private GitHub repository, then deployed that commit to Fly. The new image built and the machine passed its HTTP health check. In the hosted browser, the existing Emphasis Map scorecard now labels the missing Structure and Language values “Unscored (older result)” while retaining their original feedback and scores in the other dimensions.
- The disposable hosted API smoke run could not complete because this computer's direct HTTPS connection timed out before receiving a response. The hosted browser loaded the page and saved scorecard, and the full revised audio pipeline passed five times in local development. A hosted scoring pass under this exact image remains unverified until direct network access recovers or a user records a new drill answer.
- The prior HTTP 500 may have been transient; this successful run does not prove a root cause or guarantee future provider availability. The app now retries only temporary 500/502/503/504 responses within the existing timeout. Waiting for the user to confirm the scorecard and Assessment/Profile both display on the physical phone before starting Task 2.

### Missing dimension scores investigated — 2026-10-01

- User shared an Emphasis Map scorecard with Structure and Language marked "Not assessed" despite written notes. Read-only inspection of that saved result found both scores null and no verified transcript excerpt. Substance had a verified quote and a 7/10 score; Delivery had an audio-based 6/10 score.
- `readDrillFeedback` intentionally nulls content scores unless the model supplies a 3+ character quote that exactly matches the transcript (case-insensitive). It keeps the model's note even when the score is removed. The raw unvalidated model output is not saved, so the historical result cannot distinguish a model-chosen null from a quote that failed validation. This is a misleading presentation of evidence validation, not proof that those speaking dimensions were unassessable. Logged a scoring-review item in `plan.md`; no score was invented or changed.
