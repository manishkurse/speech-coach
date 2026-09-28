# Voice Coach: Project Plan

## Vision

A personal voice coach that makes you excellent at executive verbal communication. It finds the gaps in how you speak, then works with you rep by rep until the gaps close. Think of it as a fitness app for speaking: baseline measurement, a training plan, short daily workouts, and a score that proves you are improving.

## The Problem It Solves

Smart people with racing minds speak the way they think: long tangled sentences, hedging, fillers, no pauses. Listeners without the same context get lost. The fix is not thinking slower, it is training delivery until clarity becomes automatic. That training needs reps, measurement, and feedback, which is what this app provides.

## MVP User Journey

1. **Sign in.** Simple auth. The app is personal, so progress must persist per user.
2. **Declare known gaps.** Onboarding asks: what do you already know is weak? (fillers, pace, long sentences, monotone, hedging, weak closings, etc.)
3. **Baseline recording.** The user records a 60 to 90 second impromptu answer. The system transcribes it, extracts delivery metrics, and produces a gap profile: the full set of known weaknesses, combining self-reported gaps with measured ones.
4. **Training plan.** From the gap profile, the app generates a plan: which gaps to attack first, in what order, with what drills. One gap at a time, weakest first.
5. **Daily drill loop.** The coach presents a short prompt. The user taps the mic, speaks for 30 to 90 seconds, and gets an assessment within seconds: a score, the single most important fix, and a model answer showing how a strong executive would have delivered the same content succinctly. Some prompts need multiple reps before the gap is considered closed for that drill.
6. **Score tracking.** Every rep produces a score. A dashboard chart shows scores over time, per dimension and overall.
7. **Periodic comprehensive assessment.** Every couple of weeks (configurable), the user repeats the baseline-style assessment. Same format, so scores are comparable. This is the honest measure of progress.
8. **Success definition.** The user succeeds when the overall eval score improves over a sustained period and then holds above a target threshold. Improvement plus maintenance, not a one-time spike.

## Topics

- Default topic bank ships with the app: general communication topics, leadership scenarios, explaining complex ideas simply.
- Users can add topics of interest (their industry, their role, their hobbies). Drill prompts are generated from the active topic set so practice stays relevant.

## Platforms

- Web application first, responsive so it works on phone and desktop browsers.
- Voice is the core interaction: a prominent mic control, one tap to record, clear recording state, playback of your own reps.
- Later (not MVP): coach feedback delivered as voice via TTS, so a user can run drills and hear coaching while driving. The architecture should keep this path open (structured coach feedback that can be rendered as text or speech).

## Coaching Methodology (encode this in the product)

- **One fix per rep.** Never a laundry list. The single highest-leverage fix, stated plainly.
- **Short reps.** 30 to 90 seconds of speaking. Frequency beats duration.
- **Three clean reps retire a drill.** A gap is closed for a drill after three consecutive reps above the target score.
- **Conclusion first.** The coach models and rewards: state the point in one short sentence, then support it.
- **Score delivery, not just content.** The transcript matters, but so do pauses, pace, fillers, and vocal variety. The app must analyze the audio itself, not just the words.

## Assessment Dimensions

Every rep is scored on four dimension groups. Each dimension gets its own score and trend line. The coach surfaces only the single weakest dimension as the fix for that rep, but all of them are tracked on the dashboard.

### 1. Structure
- Conclusion first: the decision or recommendation lands in the first sentence, justification follows. Never bury the lede.
- One idea per sentence: short declarative sentences, punched periods.
- Strong open and close: opens with the point, closes with the ask, the decision, or the takeaway. No trailing off.
- Brevity: lands the plane. Respects the listener's time.

### 2. Language
- Filler words: um, uh, like, you know. Counted and trended over time.
- Throat-clearing openers: "so yeah," "well," "I think" at the start of sentences. Flagged per sentence.
- Hedging: "maybe we could possibly consider" becomes "we should." Hedging phrases detected and counted.
- Declarative language: statements, not questions. No "does that make sense?" used as a crutch.

