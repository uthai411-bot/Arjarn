# Audit 2: EP Computing G1-G3 against US, UK, Cambridge Primary and IB PYP

Courses read: `public/school/g1-computing.json` (25 topics), `g2-computing.json` (22), `g3-computing.json` (27). Current files, not older reports.
Depth of every topic (counted from the files): 10-14 lesson blocks, 6-14 practice questions, 2 check questions, and three rounds (R2 to R4) of about 15-22 questions each. G1 about 1,400 round and practice questions, G2 about 1,260, G3 about 1,600. Question kinds are choice, number and word (typed). So "taught but too little practice" is rare here. The gaps are topics that are absent, not topics that are thin.

## Sources used

| Framework | What I read | Status |
|---|---|---|
| England National Curriculum, Computing, KS1 and KS2 | gov.uk programme of study (fetched) | read |
| Teach Computing Curriculum, KS1/KS2 unit lists | read in the earlier audit `computing-gap.md` | second-hand (earlier audit) |
| Cambridge Primary Computing 0059 framework, Stages 1-4 | fetched, with every learning-objective code (1CT, 1P, 1MD, 1DC, 1CS ... 4CS) from a mirror of the official PDF (pdfcoffee.com copy of the 2021 framework) | read in full. It is a mirror, not cambridgeinternational.org. The Cambridge Primary Checkpoint has no computing paper, so nothing is tested beyond the framework |
| CSTA K-12 standards, Level 1A (G1-2) and 1B (G3-5) | csteachers.org page did not contain the standards. Codes come from the earlier audit, which read the 2017 PDF in full | second-hand. The 2026 CSTA update was not read |
| IB PYP | not fetched. From memory: the PYP has no stand-alone computing subject. Digital skills sit in the transdisciplinary programme of inquiry, the Approaches to Learning (thinking, research, communication, self-management) and Design | **not verified.** My IB percentages are a judgement only |
| NGSS, CCSS | not relevant to Computing | n/a |

Mapping: G1 = US Gr1 (CSTA 1A) = England Y2 (KS1) = Cambridge Stage 2. G2 = Gr2 (1A) = Y3 = Stage 3. G3 = Gr3 (1B) = Y4 = Stage 4.
Verdicts: `full` = taught with practice and checked; `shallow` = touched, or only by implication; `missing` = no lesson, practice or check on it (confirmed by keyword search of lessons, goals, practice, checks and rounds). `ND` = not deliverable on a screen (see section 5).

---

## 1. Benchmark tables

### G1 (Y2, Gr1, Cambridge Stage 2)

