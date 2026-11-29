# WeatherStar 4000 — Local on the 8s (Built Fully Locally)

A zero-dependency, vanilla HTML/CSS/JS recreation of a 1990s Weather Channel **WeatherStar 4000 / "Local on the 8s"** CRT cable broadcast — built entirely locally with **Agent Workbench**, **OMP**, and **Qwen 3.8 27B (`UD-Q4_K_XL`) + Pi LoRA + MTP** (zero cloud API calls), then extended and verified through an automated **Agent Workbench Software Factory** loop.

## Visual Proof

| Current Conditions | Local Forecast Teleprompter |
| --- | --- |
| ![Current Conditions CRT broadcast](proofs/01-current-conditions.png) | ![Local Forecast scrolling teleprompter](proofs/02-forecast-slide.png) |

| 5-Day Extended Outlook | Regional Radar (Factory `'r'` Shortcut) |
| --- | --- |
| ![5-Day Extended Outlook](proofs/03-outlook-5day.png) | ![Regional Radar after Factory R shortcut](proofs/05-after-factory-r-shortcut.png) |

| Settings Drawer |
| --- |
| ![Settings drawer with CRT, audio, and location controls](proofs/04-settings-drawer.png) |

## What's Inside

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
  01-current-conditions.png             # Live browser captures via Agent Workbench native browser MCP
  02-forecast-slide.png
  03-outlook-5day.png
  04-settings-drawer.png
  05-after-factory-r-shortcut.png
  factory-run-proof.json                # Full structured event & SHA-bound approval trace of the factory run
```

## Run Locally

No build step or npm install is required. Serve the folder with any static HTTP server (or open `index.html` directly):

```bash
python -m http.server 8080
```

Then open `http://127.0.0.1:8080` in your browser.

**Keyboard shortcuts**

- `ArrowRight` / `ArrowLeft` — next / previous broadcast slide
- `Space` — pause / resume 9-second auto-rotation
- `r` / `R` — jump directly to Regional Radar *(added by the mail-triggered Software Factory run)*

## Exact Local Recipe Used to Build This App

Everything was built locally using [Agent Workbench](https://github.com/jamesarslan/local-agent-workbench):

- **Model**: `Qwen3.8-27B-UD-Q4_K_XL.gguf` served via managed `llama.cpp`
- **LoRA adapter**: `Qwen3.8-27B-pi-lora-F16.gguf` (coding/tool-use LoRA for OMP/Pi)
- **Speculative decoding**: `--spec-type draft-mtp` (Multi-Token Prediction)
- **Context window**: `128K` tokens (with FP8 KV cache quantization)
- **Agent CLI**: `OMP` launched from Agent Workbench with the **Web front end** setup
- **Verification**: Real headless Chromium browser checks via Agent Workbench's native CDP `workbench-browser` MCP plugin

### Prompt Pattern Used

A single structured specification prompt covering:

1. Authentic 1990s WeatherStar 4000 CRT look (4:3 viewport, navy-to-blue gradient, gold `#ffcc00` headers, orange `#ff6600` LDL accents, `VT323` + `Press Start 2P` pixel typography, toggleable scanlines/curvature/color-bleed).
2. 5 auto-rotating broadcast slides (Current Conditions, 36-hour scrolling Local Forecast, 5-Day Extended Outlook, animated Regional Radar canvas, Almanac) + persistent header clock + bottom LDL marquee ticker.
3. Live Open-Meteo API integration (no API key), geolocation + city search, offline fallback dataset, procedural Web Audio smooth-jazz synthesizer, and optional Web Speech announcer.
4. Self-verification in a real browser against live Open-Meteo data to catch and fix API field names, unit mismatches, and layout bugs.

## Software Factory Proof: Mail-Triggered Feature Loop

To verify [Agent Workbench's Software Factory](https://github.com/jamesarslan/local-agent-workbench) end to end on this repository using the same local Qwen 3.8 + LoRA + MTP server, we ran `.agent-workbench/factories/mail-feature-loop.json`:

1. **`trigger.mail`** — receives an incoming feature request email asking for an `'r'` / `'R'` keyboard shortcut to jump directly to the Regional Radar slide (ignored while typing inside an `<input>` or `<textarea>`).
2. **`quarantine`** — extracts strict structured JSON (`{feature_title, files, summary}`) from the untrusted email body on the local model (**1.41 s** at **130.5 tok/s**).
3. **`agent`** — writes the minimal patch in an isolated sandbox using the local model (**1.33 s** at **171.2 tok/s**).
4. **`command`** — runs `node --check js/app.js` to validate syntax.
5. **`gate.security`** — deterministic diff security scan checking for forbidden patterns and untrusted-input taint.
6. **`gate.approval`** — SHA-256 diff-bound human approval gate showing the unified diff before anything touches the working tree.
7. **`apply`** — applies the approved patch atomically.
8. **`output.note`** — writes `.agent-workbench/factory-reports/mail-feature-loop-proof.md`.

Post-apply browser verification via `workbench-browser` (`snapshot_dom` completed in **22.9 ms**) confirmed pressing `'r'` activates `#slide-radar` and caught two final visual issues in the original build (a stray `</div>` in `renderForecast()` and a missing `radar.start()` call in `initRadar()`), both fixed and re-verified in the screenshots above.

Full machine-readable run trace: [`proofs/factory-run-proof.json`](proofs/factory-run-proof.json).

## License

MIT
