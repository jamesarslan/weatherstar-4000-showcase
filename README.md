# WeatherStar 4000 — Local on the 8s (Built Fully Locally)

A zero-dependency, vanilla HTML/CSS/JS recreation of a 1990s Weather Channel **WeatherStar 4000 / "Local on the 8s"** CRT cable broadcast — built entirely locally with **[Agent Workbench](https://github.com/jamesarslan/local-agent-workbench)**, **OMP**, and **Qwen 3.8 27B (`UD-Q4_K_XL`) + Pi LoRA + MTP** (zero cloud API calls), then extended and verified through an automated **Agent Workbench Software Factory** loop.

## Live Walkthrough Demos

### WeatherStar 4000 CRT Broadcast (`'r'` Radar Shortcut Added by Software Factory)

![WeatherStar 4000 animated CRT broadcast demo](proofs/weatherstar-demo.gif)

*HD video (H.264 MP4, 500 KB — ready for websites / `<video>` / social): [`proofs/weatherstar-demo.mp4`](proofs/weatherstar-demo.mp4)*

### Agent Workbench Software Factory (Canvas Editor + 2.5D Animated Floor Watcher)

![Agent Workbench Software Factory Canvas Editor and 2.5D Floor walkthrough](proofs/factory-walkthrough.gif)

*HD video (H.264 MP4, 688 KB — ready for websites / `<video>` / social): [`proofs/factory-walkthrough.mp4`](proofs/factory-walkthrough.mp4)*

---

## Visual Proof — App Screenshots

| Current Conditions | Local Forecast Teleprompter |
| --- | --- |
| ![Current Conditions CRT broadcast](proofs/01-current-conditions.png) | ![Local Forecast scrolling teleprompter](proofs/02-forecast-slide.png) |

| 5-Day Extended Outlook | Regional Radar (Factory `'r'` Shortcut) |
| --- | --- |
| ![5-Day Extended Outlook](proofs/03-outlook-5day.png) | ![Regional Radar after Factory R shortcut](proofs/05-after-factory-r-shortcut.png) |

| Settings Drawer |
| --- |
| ![Settings drawer with CRT, audio, and location controls](proofs/04-settings-drawer.png) |

---

## Step-by-Step Guide: Exact Agent Workbench & Software Factory Setup

Follow these exact steps to recreate the local model, coding-agent, and Software Factory setup on your own machine using [Agent Workbench](https://github.com/jamesarslan/local-agent-workbench).

### Step 1 — Serve the Local Model + LoRA + MTP

In Agent Workbench → **Launch** (or **Settings → Model library**):

- **Engine**: Managed `llama.cpp`
- **Model**: `Qwen3.8-27B-UD-Q4_K_XL.gguf`
- **LoRA adapter**: `Qwen3.8-27B-pi-lora-F16.gguf`
- **Speculative decoding**: `--spec-type draft-mtp` (Multi-Token Prediction)
- **Context window**: `128K` tokens (use the inline `Context:` preset bar on **Launch** or **Model library**, with FP8 KV cache quantization enabled)
- **Agent CLI**: `OMP` (verify up to date via `omp update` or **Settings → Setup**)

### Step 2 — Configure Project Folder & Native Browser Plugin

1. Clone this repository and open it via the project folder switcher in Agent Workbench's header.
2. Open **Project setup → MCP tools** (or **Settings → Plugins**):
   - Enable the built-in **`workbench-browser`** native CDP plugin for fast headless Chromium DOM snapshots (`snapshot_dom`, ~22.9 ms) and visual screenshot proof.

### Step 3 — Attach Gmail (App Password) to Test Live Incoming-Mail Triggers

You can connect your own Gmail inbox in ~60 seconds to test the mail-triggered Software Factory live without exposing your password in any file (Agent Workbench stores the App Password strictly in your OS credential vault):

1. **Create a Google App Password**:
   - Ensure 2-Step Verification is enabled on your Google account, then open **Google Account → Security → App passwords** and generate a 16-character App Password labeled `Agent Workbench`.
2. **Add the IMAP account in Agent Workbench**:
   - Open **Settings → Plugins → Email (IMAP)** and click **Add account**.
   - Fill in:
     - **Label**: `gmail`
     - **Host**: `imap.gmail.com`
     - **Port**: `993`
     - **Username**: your Gmail address
     - **Folder**: `INBOX`
     - **Password**: paste your 16-character Google App Password (saved in Windows Credential Manager / macOS Keychain / Secret Service — never written to JSON)
   - Click **Test** to confirm read-only IMAP TLS sign-in succeeds.
3. **Wire it to the `Incoming mail` trigger node**:
   - Open **Factory → Canvas editor**, click the **`Incoming mail`** node (`n1`), and in the right-hand inspector set:
     - **Mail account**: select your saved `gmail` account
     - **Mail folder**: `INBOX`
     - **Check every (seconds)**: `60` (for snappy live testing)
     - **Only these senders**: optionally add your own email address so only your test emails trigger runs
     - **Subject contains**: `WeatherStar` (or any keyword you want)
     - **Mark as read**: keep `Off` (read-only `BODY.PEEK[]` leaves your inbox untouched)
   - Click the canvas background, turn on **Enabled for automatic watcher**, and click **Save**.
4. **Start the Watcher & Send a Live Test Email**:
   - Click **Start** on **Watcher** in the top-right bar of **Factory**. (On first poll, Workbench bookmarks your current `UIDNEXT` so existing emails in your inbox are never reprocessed.)
   - Send yourself an email with subject **`WeatherStar: add a 'c' shortcut to toggle Celsius/Fahrenheit`** and a 2-sentence description in the body.
   - Switch to the **2.5D Floor** tab and watch your local Qwen 3.8 crew quarantine the email, write the patch in an isolated git worktree, run `node --check`, pass the security gate, and pause at **Human approval** with the SHA-256-bound diff!

### Step 4 — Inspect the Pipeline & 2.5D Factory Floor

| Factories Overview | Setup Wizard (15 Built-in Templates) |
| --- | --- |
| ![Factories tab showing Mail-to-Feature Software Factory](proofs/06-factory-overview.png) | ![Factory setup wizard with 15 built-in templates](proofs/09-factory-setup-wizard.png) |

![Full-width Factory Canvas Editor with 8-node pipeline](proofs/07-factory-canvas-editor.png)

![Animated 2.5D Factory Floor watcher with conveyor belts, custom stations, and worker bots](proofs/08-factory-25d-floor.png)

Each station on the **2.5D Floor** maps 1-to-1 to a node in `.agent-workbench/factories/mail-feature-loop.json`:

1. **`trigger.mail` (Incoming mail)** — polls your IMAP mailbox over TLS 993 for new messages matching `subject_contains`.
2. **`quarantine` (Quarantine parser)** — isolates untrusted mail text and extracts strict structured JSON (`{title, goal, files, acceptance}`) on the local model (**1.41 s** at **130.5 tok/s**).
3. **`agent` (Qwen3.8 implementer)** — writes the minimal patch in an isolated git worktree using `omp` (**1.33 s** at **171.2 tok/s**).
4. **`command` (JS syntax check)** — runs `node --check js/app.js` to validate syntax.
5. **`gate.security` (Security gate)** — deterministic diff scan checking `.agent-workbench/factory-security.md` for leaked secrets, dangerous patterns, and untrusted-input taint.
6. **`gate.approval` (Human approval)** — pauses and presents the unified diff bound to its exact **SHA-256 digest** before anything writes to your repository.
7. **`apply` (Apply to repo)** — applies the approved diff cleanly.
8. **`output.note` (Write factory report)** — writes `.agent-workbench/factory-reports/mail-feature-loop-proof.md`.

Full machine-readable run trace from our live Qwen 3.8 + LoRA run: [`proofs/factory-run-proof.json`](proofs/factory-run-proof.json).

---

## Run the WeatherStar 4000 App Locally

No build step or npm install is required. Serve the folder with any static HTTP server (or open `index.html` directly):

```bash
python -m http.server 8080
```

Then open `http://127.0.0.1:8080` in your browser.

**Keyboard shortcuts**

- `ArrowRight` / `ArrowLeft` — next / previous broadcast slide
- `Space` — pause / resume 9-second auto-rotation
- `r` / `R` — jump directly to Regional Radar *(added by the mail-triggered Software Factory run)*

## Repository Layout

```text
index.html                              # 4:3 CRT broadcast viewport, header, 5 slides, LDL ticker, settings drawer
css/style.css                           # CRT scanlines, curvature, vignette, flicker, SVG color-bleed filter
js/icons.js                             # 16-bit pixel-art weather icons as inline SVG (WMO code -> icon)
js/audio.js                             # Web Audio smooth-jazz synthesizer (no samples) + Web Speech TTS announcer
js/weather.js                           # Live Open-Meteo geocoding + forecast, °F/°C formatting, offline fallback
js/app.js                               # Auto-rotating slide state machine, clock, radar canvas, keyboard & settings
.agent-workbench/
  factories/mail-feature-loop.json      # 8-node incoming-mail Software Factory pipeline definition
  factory-security.md                   # Untrusted-input quarantine & approval gate policy
  factory-reports/mail-feature-loop-proof.md
proofs/
  weatherstar-demo.gif                  # Animated WeatherStar 4000 CRT showcase (GitHub README inline)
  weatherstar-demo.mp4                  # H.264 MP4 WeatherStar 4000 showcase (websites / social)
  factory-walkthrough.gif               # Animated Factory Canvas + 2.5D Floor walkthrough (GitHub README inline)
  factory-walkthrough.mp4               # H.264 MP4 Factory walkthrough (websites / social)
  01-current-conditions.png ... 09-factory-setup-wizard.png
  factory-run-proof.json                # Full structured event & SHA-bound approval trace of the factory run
```

## License

MIT