| # | Item | Required by | Where taught | Verdict |
|---|---|---|---|---|
| 1 | Follow an algorithm of everyday steps | UK, US 1A-AP-08, Cam 2CT.01 | t03, t04 | full |
| 2 | Order of steps matters; put steps in order | UK, Cam 1CT.06 | t04 | full |
| 3 | Find and correct one wrong step in an algorithm | Cam 2CT.02 | t03, t08 | full |
| 4 | Instructions must be exact and precise | UK, Cam 2CT.03, 2CT.06 | t05 | full |
| 5 | Predict what an algorithm or program does | UK, Cam 2CT.05, 1P.03 | t07 | full |
| 6 | Directional instructions: forward, back, left, right | Cam 1CT.03 | t06 | full |
| 7 | Model a daily routine as an algorithm | US 1A-AP-08 | t03, t04 | full |
| 8 | A program is an algorithm a computer runs; arrow programs on a grid | UK, Cam 2P.01, 2P.02 | t06 | full |
| 9 | Repeat (a simple loop) in a program | US 1A-AP-10, Cam 2P.03 | t09 | full |
| 10 | Debug: find the bad step, fix, test again | UK, US 1A-AP-14, Cam 2P.06, 2P.07 | t08 | full |
| 11 | Programs store data as numbers or symbols | US 1A-AP-09 | t18 | full |
| 12 | Plan instructions for objects on a screen (sprites) | Cam 2P.04 | arrow robot only, no screen objects | shallow |
| 13 | Benefit of working with others when debugging | Cam 2P.05 | none | missing |
| 14 | Decompose a problem into parts | US 1A-AP-11 | none (taught in G2 t08) | missing |
| 15 | Describe the steps and choices made while making something | US 1A-AP-15 | t15 (plan a picture first) | shallow |
| 16 | Give directions to a physical floor robot | UK Y2 robot algorithms, Cam 2P.08 | t06 to t09 on a screen grid | shallow (ND) |
| 17 | Make and read a pictogram with a key | UK, US 1A-DA-06, 1A-DA-07, Cam 2MD.02 | t17 | full |
| 18 | Sort and group things, count each group, read a table | Cam 1MD.02, 1MD.04, UK | t11 | full |
| 19 | Find a pattern in a chart | US 1A-DA-07 | t17 | full |
| 20 | Collect data by hand (tally, form) and with a device | Cam 1MD.03, 2MD.03, 2MD.04 | t17 reads a tally | shallow |
| 21 | Statistical and non-statistical data; how data helps solve a problem | Cam 2MD.05, 2MD.06 | none | missing |
| 22 | Why store data on a computer; store, copy, search, retrieve, delete | US 1A-DA-05, Cam 2MD.01 | t10 (save, name, folder); search and copy are thin | shallow |
| 23 | Create digital content: picture, writing, music, photo | UK KS1, UK Y2 units | t10, t14, t15, t16 | full |
| 24 | Save with a clear name, folders, reopen | UK, US | t10 | full |
| 25 | Keyboard and typing basics | UK | t14 | full (ND for finger practice) |
| 26 | Digital painting and photography | UK Y2 | t15 | full |
| 27 | Digital music: pitch, volume, tempo, pattern | UK Y2 | t16 | full |
| 28 | Choose and operate suitable hardware or software for a task | US 1A-CS-01 | t10, t14-t16 | full |
| 29 | Input and output devices | UK, Cam 1CS.03, 1CS.04 | t01 | full |
| 30 | Common uses of IT beyond school; everyday devices run by computers | UK KS1, Cam 1CS.05 | t02, t25 | full |
| 31 | Hardware v software terms; fix simple problems | US 1A-CS-02, 1A-CS-03, Cam 2CS.01 | t19 | full |
| 32 | Features that make a device easy to use | Cam 2CS.02 | none | missing |
| 33 | Tasks computers do better than people; choose a device for place and purpose | Cam 2CS.04, 2CS.05 | t02 partly | shallow |
| 34 | What a robot is; robots in real life v in stories | Cam 1CS.06, 2CS.06 | none as a concept (robots are only the thing the child programs) | missing |
| 35 | Devices connect to form a network; the internet is many computers worldwide; wired v wireless; the internet is sometimes unavailable | Cam 1DC.01-1DC.04, 2DC.01-2DC.05 | none (keyword check: no network lesson in G1) | missing |
| 36 | Keep personal information private | UK, US | t12 | full |
| 37 | Passwords; log off | US 1A-NI-04, 1A-IC-18 | t20 | full |
| 38 | Tell a trusted adult; be kind online; healthy screen time | UK, US 1A-IC-17 | t13 | full |
| 39 | Life before and after technology | US 1A-IC-16 | t21 | full |
| 40 | Credit the person who made something | US 1A-AP-13 | t15 | full |

Counts G1: 40 items, 28 full, 6 shallow, 6 missing. (Extras we teach that the benchmarks do not ask at G1: circuits, binary 0 and 1, what a chip is, t22-t25. Fine, but not part of the equivalence test.)

### G2 (Y3, Gr2, Cambridge Stage 3)

