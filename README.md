# Recess League Shot Clock

## Test on one computer (no setup)
1. Double-click `shotclock.html` (Chrome or Edge works best). This is the operator console.
2. Press **D** to open a display window. Drag it to your monitor, then press **F** (or double-click it) to go full screen.
3. Press **D** again for more boards (one window per board).

## Hotkeys
| Key | Action |
|---|---|
| Space | Start / stop |
| P | Change of possession: reset to 60 |
| S (or +) | Shot on goal: +10, max 60 |
| O | Out of play, same team kept the ball: up to 30 (keeps current time if above 30) and starts |
| 6 / 3 | Hard reset to 60 / 30 |
| Z, Backspace, Ctrl+Z | Undo (50 steps) |
| ↑ / ↓ | ±1 s (Shift: ±0.1 s) |
| [ / ] | Period down / up (resets to 60, stopped) |
| B / M | Test horn / mute horn |
| D | Open a display window |
| H or ? | Hotkey list |

The colors follow the number on the board: 60–31 green, 30–11 yellow, 10–0.1 red (shown in tenths), and at 0 the board goes black with a red "0" that blinks for 3 seconds and sets off the horn. You can change the 0 look in Settings. The clock turns OFF after the period set in Settings (default 5).

## Display options (add to the display URL)
- `clocks=3` puts three clocks side by side on one screen
- `cols=2&rows=1` sizes the board to a wall that is 2 cabinets wide and 1 tall
- `cabw=960&cabh=960` sets the cabinet size in mm (default 960 × 960)
- `label=NORTH` adds a small corner label for testing

Example: `shotclock.html?view=display&cols=2&rows=1`

## Displays on other computers or video-wall players
Run `node relay.js` on the operator computer (it needs Node.js and nothing else). Open the console at `http://localhost:8080/`, then open `http://<operator-ip>:8080/?view=display` on each display machine. The relay prints the address to use.
Displays count down on their own between updates, so a dropped packet won't freeze the clock. If a display loses contact for more than 3 seconds, a small red dot shows in its corner.