### 3. Substance
- Command of the topic: speaks with real understanding, not vague generalities.
- Specifics over abstractions: numbers, names, examples, tradeoffs named explicitly.
- Stakes framed: the "so what" is explicit. Why this matters and to whom.

### 4. Delivery (from the audio itself, not just the transcript)
- Pace: measured and steady, not rushed. Words per minute in a target band, with variation for emphasis.
- Pauses: deliberate pauses after key points. The 2-second stop between sentences.
- Vocal variety: pitch and energy move across the rep. Monotone flagged.
- Word stress: the right words get the emphasis (the decision, the number, the contrast). Advanced: align the transcript with prosody to check stress placement.
- Confident endings: pitch falls at the end of statements (declarative) instead of rising (uptalk). Volume stays steady, no fading out at the ends of sentences.

### Model answer
After each rep, the coach shows how a strong executive would have delivered the same content: a rewritten version of the user's own answer, keeping their points but with executive structure and language. This is the highest-leverage feedback format because it is their thinking, upgraded, not a generic sample answer.

## Coaching Content: Captured Learnings

Seed content from real coaching practice. Ships in the drill bank, the detector patterns, and the model-answer rewriter from day one.

### Detector patterns (from observed speech)
1. Warm-up reflex: "yeah, uh...", "yeah yeah...", "so, um..." at answer onset. Flag the first three words of every rep. Replacement: deliberate silence, then open directly with the thesis.
2. Connective run-ons: "and so...", "and then...", "and what that means is..." linking what should be separate sentences.
3. Qualifiers: "I think," "I guess," "maybe," "kind of," "I don't know," "we could maybe." Allowed only for genuine uncertainty. Rewrite examples: "I think we should check that" becomes "Let's verify that." "Maybe we can do X" becomes "The next step is X."
4. Validation-seeking closers: "right?", "does that make sense?", trailing "yeah" after the point already landed.
5. Audible bridges while word-searching: "uh," "um" filling what should be silent pauses.

### Drill bank (seed with these nine proven drills)
1. First Three Words: open with a noun, verb, or number. No yeah/so/well. Silent breath first.
2. The 2-Second Stop: punch the period, one idea per sentence, 2-second pause after every 2-3 sentences.
3. Emphasis Map: mark the 3-5 words that must land; slow down 15-20 percent on them with a micro-pause before each.
4. Silent Word Search: when hunting for a word, hold a silent pause. No audible bridges.
5. Qualifier Rewrite: transcribe the softened phrases, rewrite each as declarative, re-record.
6. Land the Plane: end with one declarative sentence, close mouth, two seconds of silence.
7. Synthesis Handoff: one synthesis sentence naming the prior point, then a targeted question. For meeting and facilitation scenarios.
8. Gesture Bracketing: video mode (later). Hands visible, physically bracket options.
9. Open-Face Pause: video mode (later). Thinking pauses with eyes gently open and relaxed brow; emphasis from voice, not face.

### Practice methodology (encode in the product loop)
- Chunk reps: practice in 20 to 30 second chunks. The full run is the performance, done after chunks are clean.
- Three clean reps retire a drill.
- One fix per rep, scored on one mechanic at a time.
- Daily scorecard: binary checks per mechanic (opening clean, thesis first, periods punched, pauses held, emphasis audible, qualifiers declarative, landing clean).
- Monthly calibration: save a representative clip and compare against the prior month on fillers, sentence length, pauses, and emphasis.

### Product principle: preserve warmth
Baseline strengths to protect: conversational naturalness, warmth, composure. The goal is sharper authority, not stiffness. The coach must never overcorrect into performative or robotic delivery. Model answers should sound like the user on their best day, not like a different person.

