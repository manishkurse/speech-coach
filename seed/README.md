# Seed Data for Voice Coach

These files are the coaching content the app loads at seed time. They are the source of truth for coaching content; they should be editable without code changes.

## Files

- **drills.json**: the nine practice drills. Each has an id, instructions, success criteria, tags, and mode (audio or video). The drill bank in the app is built from this file. Video-mode drills are for a later video feature; the audio MVP uses the seven audio drills.
- **detector-patterns.json**: five pattern groups the analysis pipeline must detect: warm-up reflex (first three words), connective run-ons, qualifiers (with rewrite examples), validation-seeking closers, audible bridges. The deterministic feature extractors implement these as pattern lists; the LLM judge uses the replacement behaviors when scoring and when writing model answers.
- **prompts.json**: default topic banks (executive prompts, AI/PM prompts). Drill prompts are drawn from the user's active topics; these are the out-of-the-box set.

## How to use

1. Load all three files at seed/startup into the drill bank, detector config, and prompt bank.
2. When the LLM judge scores a rep or writes a model answer, include the relevant replacement behaviors from detector-patterns.json in its instructions so feedback follows the same rubric.
3. Keep the JSON files as the editable source of truth. Content updates should never require code changes.
