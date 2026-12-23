# Audit 2: Computing, EP courses G4-G6 vs US, England, Cambridge Primary, IB PYP

Courses read: `public/school/g4-computing.json` (25 topics, u1-u9), `g5-computing.json` (28 topics, u1-u9), `g6-computing.json` (28 topics, u1-u9). Topics t01-t14 have 7 practice + 2 check + 3 rounds (about 15-22 questions each; Round 4 is the hardest). New topics t15+ have 11-14 practice + 2 check + 3 rounds of about 20-27. No Round 4 is typed-heavy by my count script (my "typed" counter returned 0 for all, so the answer-type mix is unverified). Question counts per topic are therefore decent; depth was judged from topic goals, lesson-block count (10-17) and keyword searches of the course JSON, not by reading every lesson.

Mapping: G4 = US Gr4 / England Y5 / Cambridge Stage 5 / PYP yr 5. G5 = Gr5 / Y6 / Stage 6 / PYP yr 6. G6 = Gr6 / Y7 (KS3) / Cambridge lower secondary start / PYP yr 7 (MYP).

## Sources
- England computing programme of study KS2 and KS3 (gov.uk): read, via WebFetch.
- CSTA K-12 standards 1B and 2 (grade bands 3-5, 6-8): NOT re-fetched; I used the codes from the earlier audit `computing-gap.md`, which read the CSTA 2017 PDF. Code numbers are from memory of that audit.
- Cambridge Primary Computing framework 0059 (2021): the official PDF URL returned 404. A third-party copy appeared only in search snippets (Stage 6: flowchart symbols incl. subroutine/connector 6CT.01-02, reuse of subroutine 6CT.05, planning statistical investigations and forms 6MD.01-02). The rest of the Cambridge column is from memory and flagged as such. Cambridge Primary Checkpoint for computing does not exist (only Maths, Science, English), so "Checkpoint level" is not applicable for computing.
- IB PYP: no computing subject. Computing sits in the transdisciplinary themes ("How we express ourselves", "How the world works") and the Design/Technology and Digital Citizenship approaches. Treated as: PYP requires no extra items beyond the UK/Cambridge list; IB column below is "n/a" unless it is a design-cycle or digital-citizenship item.
- Earlier audits used for orientation: computing-gap.md, coverage-g4/5/6-computing.md.

## G4 (Y5, US 1B)

| Item | US / UK / Cam / IB | Where taught | Verdict |
|---|---|---|---|
| Variables: set, change, name sensibly | US UK Cam | t01 | full |
| Counters, loops with counters, timers | US UK Cam | t02 | full |
| Input and output devices; ask and answer | UK Cam | t03 | full |
| Selection with comparison, and/or | US UK Cam | t04 | full |
| Plan a program: decompose, design, small first version | US UK Cam IB | t05, t15 | full |
| Coordinates, key controls, collisions, score, random | UK Cam | t06, t07 | full |
| Events and broadcast messages | US (1B-AP-10) UK | t07 (6 mentions) | shallow (mentioned inside collisions; no own practice) |
| Nested loops (repeat inside repeat) | UK KS2 "repetition", Cam stage 5-6 | not found (G5 t03 covers it later) | missing at G4 |
| Clones, multiple scripts running together (parallel) | US 1B-AP-11 | not found | missing |
| Testing: test plan, expected vs actual, debug stepwise | US UK Cam | t08 | full |
| Procedures, parameters, reuse | US 1B-AP-12-14, Cam | t15 | full |
| Compare algorithms (steps, linear vs halving) | US 1B-AP-08 | t16 | full |
| Flowcharts, pseudocode | Cam stage 5-6 | t05 (flowchart 3 mentions); pseudocode not found at G4 | shallow |
| Networks: LAN/WAN, packets, IP, DNS, web vs internet | UK Cam US 1B-NI | t09, t10 | full |
| Search engines, ranking, keywords, ads | UK ("appreciate how results are ranked") | t11 | full |
| Evaluating sources | UK Cam IB | t12 | full |
| Flat-file databases: records, fields, sort, search | UK Y5 Cam | t13 | full |
| Spreadsheet: cells, formulas, SUM, charts, cause and effect | UK Cam US 1B-DA-06/07 | t20 | full on screen |
| Bitmap vs vector pictures, pixel counts | UK Y5 | t19 | full |
| Video planning: storyboard, shots | UK Y5 | t18 | full (planning only) |
| Troubleshooting, system model I-P-O-S | US 1B-CS-03 | t17 | full |
| Sensors and selection in physical computing | UK Y5 | t17, t24 | shallow (traced on paper only) |
| Safety: passwords, footprint, kindness, scams | UK US Cam IB | t14 | full |
| Accessibility, copyright, Creative Commons | US 1B-IC | t21 | full |
| Data representation: binary, sizes (KB/MB), file types | Cam stage 5-6 (memory), UK implied | t23 binary only; file types 3 mentions | shallow |
| Collaborating and communicating online (email, shared docs, netiquette) | UK Y5/Y6, US | t10 (email), nothing on shared documents at G4 (G5 t23 has it) | shallow |
| Chips and circuits strand (extra) | beyond all four | t22-t25 | beyond |