### Default prompt bank (seed topics)
Executive prompts: "What problem does this product solve?", "Why is this the right strategy now?", "What tradeoff are you making?", "What would you stop doing?", "What did you learn from the data?", "Why should leadership fund this?", "Where is the risk highest?", "What is your recommendation?", "What would change your mind?", "What is the difference between an unguided agent and a planned implementation flow?"

## The Coach as an AI Agent

The coach is not a pipeline of independent steps. It is an AI agent that maintains a model of the user and acts on it.

**The loop.** Every interaction runs perceive, reason, act:
- Perceive: ingest the rep (audio, transcript with timestamps, deterministic features, prosody).
- Reason: consult the user model (gap profile, plan state, rep history, what feedback was already given), decide what this rep means for progress.
- Act: score the rep, select the single fix, generate the model answer, choose the next prompt, update the plan.

**Tools the agent uses:**
- Transcription with word timestamps
- Deterministic feature extractors (rate, fillers, pauses, sentence stats, qualifier counts)
- Prosody analysis (pitch contour, energy, stress)
- Drill bank retrieval (by gap type and topic)
- User memory (gap profile, score history, plan state)

**State the agent maintains:**
- Gap profile: each known gap with evidence and severity
- Plan: ordered gaps, current drill, reps completed per drill
- Score history per dimension
- Feedback history: never repeat the same fix twice in a row; escalate or rotate

**Traces.** Every rep produces a full trace: inputs, tool calls and their outputs, the agent's reasoning, scores, and the feedback delivered. Traces are the debugging and eval substrate and must be inspectable per rep.

**Why this matters for evals:** the LLM's assessments are subjective judgments. They must be calibrated the way a human coach would be calibrated, not just unit-tested like a function.

## Functional Requirements

### Audio pipeline
- Browser-based recording (MediaRecorder API or equivalent), with clear UX for start/stop/rerecord.
- Transcription with word-level timestamps (needed for pause detection and speech rate).
- Audio feature extraction: speech rate (words per minute), pause locations and durations, filler word counts (um, uh, like, you know, etc.), hedging phrase detection, sentence length distribution, repetition detection.
- Prosody analysis for delivery scoring: pitch contour across the rep (declarative fall vs uptalk at sentence ends), energy variation (monotone detection), volume steadiness, and word-level stress alignment where feasible. Start with heuristics (end-of-sentence pitch direction, energy variance); refine with the golden clip set.
- Store audio files with references from session records. Privacy: user owns their audio; define retention and deletion clearly.

### Analysis and scoring
- Deterministic metrics computed from transcript + timestamps (rate, fillers, pauses, sentence length).
- LLM-based qualitative scoring for dimensions that need judgment: clarity, structure, declarative vs hedging language, strength of opening and closing. Use structured output (JSON) with per-dimension scores and a one-fix recommendation.
- Overall rep score: weighted blend of deterministic metrics and qualitative scores. Weights should be configurable, not hardcoded magic numbers.
- Baseline and periodic assessments use the same rubric so scores are comparable over time.

### Gap profile and planning
- Gap profile = union of self-reported gaps and measured gaps, each with evidence (example reps, metric values).
- Plan generator: orders gaps by severity and by prerequisite (e.g., sentence structure before vocal variety), assigns drills from the drill bank.
- Drill bank: prompt templates tagged by gap type and topic. Seed with the nine proven drills and the executive prompt bank under Coaching Content. Prompts should also be generatable so the bank never runs dry.

### Dashboard
- Score over time (overall + per dimension), rep history with playback, gap profile view with progress per gap, streaks.
- Simple and motivating. This is a fitness app, not an analytics suite.

## Non-Functional Requirements

