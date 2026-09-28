# Voice Coach

A personal web practice space for impromptu meeting answers. Drills is the main recording workspace: choose a General assessment answer or a focused speaking drill. Assessment / Profile holds saved goals and the detailed review of general recordings. Focused drills give one fix and a model answer after each rep. The interface uses Blue & Iris.

- `plan.md`: living product scope and decisions.
- `progress.md`: completed work, checks, limitations, and next steps.
- `PROJECT_PLAN.md`: original proposal.
- `app/`: application and its setup instructions.

## Run locally

From `app/`, run `npm run dev` and open the printed localhost URL. Dependencies and the initial local database are already set up on this computer. The ignored `app/.env.local` contains the securely created `OPENAI_API_KEY`; do not share or commit it.

Local development simulates sign-in as “Seedy.” It is not production authentication. Audio and account data in local development live under `app/.wrangler/state/` and are not deployed or synchronized to the hosted account.

## Current delivery status

The local M1 and M2 application and a deployable build are ready. Private hosting is not live. The Sites publishing helper package became unavailable in this environment during setup; the existing registered Site ID remains in `app/.openai/hosting.json`. Restore the Sites tooling, configure a server-side secret securely for that same Site, and deploy before claiming cross-device access is complete. Do not register another Site or expose the local development server publicly.

## Source control

The code and project notes are backed up in the private GitHub repository [manishkurse/speech-coach](https://github.com/manishkurse/speech-coach). Secrets, recordings, local databases, dependencies, build output, and preview screenshots are excluded. GitHub stores the code; the app still runs locally.

## Fly.io deployment

The Fly-only container runs the existing Worker build behind a private owner password login. Database and audio files persist under `/data` on one encrypted Fly volume. Local development still uses `npm run dev` and its original localhost sign-in and storage. See [deployment instructions](app/deploy/README.md). The initial hosted deployment is pending approval of an available Fly app name and verification.
