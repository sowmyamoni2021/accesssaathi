# AccessSaathi
Your paperwork, read out and explained, in your language.

A mobile-first voice-led document companion for blind and low-vision Indians. Wispr Flow is the only speech-input path. Replies use the browser/device's speech synthesis; no Sarvam key is required.

## Start with Docker (submission)

1. Install Docker with Docker Compose.
2. Run `docker compose up --build` from this directory.
3. Open **http://localhost:3000**. The AccessSaathi main screen loads without a `.env` file or API keys.
4. Complete setup, choose **Try sample documents**, and select the electricity bill. Hindi, Tamil and English sample answers work without keys.
5. Stop with `docker compose down`.

Wispr Flow is installed on the user's device, outside Docker. Device speech voices also remain browser/OS dependencies. Typed input is available for judge startup checks. Optional custom-document AI can be enabled by exporting `OPENAI_API_KEY` before starting Compose, or copying `.env.example` to `.env` and setting it there. Missing keys are reported honestly by the app; they do not prevent startup.

## Run without secret keys
1. Install Node.js 20 or later (Node 24 tested).
2. From this directory run `node scripts/dev.mjs`.
3. Open http://localhost:4173 and complete setup.
4. Choose **Try sample documents**. Fictional electricity bill, pension letter and scam SMS work in Hindi, Tamil and English without any API key. Sample answers are authored fixtures and clearly labeled.
5. Dictate with Wispr Flow, or type. The question submits after 1.5 seconds of unchanged text, or Enter. Shift+Enter adds a line; Escape cancels the pending submission.

No npm install is required. Optional commands are also available as npm scripts if npm is installed.

## Live document understanding
Set `OPENAI_API_KEY` in an ignored `.env.local` at this project root or its parent. Never commit it. Optional `OPENAI_MODEL` defaults to `gpt-4.1-mini`. Restart the server. Custom PDFs (including scanned PDFs), JPG/PNG/WEBP images and pasted text are sent server-side to the OpenAI Responses API. Maximum file size is 6 MB; use short documents for the demo. `store:false` is requested. The app does not persist documents to a database; upstream provider retention policies still apply. Only preferences are stored in browser localStorage.

For hosting, configure the same secret in the hosting provider, not the client or manifest. A local key is not automatically available to a cloud deployment. HTTPS is required for a phone's camera. The public version can still run the complete synthetic sample flow without a hosted key.

## Voice setup
- iPhone: enable and select Wispr Flow's keyboard.
- Android: configure Flow's floating bubble and required permissions, alongside the existing keyboard; select the language and save.
- Select Tamil or Hinglish explicitly in Flow. Hindi can be recognized automatically on supported platforms. Android has no Auto-detect menu entry and needs a language selected.
- Install a device TTS voice for Hindi/Tamil if the app reports it missing. Voice availability and playback restrictions differ by device/browser. Use **Settings → Test this language’s voice**. Speech is not silently replaced with a different language.
- The app does not record microphone audio or run speech recognition. Typed, pasted, and burst text are only input heuristics. Wispr provenance cannot be verified by a normal webpage.

## Features and boundaries
- Camera with local sharpness/stability heuristic, spoken positioning hints, automatic capture and manual Capture now. Real phone camera framing and blind-user usability remain unvalidated.
- PDF/image upload; pasted SMS; large answer; light/dark themes; large text; repeat/stop/speed commands; English translations and structured judge diagnostics.
- Hindi and Tamil starter packs plus English/Kannada/Telugu/Malayalam/Bengali/Marathi beta packs. Additional Wispr language availability must be checked on the demo device. Primary interface, setup and Wispr Flow help are translated across all eight listed languages. Beta languages require live AI for generated explanations; no dialect coverage is claimed.
- Sharing is a two-step prepare/confirm flow. No contacts are connected, no payment is executed, no SMS is sent automatically. The user chooses app and recipient through native sharing options.
- Unknown amounts/dates remain unknown. AI confidence is an uncalibrated self-assessment, not a probability. Scam signals require independent verification.
- Rate limiting is best effort per Worker isolate/IP, not a durable global quota. Configure provider spending limits before a broad public launch.
- Document text is treated as untrusted input in the server instructions. Model mistakes remain possible; this is a prototype.

## Checks
`node scripts/build.mjs`

`node --test tests/*.test.mjs`

`node scripts/validate-artifact.mjs`

Tests cover command boundaries, language switching, amount/date preservation, ambiguous language terms, confirmation, no-key startup, cross-origin rejection, and the PDF API request contract. Browser checks covered sample reading, Tamil input, cancellation and theme changes. Device voices Vani (ta-IN) and Rishi (en-IN) were reported on the test Mac. This is not evidence of Android/iPhone voice availability or a completed screen-reader audit.

## Layout
`web/` interface and synthetic fixtures; `packs/` language JSON; `lib/core.js` local command/sample logic; `worker/index.js` server-side document route; `scripts/` dependency-free development/build; `tests/` meaningful pipeline checks; `submission/` demo and pitch material.

## Primary technical sources
- https://docs.wisprflow.ai/articles/3191899797
- https://docs.wisprflow.ai/articles/8858845757
- https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices
- https://developers.openai.com/api/docs/guides/file-inputs
- https://developers.openai.com/api/docs/models/gpt-4.1-mini

These describe dependencies; they do not validate AccessSaathi with customers.

## Voice input help
The question area includes a translated **How voice input works** guide. Flow is a separate app: desktop shortcut, iPhone keyboard or Android bubble inserts text into the question box. Selecting the interface language does not change Flow settings; choose the spoken language in Flow itself. No Wispr dictation API, microphone recording or separate recognition path is implemented.

## Voice-led bill task
Adding a document now announces readiness rather than automatically reading a summary. The recognized request is read back (sensitive OTP/PIN/password terms suppress verbatim readback), followed by the targeted answer. Unrecognized offline sample requests ask for clarification.

With the electricity sample loaded, dictate: "Yes, I will ask Ravi my son to pay." AccessSaathi offers a call or SMS reminder. Configure Ravi's actual number in Settings first; it is stored only in this browser. A voice choice prepares the phone action and announces it. `tel:` hands off to the dialer; `sms:` prepares an SMS with amount, date and a link to the fictional bill PDF. Phone/browser support varies; a large fallback link and Copy prepared SMS remain available. The device requires final confirmation. Opening a composer is not proof of message delivery or a connected call. Native file sharing is available through the Share bill copy button on supported phones; it requires a user gesture and recipient selection. Personal uploaded files are never made public to create a link.

The **Speak with Wispr Flow** control prepares the text field and speaks setup guidance. It does not launch, embed or imitate Flow recording. Users start Flow through its external shortcut, keyboard or bubble.

## Spoken reply-language selection
Dictate “Speak in Tamil”, “हिंदी में बोलो”, “Speak in English”, or another supported language command through Wispr Flow. The selection is confirmed aloud in that language and persists on the device. An explicit reply language overrides the question language; “switch to auto” restores per-question detection. Matching device speech voices are still required.