- **Latency:** assessment returned within seconds of stopping a recording. If the full analysis is slow, return fast metrics first and stream the qualitative scoring.
- **Privacy:** audio and transcripts are sensitive. Default to private per-user storage, clear deletion, no training on user data without explicit opt-in.
- **Cost awareness:** transcription + LLM scoring per rep has a unit cost. Design the pipeline so a daily user costs cents, not dollars. Cache aggressively, use small models where judgment is not needed.
- **Reliability:** a failed transcription or scoring call must never lose the user's recording. Retry with the audio intact.

## Suggested Technical Approach

Codex has latitude here; these are starting points, not mandates.

- **Frontend:** responsive web app (React/Next.js or similar). Must work well on mobile Safari/Chrome for the mic.
- **Backend:** API service handling uploads, orchestration of the analysis pipeline, plan generation, and scoring.
- **Transcription:** Whisper API or self-hosted Whisper. Word timestamps required.
- **LLM scoring:** structured-output calls for qualitative dimensions; keep prompts versioned so scoring changes are diffable.
- **Storage:** relational DB for users, sessions, reps, scores, gap profiles, plans (Postgres or SQLite to start); object storage or local disk for audio.
- **Background jobs:** for periodic assessments reminders and any async analysis.

## Eval Strategy (the app must eval itself)

### Deterministic checks
- **Metric unit tests:** synthetic transcripts with known filler counts, pause patterns, and sentence lengths; assert the deterministic metrics compute correctly.
- **Longitudinal sanity:** a user's scores should be stable when their speaking is stable. If scores swing wildly rep to rep on similar performance, the rubric is too noisy.

### Calibrating the judge (LLM scoring evals)
The core eval problem: the coach is an LLM making subjective judgments about speaking quality. Calibrate it like you would calibrate a human coach.
- **Human-labeled reference set:** 30 to 50 clips scored by a skilled human coach on every dimension. The agent's scores must agree within tolerance (target: correlation above 0.8 per dimension; exact agreement within 1 point on a 10-point scale for at least 80 percent of clips). This is the primary eval. The founder is the first labeler: record and score your own clips across the flaw spectrum before recruiting others.
- **Fix selection accuracy:** for each reference clip, the human labels the single highest-leverage fix. The agent's chosen fix must match. A coach that scores well but coaches the wrong thing is a failed coach.
- **Model answer faithfulness:** the rewritten model answer must preserve the user's actual points (no invented content) while demonstrating executive structure. Eval by entailment check plus human spot rating.
- **Content/delivery separation:** adversarial clips, confident delivery with empty content, and hesitant delivery with strong content. The agent must score delivery and substance independently, not let one contaminate the other.
- **Dimension independence:** scores across dimensions should not collapse into a single halo. Check inter-dimension correlation on the reference set and investigate pairs above 0.9.
- **Consistency:** the same clip scored five times must land within a tight band. Track variance per dimension over time and alert on drift.
- **Regression discipline:** every prompt or rubric change runs the full reference set before shipping. No dimension may regress without explicit sign-off. Prompts are versioned and diffable.

## MVP Milestones

- **M1: Record and measure.** Sign in, record, transcribe with timestamps, show deterministic metrics (wpm, fillers, pauses, sentence stats). No coaching yet.
- **M2: Baseline and gap profile.** Self-reported gaps + baseline recording → gap profile UI.
- **M3: Drill loop.** Prompt → record → assess (score + one fix) → rep history. The core loop working end to end.
- **M4: Plan and progress.** Plan generation from gap profile, dashboard with score chart, topic selection.
- **M5: Comprehensive assessments.** Periodic full assessment, comparability with baseline, success/maintenance tracking.
- **Later:** TTS coach voice, native mobile wrapper, social/accountability features, shared drill packs.

## Open Questions

- Auth provider vs local-first with optional sync?
- Where does audio live: local device, backend storage, or user choice?
- Should the first version support real-time feedback during recording, or only post-rep assessment? (Recommendation: post-rep first.)
- What is the target cost per rep, and does that constrain model choice?
- How are topics generated: curated bank only, user-added only, or LLM-generated from a seed list?