Counts G4: missing 2, shallow 6 (events/broadcast, pseudocode/flowchart, physical computing depth, data representation and file types, collaboration, plus nothing else important).

### G4 new topics
1. **t26 Repeat inside repeat, and things happening at once** (unit u2 Designing a game, or a new unit "Bigger Scratch projects"; needs t02, t07). Goals: trace nested loops and count total repeats (3 x 4); use nested loops to draw or animate patterns; broadcast and "when I receive" to coordinate sprites; clones and parallel scripts, predict the order; fix a bug caused by two scripts changing one variable.
2. **t27 Digital files: types, sizes and shrinking** (unit u7 Creating digital media; needs t19, t23). Goals: choose a file type (image, sound, text, video) and say what its extension means; storage units bit, byte, KB, MB, GB with simple size calculations; idea of compression (smaller file, some detail lost) and why we compress for sharing; sound as samples (idea level); manage files and folders sensibly.
3. **t28 Writing algorithms down: flowcharts and pseudocode** (unit u6; needs t05). Goals: read and draw a flowchart with start/end, process, decision, loop-back; write the same algorithm in pseudocode; convert between a Scratch script, a flowchart and pseudocode; find the error in a given flowchart.

Strengthen: t07 add a 4-6 question Round 4 block on broadcast (events). t24 add worked boundary-value examples for sensor thresholds. t10 add 4 questions on sharing documents and polite replies (netiquette).

Verdict G4. Coverage estimates (my judgement, rough): US 1B about 85%, England Y5 about 85% (video editing, vector drawing and real sensors need devices), Cambridge Stage 5 about 80% (framework not fully read), IB PYP n/a (about 90% on design cycle, digital citizenship). A passing child is equivalent on concepts and above on programming and networks; weaker on events/clones, nested repetition and file/data handling. Not equivalent on hands-on making.

## G5 (Y6, US 1B upper)

| Item | US / UK / Cam / IB | Where taught | Verdict |
|---|---|---|---|
| Variables, selection, loops (repeat/until/forever), quiz project | US UK Cam | t01-t04 | full |
| Nested loops and selection inside loops | UK Cam stage 6 | t03 (10 mentions) | full |
| Decomposition, flowcharts (shapes, decisions), pseudocode | UK Cam 6CT.01-02 | t05 | full (flowchart symbol "subroutine/connector" not verified) |
| Trace tables, syntax vs logic errors, boundary tests | UK Cam US | t06 | full |
| Sensors and outputs; control loop; thresholds; data logging | UK Y6, US | t07, t21 | full on screen |
| Python basics: print, variables, input, int(), if/elif/else, for/range | UK KS3 (early), beyond G5 | t08-t11 | full |
| Functions with parameters and return | US 1B-AP-12-14, Cam subroutine 6CT.05 | t18 | full |
| Linear/binary search, bubble and selection sort, counting steps | US 1B-AP-08, KS3 | t19 | full |
| Random numbers (Python) | KS3 | t04 (selection) 40 mentions, t13 | shallow (checked inside games, no `random` module topic; `import random` not found) |
| Lists in Python | KS3 | t19 only as search/sort data | shallow (taught properly at G6) |
| Internet vs web, packets, search engines | UK Cam | t12 | full |
| Safety: privacy, passwords, phishing, misinformation, cyberbullying | all four | t13, t14 | full |
| Spreadsheets: formulas, functions, relative copy, what-if | UK Y6 Cam 6MD | t15 | full on screen |
| Charts: choose, read, misleading | US 1B-DA-06/07 Cam | t16 | full |
| Planning statistical investigation, designing a data-capture form | Cam 6MD.01-02 | t16 touches charts; forms not found | missing |
| HTML web page creation | UK Y6 | t17 | full on screen |
| 3D models, abstraction | UK Y6 | t22 | full on screen |
| Communication and collaboration online; permissions; licensing | UK Y6, US 1B-IC | t23 | full |
| Computer hardware, OS, troubleshooting steps | US 1B-CS-03 | t20 | full |
| Binary numbers (8 bit), adding, logic gates | beyond Cambridge stage 6; KS3 | t24-t26 | beyond |
| Data representation: text as numbers (ASCII), image pixels, sound, units of storage | Cam stage 6 (memory), UK KS3 | t26 binary; ASCII 96 hits in t19/t26 are binary search not text codes; pixels, sound, compression not found at G5 | missing at G5 (taught later in G4 t19 pixels and G6 t11) |
| Bias, fairness, what AI and machine learning are (idea) | US 1B-IC-20, UK Y6 online safety extended, IB (digital citizenship) | "bias" not found at G5 | missing |
| Digital media: audio/photo editing concepts | UK Y3-Y6 media units | not found | missing (cannot be hands-on on screen) |
| Moral and legal side: data protection, laws on hacking | UK KS3, Cam stage 6 "e-safety" | not found | missing |
| Multi-app creative projects, repurposing artefacts | UK KS3 start | t17, t18 (partly) | shallow |

