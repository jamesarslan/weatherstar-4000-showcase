# WeatherStar 4000 — Local on the 8s (Built Fully Locally)

A zero-dependency, vanilla HTML/CSS/JS recreation of a 1990s Weather Channel **WeatherStar 4000 / "Local on the 8s"** CRT cable broadcast — built entirely locally with **Agent Workbench**, **OMP**, and **Qwen 3.8 27B (`UD-Q4_K_XL`) + Pi LoRA + MTP** (zero cloud API calls), then extended and verified through an automated **Agent Workbench Software Factory** loop.

## Visual Proof — The App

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
   - Optionally configure an IMAP mailbox account (`Settings → Plugins → IMAP`) if you want live incoming emails to fire `trigger.mail` automatically.

### Step 3 — Open Factory & Inspect the Pipeline

Open **Factory** from the left sidebar. Agent Workbench automatically discovers `.agent-workbench/factories/mail-feature-loop.json` in this repository.

| Factories Overview | Setup Wizard (15 Built-in Templates) |
| --- | --- |
| ![Factories tab showing Mail-to-Feature Software Factory](proofs/06-factory-overview.png) | ![Factory setup wizard with 15 built-in templates](proofs/09-factory-setup-wizard.png) |

To create your own pipeline from scratch, click **Setup wizard** to pick from 15 built-in templates (including mail triage, Slack triage, bug-to-repro, security sweep, and commit review), or click **Edit** on `Mail-to-Feature Software Factory` to open the full-width **Canvas editor**:

![Full-width Factory Canvas Editor with 8-node pipeline](proofs/07-factory-canvas-editor.png)

### Step 4 — Watch the Crew in the 2.5D Factory Floor

Click the **2.5D Floor** tab (or **2.5D Floor** on any factory card) to watch your local agent crew move tasks across the isometric conveyor line in real time — or click **Demo patrol / Replay run** to preview the entire 8-station flow immediately:

![Animated 2.5D Factory Floor watcher with conveyor belts, custom stations, and worker bots](proofs/08-factory-25d-floor.png)

Each station on the 2.5D Floor maps 1-to-1 to a node in `.agent-workbench/factories/mail-feature-loop.json`:

1. **`trigger.mail` (Incoming mail)** — receives a feature request email asking for an `'r'` / `'R'` keyboard shortcut to jump directly to the Regional Radar slide (ignored while typing in an `<input>` or `<textarea>`).
2. **`quarantine` (Quarantine parser)** — isolates untrusted mail text and extracts strict structured JSON (`{title, goal, files, acceptance}`) on the local model (**1.41 s** at **130.5 tok/s**).
3. **`agent` (Qwen3.8 implementer)** — writes the minimal patch in an isolated git worktree using `omp` (**1.33 s** at **171.2 tok/s**).
4. **`command` (JS syntax check)** — runs `node --check js/app.js` to validate syntax.
5. **`gate.security` (Security gate)** — deterministic diff scan checking `.agent-workbench/factory-security.md` for leaked secrets, dangerous patterns, and untrusted-input taint.
6. **`gate.approval` (Human approval)** — pauses and presents the unified diff bound to its exact **SHA-256 digest** before anything writes to your repository.
7. **`apply` (Apply to repo)** — applies the approved diff cleanly.
8. **`output.note` (Write factory report)** — writes `.agent-workbench/factory-reports/mail-feature-loop-proof.md`.

### Step 5 — Run & Verify

- Click **Run** on `Mail-to-Feature Software Factory` (or switch on **Watcher** in the top bar for automatic trigger polling).
- Approve the SHA-256-bound diff in **Live runs** (or via the **Review & approve** prompt in the 2.5D Floor crew panel).
- Inspect the machine-readable proof trace from our live Qwen 3.8 + LoRA run in [`proofs/factory-run-proof.json`](proofs/factory-run-proof.json).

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
  01-current-conditions.png             # Live WeatherStar 4000 browser captures via workbench-browser MCP
  02-forecast-slide.png
  03-outlook-5day.png
  04-settings-drawer.png
  05-after-factory-r-shortcut.png
  06-factory-overview.png               # Agent Workbench Factory desktop screenshots
  07-factory-canvas-editor.png
  08-factory-25d-floor.png
  09-factory-setup-wizard.png
  factory-run-proof.json                # Full structured event & SHA-bound approval trace of the factory run
```

## License

MIT
