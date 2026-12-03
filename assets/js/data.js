/* ============================================================
   Day 01 · content data — flashcards, quiz, games, cheat sheet
   ============================================================ */
window.DAY1 = {

/* ---------- FLASHCARDS ---------- */
flashcards: [
  { tag:"C++", tagBack:"Python", front:"How do you print to the console?", back:"C++:  std::cout << \"Hi\" << std::endl;\nPython:  print(\"Hi\")" },
  { tag:"C++", tagBack:"Python", front:"How do you write a comment?", back:"C++:  // comment  (or /* … */)\nPython:  # comment" },
  { tag:"C++", tagBack:"Python", front:"Where does the program start running?", back:"C++:  int main() { … }\nPython:  top-level code — no main needed" },
  { tag:"C++", tagBack:"Python", front:"Declare a variable holding 5", back:"C++:  int x = 5;\nPython:  x = 5" },
  { tag:"C++", tagBack:"Python", front:"Loop 10 times", back:"C++:  for (int i = 0; i < 10; i++) { … }\nPython:  for i in range(10):" },
  { tag:"C++", tagBack:"Python", front:"How do you end a statement?", back:"C++:  semicolon  ;\nPython:  nothing — a newline ends it\n(beware: ; in Python starts an empty comment!)" },
  { tag:"C++", tagBack:"Python", front:"True / False literals", back:"C++:  true / false\nPython:  True / False  (capital first letter!)" },
  { tag:"C++", tagBack:"Python", front:"A block of code", back:"C++:  { curly braces }\nPython:  indentation — exactly 4 spaces" },
  { tag:"C++", tagBack:"Python", front:"Read user input", back:"C++:  std::cin >> x;\nPython:  x = input(\"prompt\")  ← always text!\nwrap: int(input(...)) for math" },
  { tag:"C++", tagBack:"Python", front:"Increment i by 1", back:"C++:  i++;  or  i += 1;\nPython:  i += 1   (i++ does NOT exist)" },
  { tag:"Concept", tagBack:"Arduino", front:"What's the difference between Arduino loop() and standard C++ main()?", back:"Arduino loop() repeats forever.\nStandard C++ main() runs ONCE, then the program exits — you write your own loops." },
  { tag:"Python", tagBack:"Trap", front:"Why does 7 / 2 equal 3.5 in Python but 3 in C++?", back:"Python's / always returns a float.\nUse // for integer division: 7 // 2 == 3\nIn C++, int / int truncates automatically." },
  { tag:"Python", tagBack:"Trap", front:"What does input() actually return?", back:"ALWAYS a string (text).\n\"5\" + 1  → crash (TypeError)\n\"5\" + \"1\" → \"51\" (concatenation!)\nFix: int(input(...)) or float(input(...))" },
  { tag:"C++", tagBack:"Python", front:"Define a function", back:"C++:  int add(int a, int b) { return a + b; }\nPython:  def add(a, b):\n             return a + b" },
],

/* ---------- QUIZ ---------- */
quiz: [
  {
    q: "Where does a standard C++ program start executing?",
    options: ["In setup()", "In the int main() function", "At the first line of the file", "In loop()"],
    answer: 1,
    explain: "Arduino sketches start in setup()/loop(), but standard C++ always begins at int main(). There is no setup() or loop() outside the Arduino framework."
  },
  {
    q: "Which line is valid Python?",
    options: ["int x = 5;", "x = 5", "int x = 5", "x := 5;"],
    answer: 1,
    explain: "Python needs no type and no semicolon — just x = 5. The others either add C++-style syntax or use := (walrus operator) in a way that doesn't declare a plain variable."
  },
  {
    q: "What does a semicolon do at the end of a Python statement?",
    options: ["Required, like C++", "Starts an empty comment — line still works", "Syntax error always", "Converts the value to text"],
    answer: 1,
    explain: "In Python, ; begins a comment. So x = 5; runs fine but hides your C++ habit — the worst kind of bug because nothing seems broken."
  },
  {
    q: "Python defines a block of code with…",
    options: ["Curly braces { }", "begin / end keywords", "Indentation", "Semicolons"],
    answer: 2,
    explain: "Indentation IS the syntax in Python — conventionally 4 spaces. Mixing tabs and spaces causes IndentationError."
  },
  {
    q: "What is 7 / 2 in Python 3?",
    options: ["3", "3.5", "4", "Error"],
    answer: 1,
    explain: "Python's / always produces a float: 3.5. Use 7 // 2 for integer division (which gives 3). In C++, int/int truncates to 3."
  },
  {
    q: "Which of these does Python NOT have?",
    options: ["The ++ increment operator", "for loops", "String concatenation with +", "Comments with #"],
    answer: 0,
    explain: "Python has no ++ — write i += 1 instead. This is a classic C++ habit that produces SyntaxError."
  },
  {
    q: "What does input() return in Python?",
    options: ["An int", "A float", "Always a string/str", "Whatever type you type in"],
    answer: 2,
    explain: "input() ALWAYS returns text. Wrap it: int(input(...)) for math, float(input(...)) for decimals."
  },
  {
    q: "The Python equivalent of std::cout << x is…",
    options: ["printf(x)", "print(x)", "System.out.println(x)", "Serial.println(x)"],
    answer: 1,
    explain: "print(x) is Python's built-in output function — no library import needed, and it adds the newline for you."
  },
  {
    q: "In standard C++, what happens after main() finishes?",
    options: ["It restarts automatically", "The program exits", "It waits for input", "It jumps to loop()"],
    answer: 1,
    explain: "Unlike Arduino's endless loop(), a standard C++ program ends when main() returns. Want repetition? You write the loop yourself."
  },
  {
    q: "Which is the correct Python comment syntax?",
    options: ["// comment", "# comment", "/* comment */", "-- comment"],
    answer: 1,
    explain: "Python uses #. The // style is C++/Java/JavaScript — in Python it's a SyntaxError."
  }
],

/* ---------- BUG HUNTER ---------- */
bugRounds: [
  {
    tokens: ["count", "++", ";"],
    bug: 1,
    line: "Python line →",
    why: "Python has no ++ operator. Use count += 1 instead."
  },
  {
    tokens: ["//", " set flag = 1"],
    bug: 0,
    line: "Python line →",
    why: "Python comments start with #, not //. // is a SyntaxError."
  },
  {
    tokens: ["int", " total = 0"],
    bug: 0,
    line: "Python line →",
    why: "No type declarations in Python — just total = 0. Python knows it's an int."
  },
  {
    tokens: ["if", " (x ==", " 5)", " {"],
    bug: 3,
    line: "Python line →",
    why: "No opening brace in Python — use a colon: if x == 5:  (the parens are optional but harmless)"
  },
  {
    tokens: ["name", " = ", "\"Ada\"", " ;"],
    bug: 3,
    line: "Python line →",
    why: "The ; starts an empty comment. It won't crash — which is exactly why the habit survives. Delete it."
  },
  {
    tokens: ["print", " \"hello\""],
    bug: 1,
    line: "Python 2 style →",
    why: "Python 3 needs parentheses: print(\"hello\"). Without them it's a SyntaxError."
  },
  {
    tokens: ["for", " i", " in", " range(3)", " i++"],
    bug: 4,
    line: "Python line →",
    why: "range() already counts for you — and there's no i++. Just: for i in range(3):"
  },
  {
    tokens: ["string", " city = \"Jaipur\""],
    bug: 0,
    line: "Python line →",
    why: "No string keyword — Python uses dynamic typing: city = \"Jaipur\""
  }
],

/* ---------- SYNTAX MATCH ---------- */
matchPairs: [
  { cpp:"std::cout << x", py:"print(x)" },
  { cpp:"// comment", py:"# comment" },
  { cpp:"int x = 5;", py:"x = 5" },
  { cpp:"true / false", py:"True / False" },
  { cpp:"for (int i=0; i<n; i++)", py:"for i in range(n):" },
  { cpp:"i++", py:"i += 1" },
  { cpp:"{ block }", py:"4-space indent" },
  { cpp:"nullptr", py:"None" },
  { cpp:"std::string", py:"str" },
  { cpp:"&&  (and)", py:"and" },
],

/* ---------- PREDICT THE OUTPUT ---------- */
predictRounds: [
  {
    code: 'print(7 / 2)',
    options: ["3", "3.5", "4", "Error"],
    answer: 1,
    why: "Python's / always returns a float → 3.5. (C++ would give 3 for ints.)"
  },
  {
    code: 'x = 10\nx = x + 5\nprint(x)',
    options: ["10", "15", "x + 5", "Error"],
    answer: 1,
    why: "x becomes 10, then 10 + 5 = 15. Variables can be reassigned to new values."
  },
  {
    code: 'msg = "Hi "\nprint(msg * 3)',
    options: ["Hi 3", "Hi Hi Hi ", "Error", "HiHiHi"],
    answer: 1,
    why: "Python multiplies strings by repetition: \"Hi \" × 3 = \"Hi Hi Hi \" (spaces included)."
  },
  {
    code: 'nums = [1, 2, 3]\nprint(nums[0])',
    options: ["1", "2", "3", "Error"],
    answer: 0,
    why: "Python lists are 0-indexed — nums[0] is the first element, 1."
  },
  {
    code: 'a = 5\nif a > 3:\n    print("big")\nprint("done")',
    options: ["big", "done", "big\\ndone", "Error"],
    answer: 2,
    why: "a=5 is > 3 so \"big\" prints, then \"done\" runs because it's OUTSIDE the if (indentation!)."
  }
],

/* ---------- CHEAT SHEET ---------- */
cheat: [
  ["End of statement", "<code>x = 5;</code>", "<code>x = 5</code>", "Semicolons are <strong>comments</strong> in Python"],
  ["Declare a variable", "<code>int x = 5;</code>", "<code>x = 5</code>", "No type, no semicolon"],
  ["Print", "<code>std::cout &lt;&lt; x;</code>", "<code>print(x)</code>", "Completely different syntax"],
  ["Comments", "<code>// like this</code>", "<code># like this</code>", "<code>//</code> doesn't exist in Python"],
  ["Block of code", "<code>{ … }</code> braces", "<strong>Indentation</strong> (4 spaces)", "Tabs vs spaces matter!"],
  ["Condition", "<code>if (x == 5) {</code>", "<code>if x == 5:</code>", "Colon at end, no parens, no braces"],
  ["Loop", "<code>for (int i=0; i&lt;10; i++)</code>", "<code>for i in range(10):</code>", "Python counts for you"],
  ["Increment", "<code>i++</code> or <code>i += 1</code>", "<code>i += 1</code> only", "<strong><code>i++</code> does not exist</strong>"],
  ["Boolean", "<code>true</code> / <code>false</code>", "<code>True</code> / <code>False</code>", "Capitalized!"],
  ["Nothing value", "<code>nullptr</code>", "<code>None</code>", "—"],
  ["String type", "<code>std::string s;</code>", "<code>s = \"hi\"</code>", "No declaration needed"],
  ["Function", "<code>int add(int a){}</code>", "<code>def add(a):</code>", "<code>def</code>, no return type"],
  ["Main entry", "<code>int main() {}</code>", "<em>(none)</em>", "Top-level code runs directly"],
  ["Equality", "<code>==</code>", "<code>==</code>", "One of the few identical things"],
  ["Integer division", "<code>7 / 2 == 3</code>", "<code>7 / 2 == 3.5</code>", "Python gives float; use <code>//</code>"],
]
};
