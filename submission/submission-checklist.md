# Submission readiness - checked 29 November 2026

Deadline provided by the organiser: 30 November, 11:59 pm. The supplied requirements do not specify a time zone. Submit once only after all required links pass review.

## Required 1: public GitHub code
- [x] Authored application code exceeds 300 physical JavaScript lines across web/lib/worker/scripts (336 at this review); HTML/CSS, language packs and tests are additional. Organisers determine eligibility and authorship.
- [x] Dockerfile and docker-compose.yml added. One command: `docker compose up --build`.
- [x] Compose exposes port 3000:3000 and runs the AccessSaathi server on 0.0.0.0.
- [x] .env.example included with optional placeholder values; .env is not required.
- [x] Clean-copy Node startup checked with no .env or secret variables: main screen and sample assets served, live AI reports false.
- [x] 32 automated tests passed.
- [x] Docker Compose built and started successfully on Apple silicon. Container healthy; port 3000 serves the main screen (HTTP 200), no API key present, live AI false. Main screen and sample selector verified in browser.
- [x] Published public code: https://github.com/sowmyamoni2021/accesssaathi . A fresh public clone built and started with Docker; healthy on port 3000, HTTP 200, no API key or .env file present. All 32 tests passed after the documented build step.

## Required 2: YouTube demo
- [x] Updated 2:45 demo-script.md, visibly using actual Wispr Flow and the bill-to-SMS task.
- [ ] Record with system audio on a compatible device. A script is not a video.
- [ ] Upload public or unlisted, verify duration <= 3 minutes, open link signed out.

## Required 3: pitch PDF
- [x] AccessSaathi-visual-pitch.pdf regenerated as 12 visual slides, with key points as selectable text on every page.
- [x] Problem, solution, initial users, historical audience-size context, dependencies, cost/outage fallbacks and launch plan covered.
- [x] Historical 4.8 million blindness estimate attributed to the national survey (PLOS ONE 2022, doi:10.1371/journal.pone.0271736); not presented as current TAM or validated customer demand.
- [x] Full deck rendered and visually reviewed; launch slide spacing repaired.
- [ ] Owner's final content review. The PDF is delivered separately in the submission pack; it is not required for Docker startup.

## Optional live link
https://accesssaathi-bharat.sowmyamoni.chatgpt.site/
Public fictional samples work without API keys. Hosted custom-document AI needs an optional server-side key. Matching device speech voices and external Wispr Flow remain device dependencies.

## Final submission gate
1. Confirm public GitHub URL opens signed out and Docker starts the app from a fresh clone without keys.
2. Confirm YouTube URL opens signed out and shows the working voice task under 3 minutes.
3. Attach the final visual PDF, not the older text-only pitch.
4. Review the form and all three required deliverables; then submit once before the deadline.
