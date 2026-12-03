#!/usr/bin/env python3
"""Build Day-1 explainer video: slides + narration -> day1.mp4 + poster.png"""
import os, subprocess, math, textwrap
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.abspath(__file__))
AUDIO_DIR = os.path.join(ROOT, "assets", "audio")
OUT_DIR = os.path.join(ROOT, "assets", "video")
os.makedirs(OUT_DIR, exist_ok=True)

FFMPEG = "/usr/local/lib/python3.11/dist-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2"
W, H = 1280, 720
FONT_DIR = "/usr/share/fonts/truetype/dejavu"

# ---------- helpers ----------
def font(name, size):
    return ImageFont.truetype(os.path.join(FONT_DIR, name), size)

F_TITLE  = font("DejaVuSans-Bold.ttf", 58)
F_H      = font("DejaVuSans-Bold.ttf", 40)
F_BODY   = font("DejaVuSans.ttf", 30)
F_CODE   = font("DejaVuSansMono.ttf", 30)
F_CODEB  = font("DejaVuSansMono-Bold.ttf", 32)
F_SMALL  = font("DejaVuSans.ttf", 24)
F_TAG    = font("DejaVuSans-Bold.ttf", 22)

BG = (10, 14, 26)
CPP = (79, 195, 247)
PY  = (255, 213, 79)
ACC = (124, 108, 255)
PINK= (255, 110, 199)
WHITE= (232, 236, 248)
DIM = (154, 163, 189)
GOOD= (74, 222, 128)

def base_slide():
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    # gradient orbs
    for cx, cy, r, col in [(140, 120, 340, (40, 36, 90)), (1140, 620, 380, (20, 60, 90)), (1000, 140, 260, (70, 30, 60))]:
        for i in range(r, 0, -6):
            a = 1 - i / r
            c = tuple(int(BG[k] + (col[k] - BG[k]) * a * 0.55) for k in range(3))
            d.ellipse([cx - i, cy - i, cx + i, cy + i], fill=c)
    # top accent bar
    d.rectangle([0, 0, W, 6], fill=ACC)
    return img, d

def draw_tag(d, text, color, x=64, y=48):
    bbox = d.textbbox((0, 0), text, font=F_TAG)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    pad_x, pad_y = 18, 10
    d.rounded_rectangle([x, y, x + tw + pad_x * 2, y + th + pad_y * 2], radius=99,
                        fill=(color[0] // 4, color[1] // 4, color[2] // 4),
                        outline=color, width=2)
    d.text((x + pad_x, y + pad_y - 2), text, font=F_TAG, fill=color)
    return y + th + pad_y * 2

def wrap_lines(d, text, fnt, max_w):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=fnt) <= max_w:
            cur = t
        else:
            if cur: lines.append(cur)
            cur = w
    if cur: lines.append(cur)
    return lines

def bullets(d, items, x, y, fnt=F_BODY, gap=16, color=DIM, bullet_color=ACC, max_w=None):
    if max_w is None:
        max_w = W - x - 80
    for it in items:
        # bold marker **text**
        d.ellipse([x, y + 12, x + 10, y + 22], fill=bullet_color)
        tx = x + 26
        # simple markdown-ish bold parse
        parts = it.split("**")
        cx = tx
        for pi, part in enumerate(parts):
            if not part: continue
            f = F_BODY if pi % 2 == 0 else font("DejaVuSans-Bold.ttf", 30)
            col = color if pi % 2 == 0 else WHITE
            # wrap
            for line in wrap_lines(d, part, f, max_w - 26) if False else [part]:
                pass
            # manual: draw word by word with wrap
            for word in part.split():
                wl = d.textlength(word + " ", font=f)
                if cx + wl > x + max_w:
                    y += f.size + 8
                    cx = tx
                d.text((cx, y), word + " ", font=f, fill=col)
                cx += wl
        y += fnt.size + gap
    return y

def code_block(d, code, x, y, w=None, fnt=F_CODE, hl=None):
    lines = code.split("\n")
    lh = fnt.size + 12
    bw = w or max(d.textlength(l, font=fnt) for l in lines) + 56
    bh = lh * len(lines) + 36
    d.rounded_rectangle([x, y, x + bw, y + bh], radius=14, fill=(11, 16, 32), outline=(40, 50, 80), width=2)
    for i, line in enumerate(lines):
        col = WHITE
        if hl and i in hl: col = CPP
        d.text((x + 28, y + 18 + i * lh), line, font=fnt, fill=col)
    return y + bh

def footer(d, n, total=9):
    d.text((W - 150, H - 44), f"DAY 01 · {n}/{total}", font=F_SMALL, fill=DIM)
    d.text((64, H - 44), "C++ meets Python — your coding journey", font=F_SMALL, fill=DIM)

