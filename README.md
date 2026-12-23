# Kamille

[![Lire en français](https://img.shields.io/badge/%F0%9F%87%AB%F0%9F%87%B7_Lire_en_fran%C3%A7ais-0055A4?style=for-the-badge)](README.fr.md)

Kamille Code LED is a coding website for beginners, kids, teenagers and adults curious about robotics and engineering. The user describes an idea in French, an AI writes a CircuitPython program for a 16x16 LED matrix, and the user sends the code to an ESP32-C3 SuperMini.

Live app: **https://codekamille.netlify.app/** (password protected, see below)

![The Kamille system: the website on a laptop and the framed 16x16 LED matrix showing a red heart](assets/kamille-system.jpg)

*The Kamille system: describe an idea on the website, the AI writes the CircuitPython program, and the LED matrix displays it.*

## How to use

![The Kamille app](assets/app-screenshot.png)

Open the live app and unlock it with the magic password, then:

1. Plug the ESP32-C3 into the computer with a USB cable, then click the connection button at the top right (« ESP32-C3 · GPIO3 · non connecté »), choose « USB/JTAG » in the browser's USB window, and click « Connecter ». The pill turns red when the board is connected. (Chrome, Edge or Opera only.)
2. Write your idea in the box on the left (« Dis à l'IA ce que tu veux créer »), for example « Dessine un cœur rouge qui bat trois fois, puis s'éteint. »
3. Click « Générer le code ». The Python program appears in the editor on the right; you can read it and change it.
4. Click « Envoyer sur l'ESP32 » to send the program to the board. It starts running on the LED matrix straight away.
5. Press Play to run it again, Stop to stop it and turn the LEDs off. While a program runs, the code cannot be edited; stop it first.

## Videos

Three short videos (in French) explain the kit. They play below as animated previews; click one to watch it with player controls on the [videos page](https://fycodelab.github.io/Kamille/videos.html). Each video folder in `assets/videos/` also contains its Remotion source in a `source/` subfolder.

1. **What is the ESP32?** (23 s, French voice: Troy, ElevenLabs; script and mp3 in `assets/videos/01-esp32-cerveau/`)

[![What is the ESP32?](assets/videos/01-esp32-cerveau/preview.gif)](https://fycodelab.github.io/Kamille/videos.html#esp32)

2. **How to connect the LED screen to the ESP32** (37 s)

[![How to connect the LED screen to the ESP32](assets/videos/02-branchement-ecran/preview.gif)](https://fycodelab.github.io/Kamille/videos.html#branchement)

3. **Kit contents and assembly** (20 s)

[![Kit contents and assembly](assets/videos/03-contenu-montage-kit/preview.gif)](https://fycodelab.github.io/Kamille/videos.html#montage)

## Hardware

![ESP32-C3 SuperMini wiring: 16x16 LED matrix on GPIO3, button A on GPIO0, button B on GPIO4](assets/wiring-diagram.png)

- ESP32-C3 SuperMini, CircuitPython
- WS2812B LED matrix, 16x16 (256 LEDs), data (DIN) on GPIO3, powered from the 5V pin, level 10 (never above 15 per channel)
- Button A (left) on GPIO0, button B (right) on GPIO4; A+B together = third action, only if needed. No potentiometer.
- Programs last 60 seconds (interactive programs: 60 seconds after the last button press), then turn all LEDs off (`try/finally`)
- Never use GPIO6: it is the flash clock, it crashes the board (see Notes below)

## How it works

```
User's idea (French, max 2000 chars)
  → kamillevapp.html  (no key in the page)
  → POST /.netlify/functions/chat  {prompt, model, password}
  → chat.js checks the password, creates a job, starts the background worker
  → chat-background.js adds the system prompt, calls OpenRouter, stores the result
  → the page polls /.netlify/functions/chat-result until the code is ready
  → CircuitPython code back to the page, editable in the built-in editor
```

The LLM gets exactly two messages, and no memory. Every Generate is fresh:

1. **System message** — a fixed French system prompt (v2), about 36,000 characters, held server-side in `netlify/functions/chat-background.js`, never in the browser. It defines the fixed hardware, the `xy_to_index` serpentine mapping, the 60 second timer with extinction, the button rules, ten reference drawings, a non-blocking text-scrolling engine, a web server section (open « Kamille » access point, http://192.168.4.1), and a safety refusal: unsuitable requests return a short valid program that prints « Bien essayé, mais aujourd'hui c'est non ! » and displays nothing on the LEDs.
2. **User message** — the user's typed prompt, verbatim, trimmed, max 2000 characters. Nothing else is sent: no previous prompts, no code from the editor, no image, no password, no name.

Settings: `temperature: 0.2`, `max_completion_tokens` 3,000 simple / 6,000 intermediate / 10,000 complex, decided by keywords in the prompt. The user chooses the model in a dropdown; only these 6 models are allowed:

- `openai/gpt-4.1-mini` (default)
- `mistralai/mistral-small-3.2-24b-instruct`
- `mistralai/codestral-2508`
- `qwen/qwen3-coder-flash`
- `anthropic/claude-haiku-4.5`
- `anthropic/claude-sonnet-4.5`

## The app file: `kamillevapp.html`

The stable app file, a copy of v13, **not** a numbered version. It is the file the Netlify site serves at `/`.

- No OpenRouter key field, no key in the code, no direct call to OpenRouter.
- Calls only `/.netlify/functions/chat` (start a job) and `/.netlify/functions/chat-result` (poll for the result).

The archived versions (v1–v13, see below) and this file also appear on GitHub Pages, but Generate does not work there: the OpenRouter key is hidden in Netlify, server-side in the function, and GitHub Pages has no server function. The app only works on Netlify.

## The server functions: `netlify/functions/`

Three Netlify Functions (Node.js). Generation runs in a background function because a long program (a game, for example) takes far longer than the 10-second limit of a normal synchronous function, which used to fail with a bare HTTP 502.

- `chat.js` — checks the password, creates a job in Netlify Blobs, starts the worker, returns the job id. Also handles unlock and the ntfy notification.
- `chat-background.js` — background worker (up to 15 minutes), the only place that talks to OpenRouter. Checks the password again, adds the system prompt, stores `{content, usage, model, level, finish_reason}` or an error message in Blobs.
- `chat-result.js` — the page polls it with the job id; returns `{status: "pending"}` until the result is ready, then returns it once and deletes it.

- Key only from the Netlify environment variable `OPENROUTER_API_KEY`. Never in the files, never in the HTML, never in the repo.
- System prompt held server-side, in the worker.
- Allowed models only: the 6 listed above.
- Prompt max 2000 characters.

`netlify.toml`: publish `.`, functions `netlify/functions`, root `/` rewrites to `/kamillevapp.html` (status 200).

## Password lock

The app opens with a full-screen lock: **« Mot de passe magique »**.

- The password lives only as the Netlify environment variable `KAMILLE_PASSWORD`. Never in the code or the repo.
- Uppercase letters only (A–Z). Anything typed is turned to uppercase, anything that is not A–Z is stripped out. The server compares in uppercase.
- Checked server-side in `chat.js`, and again in the worker, before any OpenRouter call. Wrong password = 401, no cost.
- The password is stored only in that browser tab (`sessionStorage`). Close the tab, it locks again.
- Every password entry (unlock, correct or incorrect) sends a notification to a private ntfy topic — the message says only correct/incorrect, the action and the time, never the password. Generate sends no notification. If ntfy is down, the password check still works.

## Environment variables (Netlify, never in the repo)

| Variable | What it is |
|---|---|
| `OPENROUTER_API_KEY` | OpenRouter key, `sk-or-...` |
| `KAMILLE_PASSWORD` | The magic password, uppercase letters only |

Set them in Netlify: Site configuration → Environment variables, then redeploy once (Deploys → Trigger deploy → Deploy site).

## Files

| File | What it is |
|---|---|
| `kamillevapp.html` | The live app (lock + prompt + code editor) |
| `netlify/functions/chat.js` | Starts a generation job, password check, ntfy notify |
| `netlify/functions/chat-background.js` | Background worker: system prompt, OpenRouter call, stores the result |
| `netlify/functions/chat-result.js` | Polled by the page for the generation result |
| `package.json` | `@netlify/blobs` dependency for the job store |
| `netlify.toml` | Netlify build, functions, root rewrite |
| `README.fr.md` | This README in French |
| `assets/esp.png` | Wiring diagram shown on the app |
| `assets/wiring-diagram.png` | Full wiring diagram, Hardware section of this README |
| `assets/app-screenshot.png` | Screenshot of the app, How to use section of this README |
| `assets/kamille-system.jpg` | Photo of the system (laptop and framed LED matrix), top of this README |
| `assets/videos/` | Three explainer videos (ESP32, wiring, kit assembly), each with poster image and Remotion source in its `source/` subfolder |
| `assets/pip.webp`, `assets/pip-padlock.webp` | Mascot images (header, password page) |
| `assets/favicon.ico`, `assets/pip-icon.png` | Favicon / app icon |
| `llmcompare.htm` | One page sending the same prompt to 6 LLMs, cheapest first, with token count and price |
| `kamillev1.html` … `kamillev13.html` | Archived versions, kept, never replaced (no v11) |

## Versions 1–13 (archives)

Versions 1 to 13 are archives, kept as they were and never replaced. They no longer generate code: the OpenRouter key is hidden in Netlify, so only the live app on Netlify works. No v11 was published (v12 follows v10), and `index.html` stays frozen on v3.

- v13: https://fycodelab.github.io/Kamille/kamillev13.html — system prompt: button ergonomics — A+B combo (not long press) for a third action, A+B absolute priority, 50–80 ms detection window, debounce, symmetric repeat
- v12: https://fycodelab.github.io/Kamille/kamillev12.html — system prompt: "Priorité absolue — fonctionnalités essentielles et jouabilité" (Tetris test: rotation is essential) + validated reference programs (scrolling text, adafruit_framebuf)
- v10: https://fycodelab.github.io/Kamille/kamillev10.html — prompt example is now a grey placeholder (not submitted); system prompt: A = left, B = right by default for horizontal movement
- v9: https://fycodelab.github.io/Kamille/kamillev9.html — reworked system prompt: "Simplification intelligente" (preserve essential actions, use A/B/P when needed, map extra actions to presses/combos), game keywords in complexity detection, extra-rules input removed
- v8: https://fycodelab.github.io/Kamille/kamillev8.html — Config drawer now fixed off-canvas from the left edge; system prompt: fixed hardware + optional A/B/P controls only when relevant
- v7: https://fycodelab.github.io/Kamille/kamillev7.html — Config panel is now a drawer floating over the wiring diagram (no reflow)
- v6: https://fycodelab.github.io/Kamille/kamillev6.html — wiring diagram (assets/esp.png) under the prompt box
- v5: https://fycodelab.github.io/Kamille/kamillev5.html — 6 models (Mistral Small 3.2, Codestral 2508, Qwen3 Coder Flash, GPT-4.1 mini ⭐, Claude Haiku 4.5, Claude Sonnet 4.5), reworked cost estimate
- v4: https://fycodelab.github.io/Kamille/kamillev4.html — ESP32-C3 SuperMini, GPIO7, test IA
- v3: https://fycodelab.github.io/Kamille/kamillev3.html — model dropdown (nano / mini / GPT-5 mini / GPT-4.1), collapsible Config panel, token/cost counter for all 4 models
- v2: https://fycodelab.github.io/Kamille/kamillev2.html — GPT-4.1 mini, token/cost counter
- v1: https://fycodelab.github.io/Kamille/kamillev1.html — GPT-4o mini

## Notes from experience

Lessons from building and using Kamille, kept here so they are not learned twice.

### Wiring and hardware

- GPIO6 is the flash clock. Never use it as a button: it crashes the board and the REPL stops answering. That is what caused the send error below.
- GPIO9 is the boot pin, not GPIO0. Holding button A at reset is harmless.
- LED level is 10, never above 15 per channel. The matrix is powered from the ESP32's 5V pin, so keep the brightness low and the current limited.

### When the board won't answer

- « Préparation de l'ESP32 — Pas de réponse attendue: ">>> " » means the board is not at the REPL: a program is running, or it crashed. Press Stop, wait for the LEDs to go off, then Send.
- Safe mode: press Reset, then Reset again about 1 second later (a slow double-click). The yellow LED blinks 3 times and `code.py` does not run. Send a new program, then Reset once to exit.
- After plug-in, Ctrl-C is ignored while `code.py` runs. Stop works because generated programs listen for the stop signal (`supervisor.runtime.serial_bytes_available`). Old programs without that check cannot be stopped until their 60 seconds end.

### Generated programs

- 60 seconds always. Interactive programs count 60 seconds after the last button press, so a game in progress is never cut off.
- Buttons only if asked or essential. An animation never gets buttons.
- All text scrolls right to left by default. Text wider than 16 columns (3 characters or more) always scrolls, even if « fixe » is asked. Width = characters × 6 − 1, so PAUL is 23 pixels and SUZANNE is 41. A wide framebuffer does not make a long text fit: the screen is still 16 columns, and centring a long text with a negative `x_start` cuts its beginning off.
- The screen is rotated 90° clockwise; the `xy_to_index` mapping corrects it. Old programs need regenerating to get the fix.

### App behaviour

- Plug in: `code.py` loads into the editor and the program stays stopped. Press Play to run it.
- Code cannot be edited while a program runs. Stop first; editing is only possible when the screen is off.
- After an app update, hard refresh (Ctrl+F5) or the browser shows the old page.
- The password is uppercase letters only, shown in clear for users. The ntfy ping is on unlock only, never on Generate.
