# Blob

<img src="icons/icon-192.png" width="96" alt="Blob icon">

Blob is the simplest game. You see a random blob — finish the picture to show what you see in it. Shapes vary across five families, including twelve rounded profiles. A shape recipe is kept out of the next five rounds.

## How to play

- Draw with the **brush**, fix things with the **eraser** — each has its own size.
- Pick colours from the swatches; the palette changes with every new blob.
- Tap **А** to show or hide a Russian drawing prompt, for example **са-мо-лёт**. The word appears above the canvas without moving or scaling your drawing, and stays out of saved pictures.
- **New blob** ✦ (top right) generates a fresh blob, background and palette.
- **Undo** ↶ takes back your last line.
- **Screenshot** 📷 shows your picture without the toolbar. Tap **Save** to save or share it; on iPhone you can also long-press the image and choose **Add to Photos**.
- The first time you open Blob, a speech bubble asks you to draw what you see in it. It disappears at your first stroke.

## Play on your phone

Open the site in Safari → Share → **Add to Home Screen**. Blob installs as a full-screen app and works offline after the first visit.

## Run locally

Just open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8123
```

## Edit the word list

Open [`words.js`](words.js) to see all Russian drawing prompts. Each group
matches a shape cue. Add or remove quoted lines, keeping the commas and any
syllable breaks you want players to see. Some words appear in several groups.
To remove one entirely, delete every occurrence. Empty groups draw from the
remaining words. An empty list disables the **А** button. Once the file is
live, reload the game online to pick up edits.

## Tech

Static HTML and JavaScript with no frameworks, dependencies, or backend.

## Local shape statistics

Blob stores aggregate appearances and active drawing time for free-draw rounds
in the current browser. Rounds that reveal a word are excluded. The summary
contains shape recipes and counts, with no names, device IDs, timestamps,
stroke coordinates, or artwork. Blob sends no statistics. Open the game with
`?stats=1` at the end of its address to download the summary from that browser
using **Export stats**.