def slide_title(tag, title_lines, sub=None):
    img, d = base_slide()
    draw_tag(d, tag, ACC)
    y = 170
    for t, col in title_lines:
        d.text((64, y), t, font=F_TITLE, fill=col)
        y += 74
    if sub:
        y += 8
        for line in wrap_lines(d, sub, F_BODY, W - 160):
            d.text((64, y), line, font=F_BODY, fill=DIM)
            y += 44
    return img, d

# ---------- slides per segment ----------
def slide1():
    img, d = slide_title(
        "DAY 1",
        [("Standard C++", CPP), ("meets Python", PY)],
        "You already speak Arduino C++. School Python keeps tripping you up — today we fix that."
    )
    y = 470
    items = ["First programs in both languages", "The Great Syntax Divide", "3 habits to unkill this week"]
    for it in items:
        d.ellipse([64, y + 12, 74, y + 22], fill=PINK)
        d.text((90, y), it, font=F_BODY, fill=WHITE)
        y += 52
    footer(d, 1)
    return img

def slide2():
    img, d = base_slide()
    draw_tag(d, "SETUP · 15 MIN", CPP)
    d.text((64, 130), "Your toolbox", font=F_H, fill=WHITE)
    y = 210
    steps = [
        ("1", "Visual Studio Code", "Editor — install C/C++, Python, Code Runner"),
        ("2", "g++ compiler", "Windows: MinGW · Mac: xcode-select --install · Linux: apt install g++"),
        ("3", "Python 3", "python.org — tick 'Add Python to PATH' on Windows"),
    ]
    for num, name, desc in steps:
        d.rounded_rectangle([64, y, W - 64, y + 110], radius=16, fill=(18, 24, 44), outline=(40, 50, 80), width=2)
        d.ellipse([88, y + 28, 140, y + 80], fill=ACC)
        nb = d.textbbox((0, 0), num, font=F_H)
        d.text((88 + (52 - (nb[2]-nb[0]))/2, y + 34), num, font=F_H, fill=(255, 255, 255))
        d.text((166, y + 22), name, font=F_H, fill=WHITE)
        for li, line in enumerate(wrap_lines(d, desc, F_SMALL, W - 260)[:2]):
            d.text((166, y + 66 + li * 28), line, font=F_SMALL, fill=DIM)
        y += 128
    d.text((64, y + 8), "Check:  g++ --version    ·    python --version", font=F_CODEB, fill=GOOD)
    footer(d, 2)
    return img

def slide3():
    img, d = base_slide()
    draw_tag(d, "FIRST C++ PROGRAM", CPP)
    d.text((64, 130), "hello.cpp — standard C++", font=F_H, fill=WHITE)
    code = '#include <iostream>\n\nint main() {\n    std::cout << "Hello, world!" << std::endl;\n    return 0;\n}'
    y = code_block(d, code, 64, 200, w=860, hl={2, 3, 4})
    y += 30
    d.text((64, y), "Compile & run:", font=F_BODY, fill=DIM); y += 44
    code_block(d, "g++ hello.cpp -o hello\n./hello", 64, y, fnt=F_CODE)
    # side note
    d.rounded_rectangle([960, 200, W - 64, 470], radius=16, fill=(18, 24, 44), outline=CPP, width=2)
    d.text((984, 224), "Arduino vs C++", font=F_SMALL, fill=CPP)
    for i, t in enumerate(["setup/loop → main()", "Serial → cout", "runs once, then exits"]):
        d.text((984, 270 + i * 46), "• " + t, font=F_SMALL, fill=WHITE)
    footer(d, 3)
    return img

def slide4():
    img, d = base_slide()
    draw_tag(d, "FIRST PYTHON PROGRAM", PY)
    d.text((64, 130), "hello.py — one line!", font=F_H, fill=WHITE)
    code = 'print("Hello, world!")'
    y = code_block(d, code, 64, 200, fnt=F_CODEB, hl={0})
    y += 36
    d.text((64, y), "Run:", font=F_BODY, fill=DIM); y += 44
    code_block(d, "python hello.py", 64, y, fnt=F_CODE)
    # comparison
    y += 110
    d.text((64, y), "No #include · No main() · No return · No ;", font=F_BODY, fill=PY)
    d.rounded_rectangle([64, y + 60, W - 64, y + 170], radius=16, fill=(18, 24, 44), outline=(40, 50, 80), width=2)
    d.text((92, y + 82), "C++ tells the computer HOW.   Python tells it WHAT you want.", font=F_BODY, fill=WHITE)
    d.text((92, y + 126), "Control  ↔  Speed of writing.  You'll use both.", font=F_SMALL, fill=DIM)
    footer(d, 4)
    return img