| # | Item | Required by | Where taught | Verdict |
|---|---|---|---|---|
| 1 | Follow, edit and correct linear algorithms | UK, Cam 3CT.01 | t01, t03 | full |
| 2 | Efficient algorithms are concise; spot repeated steps | Cam 3CT.02, 3CT.03 | t04 | full |
| 3 | Logical reasoning; predict the effect of a change | UK, Cam 3CT.04, 3CT.05 | t03, t07 | full |
| 4 | Decompose a task into smaller sections | UK, US 1A-AP-11, Cam 3CT.06 | t08 | full |
| 5 | Identify the inputs of an algorithm; write an algorithm that turns inputs into outputs | Cam 3CT.07, 3CT.08 | t10 (input, process, output of a task, not of algorithms) | shallow |
| 6 | Sequence in Scratch: read, predict, work out steps and seconds | UK Y3 | t02, t03 | full |
| 7 | Repeat, forever, loop inside a loop, draw a square with Pen | UK, Cam 3P.01 | t04, t05 | full |
| 8 | Events and "when" scripts; two scripts running at once | UK, Cam 3P.03 | t06 | full |
| 9 | Programs with several objects, including a fixed one | Cam 3P.04 | t02, t06, t14 | full |
| 10 | Program gives output from an input device (key, click) | Cam 3P.06 | t06 | full |
| 11 | Change the values in blocks to change the result | Cam 3P.05 | t03 | full |
| 12 | Initialise: reset objects to their start state | Cam 3P.02 | none by name (variables are in t17; reset-to-start is not taught) | missing |
| 13 | Variables: name, value, set, change | US 1A-AP-09, UK | t17 | full |
| 14 | Testing, debugging, learning from mistakes | UK, US 1A-AP-14, Cam 3P.08, 3P.09 | t07 | full |
| 15 | Plan a project in parts before building | US 1A-AP-12 | t08 | full |
| 16 | Benefits of working with others on a program | Cam 3P.07 | none | missing |
| 17 | Write programs for a physical device | Cam 3P.10 | none | missing (ND) |
| 18 | Tally charts and pictograms: collect, make, read | UK, US 1A-DA-06, 1A-DA-07 | t13 | full |
| 19 | Sort and find with yes/no questions (branching database idea) | UK Y3 | t09 | full |
| 20 | Select data by its features to solve a problem | Cam 3MD.06 | t09 | full |
| 21 | Which problems can data answer; use data to decide | Cam 3MD.01 | t13 reads a chart, does not frame problems | shallow |
| 22 | Discrete data v categorical data | Cam 3MD.02 | none | missing |
| 23 | Record data with a device | Cam 3MD.03 | t13, t15 (sound recording) only | shallow |
| 24 | Spreadsheet: rows, columns, cells; format a cell by its data (date, money, text) | Cam 3MD.04, 3MD.05 | none | missing |
| 25 | Animation: frames | UK Y3 | t14 | full |
| 26 | Sequence and repeat sounds | UK Y3 | t15 | full |
| 27 | Poster or desktop publishing for an audience; credit sources | UK Y3, US 1A-AP-13 | t16 | full |
| 28 | Search with keywords; adverts; check facts | UK, US | t11 | full |
| 29 | Input and output devices; input, process, output | Cam 2CS.03 | t10 | full |
| 30 | Hardware and software work together; roles; fix simple problems | Cam 3CS.01, 3CS.02, US 1A-CS-02, 1A-CS-03 | t18 | full |
| 31 | Manual v automatic input devices | Cam 3CS.03 | none | missing |
| 32 | File types on a computer: text, audio, image, video, games | Cam 3CS.04 | only incidental | missing |
| 33 | Computers control machines; Internet of Things; robots in factories | Cam 3CS.05-3CS.07 | t22 mentions factories only | missing |
| 34 | Networks: devices at school and home, wired v wireless, services (files, printing, web), good and bad points, the internet | UK Y3 "Connecting computers", Cam 3DC.01-3DC.03, 1DC.02 | none. Whole network unit starts in G3 t10 | missing |
| 35 | Ciphers: keep a message secret; write and decode letters to numbers | Cam 3DC.04, 3DC.05 | none beyond the G1 symbol code in t18 | missing |
| 36 | Privacy, passwords, kindness, tell an adult | UK, US 1A-NI-04, 1A-IC-17, 1A-IC-18 | t12 | full |

Counts G2: 36 items, 23 full, 3 shallow, 10 missing (of which 1 is ND).

### G3 (Y4, Gr3, Cambridge Stage 4)

