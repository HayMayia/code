# ⚡ Day 01 · C++ meets Python

A free, self-contained **Day 1 coding lesson** website — built for learners who already
know Arduino C++ and find school Python awkward.

## 🌐 Live site

**https://haymayia.github.io/code/**

## What's inside

| Piece | File |
|---|---|
| Full Day 1 lesson (setup, both programs, syntax table, 6 exercises) | [`DAY1.md`](DAY1.md) |
| Narrated explainer video (~4½ min, 7 chapters) | [`assets/video/day1.mp4`](assets/video/day1.mp4) |
| Website (video player, lesson, flashcards, quiz, 3 games, cheat sheet, Pomodoro timer, XP progress) | [`index.html`](index.html) |
| Video build script (slides + TTS narration → MP4) | [`build_video.py`](build_video.py) |

## Features

- ▶ **Video** with clickable chapter list
- 📖 **Lesson viewer** with read-progress bar + download
- 🃏 **14 flashcards** (C++ ↔ Python), flip / keyboard navigation
- 🧠 **10-question quiz** with instant feedback → unlocks a Day 1 badge at 80%+
- 🎮 **3 games**: Bug Hunter · Syntax Match · Predict the Output
- 🗂️ **Great Syntax Divide** cheat sheet
- ⏱️ **Pomodoro focus timer** (fits a school schedule)
- ★ **XP + localStorage progress** — comes back next visit
- ☀️/🌙 light–dark theme

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Rebuild the video

```bash
pip install pillow imageio-ffmpeg
# (regenerate assets/audio/seg*.mp3 via TTS first — see build_video.py)
python3 build_video.py
```

---

*Day 1 complete → Day 2: conditions & loops in both languages.*