def slide5():
    img, d = base_slide()
    draw_tag(d, "THE HEART OF DAY 1", PINK)
    d.text((64, 120), "The Great Syntax Divide", font=F_H, fill=WHITE)
    rows = [
        ("Statement", "x = 5;", "x = 5"),
        ("Comment", "// note", "# note"),
        ("Block", "{ braces }", "indent 4"),
        ("Boolean", "true", "True"),
        ("Loop", "for (int i=0;i<10;i++)", "for i in range(10):"),
        ("Increment", "i++", "i += 1"),
    ]
    # header
    y = 190
    d.text((80, y), "CONCEPT", font=F_TAG, fill=DIM)
    d.text((360, y), "C++ / ARDUINO", font=F_TAG, fill=CPP)
    d.text((860, y), "PYTHON", font=F_TAG, fill=PY)
    y += 40
    for concept, cpp, py in rows:
        d.rounded_rectangle([64, y, W - 64, y + 66], radius=10, fill=(16, 22, 40), outline=(36, 46, 74), width=1)
        d.text((80, y + 18), concept, font=F_SMALL, fill=WHITE)
        d.text((360, y + 16), cpp, font=F_CODE, fill=CPP)
        d.text((860, y + 16), py, font=F_CODE, fill=PY)
        y += 76
    footer(d, 5)
    return img

def slide6():
    img, d = base_slide()
    draw_tag(d, "THIS WEEK", PINK)
    d.text((64, 130), "Kill 3 C++ habits", font=F_H, fill=WHITE)
    cards = [
        ("1", "The trailing ;", "In Python it becomes an\nempty comment — your bug\nhides while the line works.", PINK),
        ("2", "The { } braces", "Blocks are indentation.\n4 spaces, exactly.\nIndent back = block ends.", ACC),
        ("3", "Type declarations", "Never int / float / string\nbefore a variable.\nJust: x = 5", CPP),
    ]
    x = 64
    for num, title, body, col in cards:
        cw = 370
        d.rounded_rectangle([x, 220, x + cw, 560], radius=20, fill=(18, 24, 44), outline=col, width=2)
        d.ellipse([x + 28, 248, x + 84, 304], fill=col)
        nb = d.textbbox((0, 0), num, font=F_H)
        d.text((x + 28 + (56 - (nb[2]-nb[0]))/2, 254), num, font=F_H, fill=(10, 14, 26))
        d.text((x + 28, 330), title, font=F_H, fill=WHITE)
        for i, line in enumerate(body.split("\n")):
            d.text((x + 28, 396 + i * 38), line, font=F_SMALL, fill=DIM)
        x += 396
    d.text((64, 600), "When Python complains → read the LAST line of the error first.", font=F_BODY, fill=GOOD)
    footer(d, 6)
    return img

def slide7():
    img, d = base_slide()
    draw_tag(d, "YOUR MISSION", GOOD)
    d.text((64, 130), "Day 1 checklist", font=F_H, fill=WHITE)
    items = [
        "Install toolbox · verify both --version",
        "Compile & run hello.cpp from the terminal",
        "Run hello.py",
        "Solve exercises A–F (no peeking!)",
        "Flashcards → Quiz (80%+) → Beat Bug Hunter",
    ]
    y = 210
    for it in items:
        d.rounded_rectangle([64, y, 96, y + 32], radius=8, outline=GOOD, width=3)
        d.text((120, y - 2), it, font=F_BODY, fill=WHITE)
        y += 64
    d.rounded_rectangle([64, y + 20, W - 64, y + 130], radius=18, fill=(30, 26, 20), outline=PY, width=2)
    d.text((92, y + 44), "Tomorrow · Day 2:", font=F_H, fill=PY)
    d.text((92, y + 92), "Conditions & loops in both languages — done properly.", font=F_BODY, fill=WHITE)
    d.text((64, H - 90), "30 minutes daily beats 5 hours once a week.", font=F_BODY, fill=GOOD)
    footer(d, 9)
    return img


def slide7_exercise():
    img, d = base_slide()
    draw_tag(d, "EXERCISE WALKTHROUGH", PY)
    d.text((64, 120), "Multiplication table of 7", font=F_H, fill=WHITE)
    # C++ side
    d.text((64, 190), "C++", font=F_TAG, fill=CPP)
    cpp = 'for (int i = 1; i <= 10; i++) {\n    std::cout << 7 * i << std::endl;\n}'
    y1 = code_block(d, cpp, 64, 230, w=560, fnt=F_SMALL, hl={0})
    # Python side
    d.text((680, 190), "Python", font=F_TAG, fill=PY)
    py = 'for i in range(1, 11):\n    print(7 * i)'
    y2 = code_block(d, py, 680, 230, w=530, fnt=F_SMALL, hl={0})
    y = max(y1, y2) + 30
    d.rounded_rectangle([64, y, W - 64, y + 120], radius=16, fill=(18, 24, 44), outline=PY, width=2)
    d.text((92, y + 22), "range(1, 11) → 1..10 (11 is excluded!)", font=F_BODY, fill=PY)
    d.text((92, y + 66), "Same logic · C++ counts manually · Python counts for you", font=F_SMALL, fill=DIM)
    footer(d, 7)
    return img