| # | Item | Required by | Where taught | Verdict |
|---|---|---|---|---|
| 1 | Count-controlled loops: follow, edit, correct | UK Y4, Cam 4CT.02 | t01, t02 | full |
| 2 | Forever and repeat until | Cam 4CT.01 | t03 | full |
| 3 | Repetition makes algorithms short; predict the outcome | Cam 4CT.03, 4CT.05 | t01, t04 | full |
| 4 | Loop inside a loop | US 1B-AP-10 | t04 | full |
| 5 | Compare algorithms for one task; choose the best | Cam 4CT.04, US 1B-AP-08 | t17 | full |
| 6 | Decompose into sub-routines; follow and write an algorithm that uses one | Cam 4CT.06-4CT.08, US 1B-AP-11 | t16 | full |
| 7 | Algorithms and programs that give different outputs from different inputs | Cam 4CT.09, 4P.05 | t15, t16 (inputs are variables; no typed-input program) | shallow |
| 8 | Selection: if, if-else | UK, US 1B-AP-10 | t05, t06 | full |
| 9 | Combine sequence, selection and repetition; repetition in games | UK Y4, US 1B-AP-10 | t07 | full |
| 10 | Variables, counters, initialise | UK, US 1B-AP-09 | t15 | full |
| 11 | Procedures (own blocks); modify and remix; reuse and credit | US 1B-AP-12, 1B-AP-13 | t16 | full |
| 12 | Test systematically; kinds of bug; fix loop and choice bugs | Cam 4P.07, US 1B-AP-15 | t08, t09 | full |
| 13 | Plan instructions for objects; name the inputs and outputs of a game | Cam 4P.06 | t07 | full |
| 14 | Add comments to code and say why they help | Cam 4P.01 | none ("comment" in the files means online comments) | missing |
| 15 | Work with a partner (take turns); describe the choices made | US 1B-AP-16, 1B-AP-17 | none | missing |
| 16 | Program a physical device: input to output, with count-controlled and forever loops | Cam 4P.08, 4P.09, UK "controlling physical systems" | t13 and t26 teach sensors and logic, but no device-style programs | shallow (ND) |
| 17 | Data logging with sensors | UK Y4, Cam 4CS.03 | t13 | full |
| 18 | Charts, patterns, cause and effect | US 1B-DA-06, 1B-DA-07 | t21 | full |
| 19 | Data v information | Cam 4MD.03 | none | missing |
| 20 | Data, records and fields in a table; the data type of a field | Cam 4MD.05, 4MD.07 | none (no "record", "field", "database" lesson) | missing |
| 21 | Paper v digital databases; advantages and limits of forms | Cam 4MD.01, 4MD.02 | none | missing |
| 22 | Sort data ascending, descending, alphabetical; ask a database one question | Cam 4MD.04, 4MD.06 | t11, t17, t21 touch sorting; no database use | shallow |
| 23 | Spreadsheet: cells, rows, columns, a simple chart | UK, Cam 3MD.04 (carried) | t21 mentions spreadsheets only as go-further | shallow |
| 24 | Network parts; wired v wireless; Wi-Fi v Ethernet | UK Y4, Cam 4DC.03 | t10 | full |
| 25 | Servers and clients | Cam 4DC.01 | t10 (server only; client not named) | shallow |
| 26 | Internet v World Wide Web | Cam 4DC.02, UK | t12 | full |
| 27 | Packets, addresses, routers | US 1B-NI-04, UK | t11 | full |
| 28 | What goes wrong when a network fails | Cam 4DC.04 | none | missing |
| 29 | Encryption: where and why; Caesar and Pigpen ciphers | Cam 4DC.05, 4DC.06 | none | missing |
| 30 | Control systems in everyday life | Cam 4CS.01 | none | missing |
| 31 | Application v system software | Cam 4CS.02 | t22 (operating system named) | shallow |
| 32 | File types have different sizes | Cam 4CS.05 | t18 (one mention) | shallow |
| 33 | What computer scientists do; robots in delivery, transport, health care | Cam 4CS.06, 4CS.07 | none | missing |
| 34 | Computer system parts; troubleshoot a problem | US 1B-CS-01-1B-CS-03 | t22 | full |
| 35 | Audio recording and editing | UK Y4 | t18 | full (ND for a real editor) |
| 36 | Photo editing | UK Y4 | t19 | full (ND for a real editor) |
| 37 | Email and communication services | UK | t20 | full |
| 38 | Search results and ranking | UK | t12 | full |
| 39 | Online safety; basic cybersecurity | UK, US 1B-NI-05 | t14 | full |
| 40 | Computing and society: accessibility, ownership, Creative Commons | US 1B-IC-18-1B-IC-21 | t23 | full |

Counts G3: 40 items, 24 full, 7 shallow, 9 missing (1 of the shallow is ND).

---

## 2. New topics to add (priority order)

Numbering continues after the last topic of each course. Unit names are proposals. None of these needs a prerequisite beyond the ones listed.

### G1 (3 new topics; prerequisites are t01, t02 only)