Counts G5: missing 4 (data forms/statistical investigation, data representation of text/sound, bias/AI, law/digital media), shallow 3.

### G5 new topics
1. **t29 How computers store words, pictures and sound** (unit u8 Chips and circuits or new unit "Data"; needs t26 binary). Goals: ASCII/Unicode as numbers for letters; image as pixel grid with colour depth and file size calculation; sound as samples; storage units; compression idea and lossy vs lossless in one worked example.
2. **t30 Fairness, bias and AI helpers** (unit u7 Systems, models and people; needs t23). Goals: explain what machine learning learns from; show how biased examples give biased results; check an AI answer; privacy of data given to AI; who is responsible for a computer decision.
3. **t31 Collecting data well: forms, surveys and investigations** (unit u5 IT toolkit; needs t15, t16). Goals: plan a statistical question; design a data-capture form with validation (drop-down, number range); enter data into a table; summarise with mean/mode/range and a chart; say what could make the results unfair.
4. **t32 Python lists and random numbers** (unit u6; needs t11). Goals: make a list, index from 0, append, loop over it; `random.randint` and `random.choice`; build a small quiz or dice game using a list; trace outputs.

Strengthen: t17 add a Round 4 block on nesting tags and CSS colour (checks audience-fit); t05 add a flowchart question with a subroutine symbol and connector (Cambridge 6CT.02); t13/t14 add 4 questions each on data protection basics (who may keep your data).

Verdict G5. US Gr5 about 90%, England Y6 about 85% (physical/3D hands-on missing), Cambridge Stage 6 about 75% (framework not fully read, so risky), IB n/a / about 85%. A passing child is above all four in programming and logic, and equivalent on IT toolkit and safety on screen. The weak spots are data representation, forms/statistical investigation, bias and law. Round 4 for t18, t23, t21 has fewer questions (19-20), a little thin.

## G6 (Y7, US Level 2, KS3 start)

| Item | US / UK / Cam / IB | Where taught | Verdict |
|---|---|---|---|
| Python: strings, input, casting, operators incl. // and % | KS3 text language | t02, t03 | full |
| Selection if/elif/else, and/or/not | KS3 US 2-AP-11 | t04, t18 | full |
| for/while loops, infinite loops, accumulators | KS3 | t05, t06 | full |
| Syntax/runtime/logic errors, trace tables | KS3 Cam | t07 | full |
| Project: guessing game with decomposition and pseudocode | KS3 US 2-AP-15/16 | t08 (only 6 practice, 16-20 per round) | shallow (one project, small) |
| Binary, denary conversion, binary addition, overflow | KS3 Cam | t09, t10 | full |
| Text, image, sound representation; sizes | KS3 | t11 (pixel/colour depth 184 mentions, ASCII, sound) | full |
| Compression: lossy vs lossless; run-length | KS3 (Y7-8) | t11 (2 mentions) | shallow |
| File formats (JPEG, PNG, MP3, WAV) | KS3 | not found | missing |
| Hardware: CPU, fetch-decode-execute, RAM/ROM, storage | KS3 | t12 | full |
| System/application software, OS, translators | KS3 | t13 | full |
| Security: passwords, 2FA, malware, phishing | KS3 US 2-NI-05/06 | t14 | full |
| Lists and indexes, list methods | KS3 US 2-AP-12 | t15 | full |
| Functions, parameters, return, scope | KS3 US 2-AP-13 | t16 | full |
| Searching and sorting (linear, binary, bubble, merge idea) | KS3 | t17 | full (selection and insertion sort not found) |
| Boolean logic, gates, truth tables | KS3 explicit | t18, t25 | full |
| Abstraction, models, spreadsheets (COUNTIF, relative/absolute) | KS3 US 2-DA | t19 | full on screen |
| Protocols, TCP/IP, DNS, HTTP, four layers, encryption (Caesar) | KS3 US 2-NI-04/06 | t20 | full |
| Network hardware and performance: router, switch, Wi-Fi vs wired, bandwidth, latency, firewall | KS3 | "bandwidth/latency/firewall" not found; routers in G4 t09 only | missing |
| HTML and CSS page for an audience | KS3 | t21 | full on screen |
| Systems, sensors/actuators, troubleshooting | US 2-CS-03 | t22 | full |
| Bias, ML idea, accuracy, ownership, licences | US 2-IC-20/21 | t23 | full |
| Laws: Computer Misuse Act, data protection/GDPR, copyright law | KS3 (safe, respectful, responsible use) | not found by keyword (searched "gdpr", "data protection", "computer misuse") | missing |
| Wellbeing, screen time, environment/e-waste | KS3, IB | t23 (4 mentions environment); wellbeing not found | shallow |
| Testing in teams, version history | US 2-AP-18 | t22 | shallow (single mention) |
| Dictionaries, files, 2D lists | beyond Y7 | not taught | n/a (beyond) |
| Chips: Ohm's law, adders, hex, wafer, chip design in Python | beyond | t24-t28 | beyond |
| Creative multi-application project (slides + spreadsheet + web page) | KS3 | planning only in t19, t21 | shallow, cannot be fully on screen |