def slide8_debug():
    img, d = base_slide()
    draw_tag(d, "DEBUG LIKE A DETECTIVE", PINK)
    d.text((64, 120), "Read the LAST line first", font=F_H, fill=WHITE)
    rows = [
        ("SyntaxError", "you typed C++: i++ or { }"),
        ("IndentationError", "mixed tabs/spaces or missing indent"),
        ("NameError", "typo or undefined variable"),
        ("TypeError", '"5" + 1 → wrap input() in int()'),
    ]
    y = 200
    for name, desc in rows:
        d.rounded_rectangle([64, y, W - 64, y + 74], radius=12, fill=(16, 22, 40), outline=(36, 46, 74), width=1)
        d.text((92, y + 22), name, font=F_CODEB, fill=PINK)
        d.text((420, y + 24), desc, font=F_BODY, fill=WHITE)
        y += 86
    d.text((64, y + 10), "Line number = where Python noticed — check the line BEFORE it too.", font=F_SMALL, fill=GOOD)
    footer(d, 8)
    return img

SLIDES = [slide1, slide2, slide3, slide4, slide5, slide6, slide7_exercise, slide8_debug, slide7]

# ---------- audio durations ----------
def dur(path):
    out = subprocess.run(
        [FFMPEG, "-i", path, "-f", "null", "-"],
        capture_output=True, text=True)
    for line in out.stderr.splitlines():
        if "Duration:" in line:
            t = line.split("Duration:")[1].split(",")[0].strip()
            h, m, s = t.split(":")
            return float(h) * 3600 + float(m) * 60 + float(s)
    return 5.0

print("Measuring audio…")
durations = []
for i in range(1, 10):
    p = os.path.join(AUDIO_DIR, f"seg{i}.mp3")
    dsec = dur(p)
    durations.append(dsec)
    print(f"  seg{i}: {dsec:.2f}s")
print(f"  total: {sum(durations):.1f}s")

# ---------- render slides ----------
print("Rendering slides…")
slide_paths = []
for i, fn in enumerate(SLIDES):
    img = fn()
    p = os.path.join(OUT_DIR, f"slide{i+1}.png")
    img.save(p)
    slide_paths.append(p)
    if i == 0:
        img.save(os.path.join(OUT_DIR, "poster.png"))

# ---------- concat list ----------
# add 0.6s pad so speech isn't clipped at slide boundaries
PAD = 0.6
durs = [d + PAD for d in durations]
list_path = os.path.join(OUT_DIR, "slides.txt")
with open(list_path, "w") as f:
    for p, dsec in zip(slide_paths, durs):
        f.write(f"file '{p}'\nduration {dsec:.3f}\n")
    f.write(f"file '{slide_paths[-1]}'\n")

# ---------- concat audio ----------
audio_list = os.path.join(OUT_DIR, "audio.txt")
with open(audio_list, "w") as f:
    for i in range(1, 10):
        f.write(f"file '{os.path.join(AUDIO_DIR, f'seg{i}.mp3')}'\n")

narration = os.path.join(OUT_DIR, "narration.m4a")
r = subprocess.run([FFMPEG, "-y", "-f", "concat", "-safe", "0", "-i", audio_list,
                    "-c:a", "aac", "-b:a", "160k", narration],
                   capture_output=True, text=True)
if r.returncode != 0:
    print("AUDIO CONCAT ERROR:\n", r.stderr[-2000:])
    raise SystemExit(1)

total = sum(durs)
print(f"Building video ({total:.1f}s)…")
out_mp4 = os.path.join(OUT_DIR, "day1.mp4")
cmd = [
    FFMPEG, "-y",
    "-f", "concat", "-safe", "0", "-i", list_path,
    "-i", narration,
    "-c:v", "libx264", "-tune", "stillimage", "-preset", "medium",
    "-pix_fmt", "yuv420p", "-r", "25",
    "-c:a", "aac", "-b:a", "160k",
    "-shortest", "-movflags", "+faststart",
    out_mp4,
]
r = subprocess.run(cmd, capture_output=True, text=True)
if r.returncode != 0:
    print("FFMPEG ERROR:\n", r.stderr[-3000:])
    raise SystemExit(1)

size = os.path.getsize(out_mp4)
print(f"OK → {out_mp4} ({size/1e6:.1f} MB)")
print(f"poster → {os.path.join(OUT_DIR, 'poster.png')}")