| Id | Title | Goals | Unit | After |
|---|---|---|---|---|
| g1 t26 | Computers talking to computers | Say that devices can connect to each other to make a network; Say that the internet is many computers joined together all over the world; Tell wired from wireless (a cable or no cable); Say what we cannot do when the internet or Wi-Fi is off | new unit u9 "Networks and robots" | t01, t02 |
| g1 t27 | Robots and what computers are good at | Say what a robot is and name real robots (vacuum, factory arm, delivery); Tell a robot in a story from a real robot; Say jobs computers do better than people (fast, exact, never tired) and jobs people do better; Say what makes a device easy to use (big buttons, clear pictures, sound) | u9 | t01, t06 |
| g1 t28 | Facts we collect (data) | Collect facts by tally and by a simple form; Say that some data are counts and some are words or pictures; Say how a fact helps us decide something; Say why a computer is good at storing and searching facts | u4 "Making and sorting" (or u6) | t11, t17 |

Plus a strengthening block in t08 (see section 3) for "work with a partner when debugging" and decomposition of a task.

### G2 (4 new topics)

| Id | Title | Goals | Unit | After |
|---|---|---|---|---|
| g2 t23 | Networks: how computers connect | Name devices at school and home that join a network; Tell wired from wireless and say one good and one bad point of a network; Name network jobs: share files, printing, the web; Say the internet is a network of networks; Say what happens when a network is not available | new unit u8 "Networks, codes and machines" | t10 |
| g2 t24 | Spreadsheets: rows, columns and cells | Name rows, columns and cells and read a cell name such as B3; Type data in cells and say text, number, date and money cells differ; Add up a column with a simple sum; Sort a table and pick the rows that match; Make a chart from a table and say what it shows | u5 "IT toolkit: data and media" | t13 |
| g2 t25 | Secret codes | Say why people keep messages secret; Write a letter as a number and decode it (A=1); Decode a short message; Say that a code needs a key | u8 | t18 (G1 symbol codes) |
| g2 t26 | Machines that think for themselves: robots, sensors and control | Tell hand input (keyboard, button) from automatic input (sensor, camera); Name file types (text, picture, sound, video, game); Say how a computer controls a machine, with examples (traffic light, washing machine, smart speaker); Say what robots do in factories | u8 | t10, t22 |

### G3 (5 new topics; one optional and ND)

| Id | Title | Goals | Unit | After |
|---|---|---|---|---|
| g3 t28 | Databases: data, records and fields | Say data are raw facts and information is data that means something; Name a table's records and fields; Choose the data type of a field (text, number, date, yes/no); Sort by a field (low to high, A to Z) and filter to answer one question; Tell paper cards from a digital database and say when a form helps | u8 "Data, computers and people" | t21 |
| g3 t29 | Secret messages: ciphers and encryption | Say what encryption is and why websites and messages use it; Encode and decode with a Caesar cipher (shift and key); Encode and decode with a Pigpen cipher; Say why a long key is harder to crack | u4 "Networks and the internet" | t11, t14 |
| g3 t30 | Computers in control, robots and people who build them | Give examples of control systems (heating, traffic lights, automatic doors) and name sensor, processor and output in one; Name robots in delivery, transport and hospitals; Say what a computer scientist, a designer and a tester do; Say what goes wrong when a network or control system fails | u8 | t13, t22 |
| g3 t31 | Teamwork and tidy code | Work as driver and navigator in pair programming (trace a pair-programming story); Write comments that explain a script; Describe the choices made while building (why this loop, why this variable); Say how to give and take feedback kindly | u6 "Better programs" | t16 |
| g3 t32 (optional, ND) | Programming a small device (simulated) | Read a program for a micro:bit-style device: button, light, sound, temperature input; Use a count loop and a forever loop on the device; Predict the device's output from its input; Plan inputs and outputs before coding | u9 or a new unit | t13, t26 |

---

## 3. Existing topics that need strengthening

| Topic | What to add |
|---|---|
| g1 t08 | A block on working with a partner to find a bug; a short decomposition example (split "make a sandwich" or "get to the target" into parts). Closes G1 items 13 and 14 |
| g1 t15 | A prompt to describe the steps and choices after making a picture (G1 item 15) |
| g1 t10 | Search, copy and delete steps; "why keep files on a computer" with 3 more questions (item 22) |
| g1 t06/t09 | A screen-object version of one program (a sprite on a grid) in a worked example (item 12) |
| g2 t03 or t06 | A "reset to start" block: initialise position and variables under the green flag (item 12) |
| g2 t10 | Add "inputs of an algorithm" and a worked algorithm that turns inputs into outputs, with 6 questions (item 5) |
| g2 t13 | Discrete v categorical in the lesson; "which problem can data answer" framing; recording data with a device (items 21, 22, 23) |
| g2 t07/t08 | Benefit of working with others on a program (item 16) |
| g3 t15/t16 | A typed-input script (ask and answer) and a procedure with an input; 6 questions each (item 7) |
| g3 t10 | Name "client" and the client-server pair; add a network-failure lesson block (items 25, 28) |
| g3 t21 | Promote the spreadsheet from go-further to a block with a worked cell-reference example (item 23); depends on g2 t24 |
| g3 t22 | Application v system software (item 31); file sizes: text, picture, sound, video in order of size (item 32) |
| g3 t13 | Add "design a data logger plan" with interval and sensor (supports item 16) |

