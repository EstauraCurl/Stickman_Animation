# The War Australia Lost to Birds — cartoon short

A 82 s vertical (1080×1920, 30 fps) cartoon short about the 1932 Great Emu War, made with the `cartoon-audio-short` skill (bean-head 2D cards in an inked three.js world).

- `out/The-War-Australia-Lost-to-Birds.mp4` – final video (full quality); `-share.mp4` is a 720×1280 copy
- `script.txt`, `voice.mp3`, `clips/` – voiceover script and audio
- `web/` – three.js scene, cast (`roman.js`) and shot animation (`story.js`)
- `render.mjs` – renders frames with headless Chrome: `node render.mjs frames "0-2467" 3 0.92`
- `audio.py`, `mix.py` – music/SFX generation and mix (music & SFX at −6 dB vs voice)
- `finish_emu.sh` – encodes frames + mix to the final MP4 and runs QA

Frames (`frames/`) and `node_modules/` are not committed; run `npm install` and re-render to regenerate.
