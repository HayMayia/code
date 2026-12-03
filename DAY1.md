# 🚀 Day 1 — Standard C++ Meets Python

**Your background:** You already know Arduino C++ (sketches, `setup()`, `loop()`, `Serial.println`).
**Your challenge:** School Python feels weird because your fingers auto-type C++.
**Today's mission:** Write your first *standard* C++ program, your first Python program, and understand exactly where the two languages differ — so school Python stops feeling broken.

> ⏱ Estimated time: 60–90 minutes (split it however you like — 20-minute chunks are fine)

---

## Part 1 — Set up your toolbox (15 min)

You need three things: an editor, a C++ compiler, and Python.

### 1. Editor: Visual Studio Code
- Download from [code.visualstudio.com](https://code.visualstudio.com)
- Install these extensions (click the square icon on the left sidebar, search, Install):
  - **C/C++** (by Microsoft)
  - **Python** (by Microsoft)
  - **Code Runner** (by Jun Han) — lets you press `Ctrl+Alt+N` to run any file

### 2. C++ compiler
| OS | What to install | Check it works |
|---|---|---|
| Windows | [MinGW-w64](https://www.mingw-w64.org/) or "MSYS2" — or install **TDM-GCC** | Open a terminal, type `g++ --version` |
| macOS | Install **Xcode Command Line Tools**: run `xcode-select --install` in Terminal | `g++ --version` |
| Linux (Debian/Ubuntu) | `sudo apt install g++` | `g++ --version` |

If `g++ --version` prints a version number, you're ready.

### 3. Python
- Download from [python.org/downloads](https://www.python.org/downloads/) — **check "Add Python to PATH"** on Windows installer
- Check: `python --version` (or `python3 --version` on Mac/Linux)

### 4. Create your workspace folder
```
cpp-python-journey/
├── day01/
│   ├── hello.cpp
│   └── hello.py
```
Make it anywhere you like — Desktop is fine.

---

## Part 2 — Your first *standard* C++ program (20 min)

You've written Arduino sketches like this:

```cpp
// Arduino version
void setup() {
  Serial.begin(9600);
}
void loop() {
  Serial.println("Hello!");
}
```

Standard C++ (on your computer) has **no `setup()`, no `loop()`** — it starts at `main()`.

### Create `hello.cpp`

```cpp
#include <iostream>   // brings in input/output tools (like Serial for the console)

int main() {          // EVERY C++ program starts running here
    std::cout << "Hello, world!" << std::endl;
    return 0;         // tells the computer "everything went fine"
}
```

### Compile and run

```bash
g++ hello.cpp -o hello    # compile: turn source code into a program
./hello                   # run it (Windows: hello.exe)
```

### Line-by-line translation for Arduino users

| Line | What it does | Arduino equivalent |
|---|---|---|
| `#include <iostream>` | Import console input/output | `Serial.begin()` world, but at compile time |
| `int main() { ... }` | The entry point — code runs top to bottom here | Runs once, like `setup()` |
| `std::cout << "Hi";` | Print to the console | `Serial.println("Hi");` |
| `std::endl` | Newline + flush | `"\n"` (mostly) |
| `return 0;` | Exit successfully | *(nothing — sketch just loops forever)* |

### 🔑 Key insight #1
> In Arduino, `loop()` runs forever. In standard C++, **`main()` runs once and the program exits.** Want a loop? You write it yourself with `while` or `for`.

### Try these three exercises

**Exercise A** — Print your name and your age on two lines.
<details><summary>Answer</summary>

```cpp
#include <iostream>
int main() {
    std::cout << "My name is Sam" << std::endl;
    std::cout << "I am 15 years old" << std::endl;
    return 0;
}
```
</details>

**Exercise B** — Print this ASCII art star:
```
  *
 ***
*****
```
<details><summary>Answer</summary>

```cpp
#include <iostream>
int main() {
    std::cout << "  *" << std::endl;
    std::cout << " ***" << std::endl;
    std::cout << "*****" << std::endl;
    return 0;
}
```
</details>

**Exercise C** — Ask the user for a number (use `std::cin`), then print double it.
<details><summary>Answer</summary>

```cpp
#include <iostream>
int main() {
    int number;
    std::cout << "Enter a number: ";
    std::cin >> number;
    std::cout << "Double that is: " << number * 2 << std::endl;
    return 0;
}
```
</details>

---

## Part 3 — Your first Python program (15 min)

Create `hello.py`:

```python
print("Hello, world!")
```

Run it:

```bash
python hello.py      # or python3 hello.py
```

That's it. **No `#include`, no `main()`, no `return 0`, no semicolons.** Python runs the file from top to bottom.

### Line-by-line translation

| C++ | Python | Why |
|---|---|---|
| `#include <iostream>` | *(not needed)* | Python has print built in |
| `int main() { }` | *(not needed)* | Top-level code just runs |
| `std::cout << "Hi" << std::endl;` | `print("Hi")` | One function, adds newline automatically |
| `std::cin >> x;` | `x = input()` | `input()` always returns text (see below) |
| `return 0;` | *(not needed)* | Program ends at last line |

### Reading input in Python

```python
name = input("What is your name? ")
print("Hello, " + name + "!")

age = int(input("How old are you? "))   # input() gives text → convert to number
print("Next year you will be", age + 1)
```

### 🔑 Key insight #2
> `input()` returns a **string (text)**, always. If you want math, wrap it: `int(input(...))`. Forgetting this is the #1 beginner bug: `"5" + 1` crashes, but `"5" + "1"` gives `"51"`.

### Try these three exercises

**Exercise D** — Greet the user by name.
<details><summary>Answer</summary>

```python
name = input("Enter your name: ")
print("Hello, " + name + "!")
```
</details>

**Exercise E** — Convert a temperature from Celsius to Fahrenheit. Formula: `F = C * 9/5 + 32`.
<details><summary>Answer</summary>

```python
c = float(input("Celsius: "))
f = c * 9 / 5 + 32
print("Fahrenheit:", f)
```
</details>

**Exercise F** — Print the multiplication table of 7 (7, 14, 21 … 70).
<details><summary>Answer</summary>

```python
for i in range(1, 11):
    print(7 * i)
```
</details>

---

## Part 4 — The Great Syntax Divide (15 min)

This is the heart of today. Memorize this table — it's the source of every "why doesn't my Python work?!" moment.

| Concept | C++ / Arduino | Python | Trap |
|---|---|---|---|
| End of statement | `x = 5;` | `x = 5` | Semicolons are **comments** in Python! |
| Declare a variable | `int x = 5;` | `x = 5` | No type name, no semicolon |
| Print | `std::cout << x;` | `print(x)` | Completely different |
| Comments | `// like this` | `# like this` | `//` doesn't exist in Python |
| Block of code | `{ ... }` braces | **Indentation** (4 spaces) | Tabs vs spaces matter! |
| Condition | `if (x == 5) {` | `if x == 5:` | Colon at end, no parens, no braces |
| Loop | `for (int i=0; i<10; i++)` | `for i in range(10):` | Python counts for you |
| Increment | `i++` or `i += 1` | `i += 1` only | **`i++` does not exist in Python** |
| Boolean | `true` / `false` | `True` / `False` | Capitalized! |
| Nothing value | `nullptr` | `None` | |
| String type | `std::string s;` | `s = "hi"` | No declaration needed |
| Function | `int add(int a, int b) {}` | `def add(a, b):` | `def`, no return type |
| Main entry | `int main() {}` | *(none)* | Top-level code runs directly |
| Equality check | `==` | `==` | Same — one of the few identical things |
| Integer division | `7 / 2 == 3` (ints) | `7 / 2 == 3.5` | Python `/` always gives float; use `//` for int division |

### The three habits to kill this week

1. **The trailing semicolon** — In Python, `x = 5;` *works* (the `;` becomes an empty comment), so your bug hides. Write Python without ever typing `;`.
2. **The braces** — Python blocks are defined by indentation only:
   ```python
   if x > 10:
       print("big")      # 4 spaces in
       print("really")   # same level = same block
   print("always runs")  # 0 spaces = outside the if
   ```
3. **The type declaration** — Never write `int`, `float`, `string` before a Python variable. Python figures out the type itself:
   ```python
   x = 5        # int
   x = 5.0      # now it's a float
   x = "five"   # now it's a string — same variable name!
   ```

---

## Part 5 — C++ ↔ Python: same program, side by side (10 min)

**Task:** "Ask for two numbers, print their sum."

<details open><summary>C++ version</summary>

```cpp
#include <iostream>
int main() {
    int a, b;
    std::cout << "First number: ";
    std::cin >> a;
    std::cout << "Second number: ";
    std::cin >> b;
    std::cout << "Sum: " << (a + b) << std::endl;
    return 0;
}
```
</details>

<details open><summary>Python version</summary>

```python
a = int(input("First number: "))
b = int(input("Second number: "))
print("Sum:", a + b)
```

Four lines instead of nine. Same idea. **Python trades control for speed of writing; C++ trades speed of writing for control.** Neither is "better" — they're tools for different jobs.
</details>

---

## Part 6 — Debugging: read the error like a pro (5 min)

Python errors look scary but follow a pattern. The **last line** is the real message; the line number points at *where Python noticed*, not always where you messed up.

| Error name | You probably… | Fix |
|---|---|---|
| `SyntaxError: invalid syntax` | Left a `{`, forgot a `:`, or typed `i++` | Check the line before the error too |
| `IndentationError` | Mixed tabs and spaces, or forgot to indent | Use 4 spaces consistently |
| `NameError: name 'x' is not defined` | Used a variable before creating it, or typo'd the name | Check spelling & order |
| `TypeError: can only concatenate str` | Did `"5" + 1` | Convert: `int(input(...))` |
| `EOF when reading a line` | Called `input()` but the program is running non-interactively | Run in a real terminal |

**Golden rule:** When Python complains, *read the last line first*, then look at the line number it gives, then look at the line **before** that one (missing colons hide there).

---

## Part 7 — Your Day 1 mission checklist ✅

- [ ] Installed VS Code + g++ + Python, verified with `g++ --version` and `python --version`
- [ ] Compiled and ran `hello.cpp` from the terminal (not just the IDE button)
- [ ] Ran `hello.py`
- [ ] Solved Exercises A–F without peeking first
- [ ] Wrote out the Great Syntax Divide table from memory (even roughly)
- [ ] Took the 10-question quiz on the website
- [ ] Played both games (Bug Hunter + Syntax Match) and scored 80%+

**Tomorrow (Day 2):** Conditions and loops done *properly* in both languages — `if/else`, `while`, `for`, and how Python's `range()` maps to C++ counters. Plus: functions in standard C++ vs `def` in Python.

---

## 📚 Resources mentioned today

- [learncpp.com](https://www.learncpp.com) — the standard C++ tutorial (start at chapter 1)
- [Automate the Boring Stuff with Python](https://automatetheboringstuff.com) — beginner-friendly Python book
- [CS50P — Harvard's Python course](https://cs50.harvard.edu/python/) — audit the full course
- [Python.org tutorial](https://docs.python.org/3/tutorial/)
- [Compiler Explorer (godbolt.org)](https://godbolt.org) — run C++ in your browser, no install

---

*Day 1 complete → come back tomorrow. Consistency beats intensity: 30 minutes daily beats 5 hours once a week.*