---

## 4. Honest verdict per grade

The parent question: if a child finishes Botopia G_n and passes, are they equivalent?

**G1.** About 70% of the benchmark items are fully met, 78% counting shallow items at half credit. Against UK KS1 about 90% (every KS1 statute is met; the only gap is real robots, which is ND). Against US 1A about 85%. Against Cambridge Stage 2 about 65% (the whole Digital Communication strand and robots in everyday life are absent, plus the data-type items). IB PYP: cannot score; the inquiry skills and digital citizenship are covered. A passing child matches a Year 2 child in programming, safety and digital content, and is ahead in circuits and binary, but would fail a Cambridge Stage 2 networks question.

**G2.** About 64% full; with shallow at half credit 68%. Against UK Y3 about 85% (the one UK gap is the "Connecting computers" unit). Against US 1A about 90%. Against Cambridge Stage 3 about 55%: no network, no spreadsheet, no cipher, no file types, no control and robots. IB PYP: not scored. A passing child programs better than a Year 3 child (events, variables) but is **not yet equivalent** to Cambridge Stage 3.

**G3.** About 60% full; 69% with shallow at half. Against UK Y4 about 95% (every Teach Computing Y4 unit is met; "controlling physical systems" is ND). Against US 1B about 90% (collaboration is the gap). Against Cambridge Stage 4 about 60% (databases, ciphers and encryption, control systems, computer scientists and robots, comments). IB PYP: not scored. A passing child is above UK Year 4 in programming, but would miss about a third of the Cambridge Stage 4 objectives.

Percentages are my own judgement from the tables (full = 1, shallow = 0.5, ND items excluded where the whole framework item is physical), not an official measure. The UK and US figures are higher than the Cambridge ones because the UK curriculum and CSTA do not name data types, ciphers, control systems or network services at these ages; Cambridge does.

---

## 5. Things a screen cannot deliver, and the nearest substitute

| Item | Substitute used or proposed |
|---|---|
| Programming a floor robot (Bee-Bot style) (UK Y2, Cam 2P.08) | Arrow programs on a grid with a robot piece (already in t06-t09); add a "trace what the real robot would do" question set |
| Programming a physical device such as a micro:bit (Cam 3P.10, 4P.08, 4P.09) | Simulated device programs with predict-the-output questions (proposed g3 t32) |
| Typing with real fingers; real paint, photo, sound and audio tools | The child does the on-screen idea and arithmetic here; a parent can run a real app. t14-t16, t18, t19 already say so |
| Sending a real email, joining a video call, building a chart in a real spreadsheet | Scenario and trace questions (t20); a built-in mini spreadsheet is the best on-screen substitute for g2 t24 |
| Fixing a real computer, opening a device | Troubleshooting plans as ordered questions (t19, t22) |
| Working with a real partner (pair programming, debugging together) | A story with two characters and questions about who drives and who navigates; the parent can sit beside the child |
| Collecting real data (tally in the playground, a class survey) | Data supplied in the lesson; add a "do it at home" suggestion with a form for the parent |
| Network hardware in the real school | Diagrams of a home or school network with labelled parts |

## 6. What I could not verify

- IB PYP scope and sequence: not fetched. Treat the IB statements as a judgement.
- CSTA 1A and 1B codes: second-hand from the earlier audit, not re-read. The 2026 CSTA update was not read.
- Teach Computing unit lists: second-hand from the earlier audit.
- The Cambridge framework text is from a mirror of the 2021 PDF, not the cambridgeinternational.org copy.
- Keyword checks prove a topic is absent from the text, but a short mention inside a lesson block could still exist where I wrote "shallow" or "missing" (for example "initialise" in g2). I did not read every lesson in full, so sample before building.
- Where the hardest round is concerned: all topics have R2-R4 of about 20 items with typed answers; I did not sample every round question for quality.