Counts G6: missing 3 (file formats, network hardware/performance, law), shallow 6 (project depth, compression, wellbeing, team testing, multi-app project, sort variety).

### G6 new topics
1. **t29 Making files smaller: formats and compression** (unit u3 Binary; needs t11). Goals: choose a format (JPEG, PNG, GIF, MP3, WAV, ZIP) for a purpose; lossy vs lossless with a worked example; run-length encoding by hand; calculate uncompressed image/sound size and the saving; bit rate and quality trade-off.
2. **t30 Network hardware and speed** (unit u7; needs t20). Goals: router, switch, access point, modem, NIC; wired vs Wi-Fi; bandwidth and latency; calculate download time (file size / speed); firewall and what it blocks.
3. **t31 The law, rights and wellbeing online** (unit u8; needs t14, t23). Goals: Computer Misuse Act (unauthorised access); data protection and your rights; copyright law vs licences; screen time and healthy habits; e-waste and energy cost of computing. Mark this "UK law, other countries have equivalents".
4. **t32 Capstone: a modular Python program with a test plan** (unit u2 or new "Project"; needs t16, t15). Goals: decompose a problem into 3-4 functions; write a test table with normal, boundary and invalid data; use a list and validation; evaluate against the plan; improve it in a second version.

Strengthen: t17 add selection sort and an insertion-sort tracing question to Round 4; t08 add a second, bigger Round 4 block with a mini-project trace; t11 add run-length and lossy/lossless questions to Round 3-4; t22 add team testing, bug report and version history questions.

Verdict G6. US Level 2 about 90%, England Y7/KS3 first year about 85%, Cambridge lower-secondary Stage 7 about 75% (not verified against the framework), IB MYP/PYP n/a. A passing child is equivalent to a good Y7 pupil in Python, binary and algorithms, and above in logic and chips. The gaps are file formats and compression, network hardware, law and wellbeing, and the missing creative project; the last is not possible on screen.

## Things that cannot be done on a screen, with the closest substitute
- Real micro:bit or sensor build: traced code with tables of readings (already done in t17/t21/t22/t24).
- Filming and editing video, recording audio, photo editing: storyboard and file-size/format questions; ask a parent to help the child film a 30-second clip (optional offline task).
- Live shared document or real team: simulate with a "comments and version history" screenshot-style question.
- Running HTML/CSS or real spreadsheet: read-and-predict questions are already used; Python lessons do run in the browser from G7 per the project plan, so a small Pyodide run box could replace some tracing at G5-G6 (not verified whether it exists).
- 3D printing and CAD: counting cubes and scale calculations (done in t22).

## Totals
- Missing items: G4 2, G5 4, G6 3. Shallow items: G4 6, G5 3, G6 6.
- Proposed new topics: G4 3 (t26-t28), G5 4 (t29-t32), G6 4 (t29-t32): 11 in all.
- Doubts: Cambridge framework not read (404; third-party snippets only); CSTA codes from the earlier audit; IB PYP has no computing syllabus; depth was judged from goals and keyword counts, not by reading all lessons; the "typed answer" ratio for Round 4 is not verified; G6 law and wellbeing keyword searches could miss content with different wording.
