# Botopia Curriculum: Grade 1 to a Computer Science Bachelor's

Generated from `botopia-curriculum.json` (version 1). 16 grades, 178 islands, 890 levels. 158 new islands to build (790 levels); the 20 existing islands (levels 1-100) keep their numbers.

## ภาพรวมหลักสูตร (สำหรับผู้ปกครอง)

**ขนาดหลักสูตร:** 16 ชั้นปี มี 178 เกาะ เกาะละ 5 ด่าน รวม 890 ด่าน เป็นเกาะใหม่ที่ต้องสร้าง 158 เกาะ ส่วน 20 เกาะที่มีอยู่แล้วเก็บไว้ทั้งหมดและใส่ไว้ในชั้นที่เหมาะสม แต่ละเกาะมีด่านเรียงกันเสมอ: สอน (Tutorial), ฝึก (Practice), พลิกแพลง (Twist), แก้บั๊ก (Debug) และด่านบอส (Boss)

**เทียบกับชั้นเรียนจริง** (เล่นวันละประมาณ 20 นาที ใช้เวลาเกาะละประมาณ 1-2 สัปดาห์ หนึ่งชั้นปีจึงพอดีกับหนึ่งปีการศึกษา ส่วนเวลาที่เหลือใช้ซ้อมใน Practice Arcade):

| ช่วง | ชั้นในเกม | เทียบกับ | อายุ | จำนวนเกาะ | เมื่อจบช่วงนี้ เด็กทำอะไรได้ |
|---|---|---|---|---|---|
| Little Bots | G1-G3 | ป.1-ป.3 | 6-9 | 24 | ใช้บล็อกภาพสั่งหุ่นยนต์ได้เป็นลำดับ ใช้การวนซ้ำ ฟังก์ชันง่ายๆ และเงื่อนไขแบบมีทางเดียว ทำนายผลก่อนกดรัน หาบั๊กทีละขั้น และรู้จักเลขฐานสองด้วยหลอดไฟ โดยแทบไม่ต้องอ่าน เพราะมีเสียงอ่านให้ทุกด่าน |
| Big Bots | G4-G6 | ป.4-ป.6 | 9-12 | 31 | ใช้ลูปซ้อน if/else และ AND/OR ได้ สร้างฟังก์ชันที่มีพารามิเตอร์ จัดกลุ่มข้อมูลและฝึก AI ด้วยตัวอย่าง เข้าใจไบต์และ ASCII เข้าใจแพ็กเก็ตและความปลอดภัยออนไลน์ และเริ่มอ่านและพิมพ์โค้ดแบบ Python |
| Python World | G7-G9 | ม.1-ม.3 | 12-15 | 34 | เขียน Python จริงได้ ทั้งตัวแปร ลูป ลิสต์ สตริง ดิกชันนารี ฟังก์ชัน การเรียกตัวเอง (recursion) การค้นหา และ try/except เขียนเทสต์ ตรวจสอบข้อมูลที่ผู้ใช้ป้อน และเข้าใจ CPU จำลอง |
| Code Craft | G10-G12 | ม.4-ม.6 (ระดับ GCSE / A-level) | 15-18 | 35 | เขียนอัลกอริทึมเรียงลำดับและค้นหาได้ ใช้คลาสและการสืบทอด รู้จักโครงสร้างข้อมูล (stack, queue, hash table, tree, graph) ใช้ BFS, Dijkstra และ Big-O เข้าใจเครือข่าย ฐานข้อมูล วงจรตรรกะ และความปลอดภัย และทำโปรเจกต์แบบ NEA |
| University | Y1-Y4 | ปริญญาตรีวิทยาการคอมพิวเตอร์ ปี 1-4 | 18-22 | 54 | ได้ครบแกนของปริญญาตรี CS (แนวเดียวกับ MIT และ Oxford): คณิตศาสตร์ไม่ต่อเนื่องและการพิสูจน์ อัลกอริทึมขั้นสูงและ DP ทฤษฎีการคำนวณ ระบบปฏิบัติการ เครือข่าย ฐานข้อมูล คอมไพเลอร์ concurrency และระบบกระจาย machine learning ตั้งแต่คณิตศาสตร์พื้นฐาน การเข้ารหัส และวิศวกรรมซอฟต์แวร์ แล้วปิดท้ายด้วยโปรเจกต์ปีสุดท้าย |

**เป้าหมายปลายทาง:** เด็กที่เล่นจนจบ Y4 จะอ่านโค้ดที่คนอื่นเขียนได้ ทำนายผลได้ หาบั๊กได้ เขียนเทสต์ได้ เลือกโครงสร้างข้อมูลและอัลกอริทึมที่เหมาะกับงานได้ และทำงานในโค้ดเบสขนาดใหญ่ ("Nano's Town" ซึ่งโตขึ้นต่อเนื่องตั้งแต่ G10) เหมือนโปรแกรมเมอร์ที่ทำงานจริง

**ทำไมเด็กไม่เครียด:**
- **เรียนแบบเกลียว (spiral):** ทุกเรื่องกลับมาซ้ำหลายครั้งในระดับที่ลึกขึ้น ตัวอย่างเช่น เลขฐานสองเริ่มจากหลอดไฟ 3 ดวงตอน G3 แล้วขยับเป็น 5 บิต (G4), 8 บิต (G5-G6), เขียนโปรแกรมแปลงเลขฐาน (G7), จนถึงวงจรบวกเลขและ CPU (G12, Y1) ด่าน Twist ทุกด่านดึงเรื่องเก่ากลับมาใช้
- **เรื่องใหม่มีเฉพาะในด่าน Tutorial:** แต่ละเกาะมีเรื่องใหม่ไม่เกิน 1 เรื่องจนถึง G9 และไม่เกิน 2 เรื่องตั้งแต่ G10 ด่านแก้บั๊กมีบั๊กเพียง 1 ตัวใน G1-G3 (และเกือบทั้ง G4) แล้วค่อยๆ เพิ่มเป็น 2 ตัว โดยให้แก้ทีละตัว
- **มีเกาะทบทวนและเกาะพักทุกปี:** เกาะทบทวนไม่มีเรื่องใหม่ ส่วนเกาะพักให้เล่นเป็นทีม เล่นกับพี่น้อง หรือสร้างด่านเอง
- **Practice Arcade และ Creator Mode:** มีโจทย์ฝึกเพิ่มไม่จำกัดในเรื่องที่เรียนแล้ว จึงไม่ต้องฝึกซ้ำในด่านหลัก และเด็กสร้างด่านหรือเกมของตัวเองได้
- **ไม่มีการจับเวลา ไม่มีการเสียความคืบหน้า:** มีคำใบ้ 3 ขั้น ตอบผิดจะได้ดูการรันทีละขั้นแทนการถูกลงโทษ และมีการฉลองเมื่อผ่านด่าน
- **ผู้ปกครองควบคุมจังหวะได้:** ตั้ง Grade Pace ได้ (ไม่ให้ข้ามชั้นเร็วเกินไป) มีโหมด Free Play ให้เล่นเกาะที่ผ่านแล้ว และ Fast Lane ให้เด็กที่เก่งแล้วทำแบบทดสอบเพื่อข้ามบางเกาะได้

> Game text is English (the children are in an English Programme). This overview is Thai for the parent; everything below is English.

## 1. Learning principles

- **Spiral curriculum (Bruner).** Every strand returns many times, each time at a deeper level. One topic has one *home* island where it is taught; later islands *revisit* it in a new form (a dedup ladder, so nothing is taught twice as if new).
- **One new idea per island, on the Tutorial only.** Up to G9 an island adds at most 1 new idea; from G10 at most 2 closely related ideas. Practice consolidates, Twist mixes in an older idea (interleaving), Debug fixes a given broken program, Boss is a small project.
- **PRIMM order.** Predict, Run, Investigate, Modify, Make. The new `predict` kind locks Run until the child has predicted, so reading code is practised for real, from picture programs in G1 to C, SQL, assembly and lambda terms at university.
- **Worked and faded examples (Sweller; expertise reversal).** New ideas start from a faded starter (the program with the last lines missing), not from a blank page and not from 'watch and copy'. From G10 more levels start blank, because experts learn better from problems than from worked examples.
- **Parsons problems.** Ordering given lines (with paired distractors from G8) is used before free writing when syntax is new.
- **Bug-count ladder.** Debug levels have 1 bug in G1-G3 and most of G4 (Glitch Gulch introduces two bugs, fixed one at a time), at most 2 in G5-G9 and usually 2 from G10 (some Debug levels are testlab or code review instead). Little Bots' wrong block glows after one miss.
- **Testing as a habit.** Test maps from G2 ('one program, many maps'), edge-case maps in G4, normal/boundary/invalid data in G7, and measurable test-writing with the `testlab` kind from G8-G9 (kill the mutants; break the claim).
- **Reviews and breathers.** Every grade has at least one review island (no new idea, mixed formats; two in G4-G7 and Y3). G8, G9 and G12 also have a breather island (team play, remixing, Creator Mode), and G1-G6 end with a festival or capstone that only reuses old ideas.
- **Spaced and interleaved practice.** The Practice Arcade generates endless verified variants of learned topics and mixes old topics, so islands can introduce and consolidate without drilling.
- **No stress by design.** No timers on lessons, no lives, no losing progress, 3-step hints, celebrations; wrong predictions turn into a step-by-step replay; failure messages say what the program did, not just 'wrong'.
- **Living codebase.** From the G10 Harvest Hackathon, the project 'Nano's Town' grows across grades (market, dashboard, adventure, timetable, release). Children work inside code written by others, keep tests green, merge, refactor and release, like a real programmer.
- **Second languages for reading.** Python is the only language children write; pseudocode, SQL, Java-style classes, JavaScript, C, assembly, shell and lambda calculus are *read* through `predict` text views with a Python reference, so graduates can read the code they will meet at work.
- **AI and society on every level.** The AI card (reading + question) carries digital citizenship, safety, ethics, history and AI concepts, matched to the age: from 'robots follow rules' in G1 to fairness audits, LLM limits and responsible disclosure at university.

## 2. Strand x grade coverage

Numbers are islands in that grade that list the strand. Every strand appears in every stage, and the counts grow where the school and university syllabi put the weight.

| Strand | G1 | G2 | G3 | G4 | G5 | G6 | G7 | G8 | G9 | G10 | G11 | G12 | Y1 | Y2 | Y3 | Y4 | Total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Programming (PRG) | 6 | 7 | 5 | 9 | 4 | 9 | 11 | 9 | 10 | 7 | 9 | 5 | 5 | 7 | 5 | 4 | 112 |
| Algorithms (ALG) | 5 | 4 | 3 | 8 | 7 | 6 | 3 | 3 | 5 | 5 | 7 | 6 | 9 | 11 | 5 | 8 | 95 |
| Debugging & testing (DBG) | 3 | 2 | 4 | 7 | 2 | 5 | 6 | 2 | 5 | 6 | 4 | 3 | 4 | 4 | 2 | 4 | 63 |
| Data & databases (DAT) | 1 | 1 | 1 | . | 7 | . | 1 | 4 | 2 | 2 | 4 | 2 | 1 | 6 | 3 | 2 | 37 |
| Data representation (REP) | . | 2 | 1 | 1 | 3 | 1 | 1 | 1 | 2 | 3 | 1 | 2 | 1 | . | . | 1 | 20 |
| Computer systems & architecture (SYS) | 2 | 1 | 2 | 5 | 2 | 4 | 1 | 2 | 1 | 2 | 2 | 2 | 2 | 3 | 5 | 2 | 38 |
| Networks & the internet (NET) | 1 | . | 1 | . | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | . | . | 4 | 2 | 16 |
| Security & privacy (SEC) | 1 | 1 | 1 | 2 | 1 | 3 | . | . | 3 | 3 | 2 | 3 | 1 | 1 | 3 | 2 | 27 |
| AI & machine learning (AI) | 1 | . | 1 | 2 | 4 | 5 | 1 | 2 | 1 | 1 | 1 | 3 | 2 | . | 3 | 3 | 30 |
| Maths & theory (MTH) | 3 | 4 | 1 | 2 | 3 | 2 | 4 | 4 | 2 | 3 | 2 | 3 | 11 | 4 | 3 | 7 | 58 |
| Design & software engineering (DES) | 2 | 2 | 3 | 3 | 1 | 3 | 1 | 3 | 3 | 2 | 3 | 2 | 2 | 2 | 1 | 3 | 36 |
| Impacts, ethics & digital citizenship (IMP) | 1 | 1 | 2 | 3 | 4 | 4 | 3 | 5 | 4 | 1 | 1 | 4 | 2 | 1 | 2 | 3 | 41 |

Level kinds used: `py2` 481, `blocks` 160, `NEW_KIND:predict` 114, `sort` 24, `NEW_KIND:bits` 23, `typed-blocks` 23, `NEW_KIND:testlab` 19, `NEW_KIND:project` 19, `train` 12, `chat` 7, `team` 6, `reward` 2.

## 3. Grades

### Little Bots (Grades 1-3, ages 6-9): picture-first, voice-led blocks

#### G1 - Little Bots 1: Steps in Order (age 6-7, 8 islands)

Picture-first and voice-led (littleBots flag). One new action block per island, then a first debugging routine (Step button) and sorting by one attribute. Programs of 2-10 blocks, grids up to 6x6, numbers up to 10 shown as dots. Debug levels have exactly 1 bug, which glows after one miss.

| # | Island | Topic | Objectives (the child can...) |
|---|---|---|---|
| 1 | Hello Meadow | A program is steps in order: meet the Forward block | drag Forward blocks to send Nano to the flag; press Run and watch each block light up in turn; say that the number and order of steps matter |
| 2 | Twirl Garden | Turn Left and Turn Right (colour arrows) change where Nano faces | use a turn block to change Nano's direction; tell Nano's left from right using the colour arrows; build a sequence that goes round one or two corners |
| 3 | Hop Hill | Jump climbs Nano up one step | use Jump to climb one step; tell when to use Forward and when to use Jump; put picture blocks in order for a staircase |
| 4 | Picnic Point | Review: forward, turns and jumps; predict before you run | predict where Nano will stop before pressing Run; put shuffled picture blocks in order; mix forward, turns and jumps in one program |
| 5 | Pebble Pit | Mine clears a rock in front of Nano | use Mine to clear a rock; choose between Mine and Jump for what is in front; place a block at exactly the right moment |
| 6 | Wobble Maze | Bugs are clues: step one block at a time to find where Nano goes wrong | use the Step button to run one block at a time; find the first block where Nano leaves the path; add a missing step or swap a wrong one |
| 7 | Basket Barn | Sort things by one attribute (colour, shape, size) with a picture rule | sort items by colour, shape or size; choose the right attribute for a sorting rule; fix a rule for a sorting machine |
| 8 | Sunny Fair | Festival: forward, turn, jump, mine and debugging together | plan and build a 6-10 block program with all G1 blocks; predict, step and fix a longer program; solve a puzzle that has more than one right answer |

#### G2 - Little Bots 2: Loops and Patterns (age 7-8, 8 islands)

Sequences become repetition: repeat N (dots), patterns inside a loop, comparing programs, pixels as codes, one program for many robots and test maps, and repeat-until-flag. Sorting returns once so it is not forgotten.

| # | Island | Topic | Objectives (the child can...) |
|---|---|---|---|
| 1 | Echo Meadow | Repeat block: do the same step again (dots show how many times) | use a repeat block to do Forward many times; set the repeat dots to match the path; shorten a long program with a repeat |
| 2 | Pattern Grove | Repeat a pattern: put several blocks inside one repeat | spot a repeating pattern in a path; put 2-3 blocks inside one repeat; fix the order of blocks inside a loop |
| 3 | Shortcut Steps | Compare two programs: which uses fewer blocks, which walks fewer tiles | compare two programs that reach the same goal; pick the program that walks fewer tiles; meet a par block count |
| 4 | Marble Maze | Review: repeat, patterns, shortcuts and G1 actions mixed together | predict where a looped program will stop; order a shuffled program that contains a loop; mix loops with jump and mine |
| 5 | Pixel Patch | Pictures are tiny squares (pixels) that can be written as a colour code | paint a picture from a row-by-row colour code; write the code for a small picture; find one wrong item in a picture code |
| 6 | Copycat Docks | One program, many robots, and test maps: the same program must work everywhere | write one program that moves several robots; check a program on 2-3 test maps; spot a program that only worked by luck |
| 7 | Keep-Going Caves | Repeat until at flag: keep going without counting | use repeat-until-flag instead of counting; explain why counting fails when paths change length; put a pattern inside a repeat-until loop |
| 8 | Parade Plaza | Festival: loops, patterns, until, swarms and pixel codes together | combine repeat, until and patterns in one program; encode a small banner as a pixel code; choose until when lengths change |

#### G3 - Little Bots 3: Tricks, Sensors and Signals (age 8-9, 8 islands)

Structure arrives: named tricks (My Move), a one-branch if with the rock sensor, binary lamps, networks as router roads, learning from examples, and a full debugging routine with test maps, remix and credit. Ends with the Little Bots graduation.

| # | Island | Topic | Objectives (the child can...) |
|---|---|---|---|
| 1 | Trick Tree Hollow | Teach Nano a trick (My Move function) once, then use it many times | define My Move and call it several times; break a long path into repeated chunks; fix a trick once to fix it everywhere |
| 2 | Bumpy Quarry | If rock ahead, then mine: Nano decides with a sensor | use if with the rock_ahead sensor; place if inside an until loop; make one program work on quarries with rocks in different places |
| 3 | Lamp Lane | Binary lamps: on = 1, off = 0. Lamps worth 4, 2 and 1 make the numbers 0 to 7 | show a number from 0 to 7 with three 4-2-1 lamps; read lit lamps as a number; see that each lamp is worth double the one before |
| 4 | Puzzle Pier | Review: tricks, if-sensor, until loops and binary mixed together | predict what a program with a trick and an if will do; order a shuffled program with until, if and fn; reuse an old map idea with a new block |
| 5 | Router Roads | Messages travel as packets through router crossroads: pick a working, short route | send a packet-bot from one computer to another through crossroads; find the shortest of several routes; find a new route when a road is blocked |
| 6 | Teach-a-Bot Orchard | Learning from examples: a machine that learns can make mistakes, and more examples help | teach a classifier by adding labelled picture examples; see that a learning machine makes mistakes; fix a machine that has too few examples |
| 7 | Bug Detective Hall | Debugging routine: read, predict, test, change one thing. Remix a friend's program and give credit | follow read, predict, test, change one thing; find which test map breaks a program; remix someone's program and keep their trick |
| 8 | Bridge Builders Fair | Little Bots graduation: plan, build bridges, and program with tricks, ifs and loops | plan a route before coding; combine fn, if and until in one program; make a program work on 2 test maps; build bridges with the avatar and then program Nano across |

### Big Bots (Grades 4-6, ages 9-12): blocks with words, labs, first typed Python

#### G4 - Big Bots 1: Words, Loops and Decisions (age 9-10, 10 islands)

Blocks now carry words (read-aloud stays on by default, dots shown next to digits). Restates G1-G3 ideas formally (existing Sprout Isle, Loop Mines, Sensor Forest), then adds nested loops, choosing the right loop, 5-bit binary and a planned debugging strategy. Little Bots graduates get a 'skip to Boss' offer on the first islands. Debug levels: 1 bug, at most 2 in Glitch Gulch.

| # | Island | Topic | Objectives (the child can...) |
|---|---|---|---|
| 1 | **Sprout Isle** (existing #1) | Sequences, turns and your first bug | build a sequence of move, turn and jump blocks to reach a goal; predict which way Nano faces after a turn; run a program, watch where it goes wrong and fix that step |
| 2 | **Loop Mines** (existing #2) | Loops, patterns and shorter programs | spot a repeating pattern and put it inside a Repeat block; mine rocks with the Mine block inside a loop; check both the blocks inside a loop and its repeat count |
| 3 | Nesting Nook | Loops inside loops: squares, terraces and rows of trees | find a pattern that repeats inside another pattern; build a Repeat inside a Repeat; work out total moves as outer times inner |
| 4 | Daisy Dell | Review day: sequences, loops and nested loops in new places | predict where a looping program stops before running it; put shuffled blocks in the right order; make one program work on two maps |
| 5 | **Sensor Forest** (existing #3) | If / else and sensors | use repeat-until with the at-flag sensor; choose a direction with if/else and path sensors; spot a wrong sensor in an If block |
| 6 | Fork Falls | Choosing the right tool: repeat N, until, while or if, and testing edge-case maps | choose between repeat N, until, while and if for a job; explain when an Else is needed and when it is not; test one program on edge-case maps such as no rocks or a flag right in front |
| 7 | Bit Bay | Binary: 5 on/off cards count from 0 to 31 | make any number from 0 to 31 with bit cards; read a binary number from lit cards; explain that each card is double the one before |
| 8 | Lantern Lane | Review at night: until, if/else, loops and binary in the lantern city | trace which branch of an if/else runs at each corner; replace a fixed route with a general sensor program; fix a program that uses the wrong sensor |
| 9 | Glitch Gulch | Bug hunting: predict, test, change one thing, run again | predict where a buggy program stops and locate the bug; fix two bugs one at a time, re-running after each; test edge cases such as no rocks or a flag right in front |
| 10 | Carnival Cove | Grade 4 festival: plan a ride with requirements, build it, test it with a friend, improve it | check a program against a list of requirements; take driver and navigator roles in pair programming; improve a friend's remixed program and credit them; combine loops, nested loops and decisions in one project |

#### G5 - Big Bots 2: Counting, Data, Logic and Bits (age 10-11, 10 islands)

Efficiency (a counter block, counting steps, linear search), data rules, Boolean AND/OR/NOT, 8-bit numbers and pixel pictures, machine-learning testing, packets and security rules. Opens with a welcome-back review; Debug levels have at most 2 bugs (1 in the welcome-back island).

| # | Island | Topic | Objectives (the child can...) |
|---|---|---|---|
| 1 | Homecoming Hollow | Welcome back: warm up loops, until, if/else and binary after the break | predict a nested-loop program's stop tile; write an until + if program again without help; fix a program with one bug |
| 2 | Tally Trail | A counter remembers a number: count steps to compare programs, and linear search checks each spot in turn | use the counter block to count gears or steps; choose the faster of two programs by counting; write a linear search with until and if; explain best and worst case |
| 3 | **Data Farm** (existing #4) | Data tables, sorting and filtering | describe an object as numbers (features); find a cut-off number by sorting a table; order rules so the first match wins; fix bad data and wrong rule order |
| 4 | Twin Gate Glade | AND, OR, NOT: join two checks into one decision | make an AND decision with rule order or an If inside an If; make an OR decision with two rules that lead to the same basket; use Otherwise/Else as NOT; fill a small truth table |
| 5 | Paper Kite Cliffs | Mid-year review: counting, binary, data rules and AND in new places | count the steps of a search program; make and read 5-bit numbers again; combine rules with AND by order; fix two bugs in a climbing program |
| 6 | Pixel Palace | 8 bits count to 255, and a black-and-white picture is rows of bits | make and read numbers up to 255 with 8 bits; decode and encode a 1-bit pixel picture; fix one wrong pixel or bit |
| 7 | **Nano's Training Hall** (existing #5) | Testing, counting and accuracy | add helpful examples near the border between groups; find a missing group that causes bias; fix wrong labels; explain why an AI must be tested on new data |
| 8 | Packet Pier | Messages travel in small packets with addresses, and routers pass them along | program a packet to follow cables to a server; make one router program work on different networks; explain client and server |
| 9 | Keystone Keep | Security rules: judge passwords and messages with if-rules; two locks are safer than one | write rules that tell strong from weak passwords; spot phishing signs as features; explain two-factor login as an AND check; order rules so a dangerous message is never called safe |
| 10 | Maker Meadow | Grade 5 science fair: collect data, sort it, train Nano, program the show, as a team | investigate data and choose a conclusion; train and test a classifier for a real job; share work in a team with roles; combine search, decisions and loops in one program |

#### G6 - Big Bots 3: Functions, Bytes and First Python (age 11-12, 11 islands)

Functions with number parameters, events, bytes and ASCII, then reading typed code before writing it (Reading Reef), typed Python blocks (existing Smart City), error messages, and a graduation launch. Typed levels offer a tap-to-insert snippet palette and autocomplete.

| # | Island | Topic | Objectives (the child can...) |
|---|---|---|---|
| 1 | **Reward Maze** (existing #6) | Functions and harder debugging | define and call a function; combine a function with a loop; explain how rewards shape what an AI learns; spot a reward that teaches the wrong goal |
| 2 | Recipe Ridge | Give a skill a number: one block like Climb(3) works for any size | define a named block with a number parameter; call the same block with different numbers; replace repeated chunks of different sizes with one parameter block; build a block that calls another block |
| 3 | **Chatty Harbor** (existing #7) | Events and messages | explain a message as an event; map keywords to intents; remove a keyword that matches too much; add a fallback reply |
| 4 | Driftwood Docks | Review: functions, parameters, events, and testing a trained model | trace which function call is running and where Nano is; put a function definition and its calls in order; check a model on a hidden exam set; fix a chatbot that matches the wrong intent |
| 5 | Byte Bazaar | 8 bits make a byte; letters are bytes too (ASCII) | convert between binary and denary up to 255 both ways; decode and encode a word with ASCII codes; mix a colour from three bytes |
| 6 | Reading Reef | Read Python-shaped code before you write it: for, def, while and if in typed form | predict where a typed program leaves Nano; match a block program to its typed translation; spot the one typed line that differs from a working version |
| 7 | **Smart City** (existing #8) | Python, robot swarms and putting it all together | type a for loop with indented lines; define a command with def and reuse it; write a while + if/else program for many maps; run one program on a swarm |
| 8 | Typewriter Tides | Review in typed blocks: read, order and translate Python | predict what a typed program does; order typed lines with correct indentation; translate a block program into typed Python; fix an indentation bug |
| 9 | Hiccup Hollow | Error messages are clues: syntax errors stop the program, logic errors make it do the wrong thing | read an error message and find its line; fix syntax errors such as a missing colon or a misspelt name; find a logic error by testing; sort bugs into syntax and logic errors |
| 10 | Webpage Weir | How a web page loads: a request travels to the server and many response packets come back | program a request packet to reach a server using a parameter function; run one program for several packets at once; predict the path a response takes back; fix a packet that loops forever |
| 11 | Launchpad Lagoon | Grade 6 graduation: requirements, a plan, typed code, partner testing and a launch | turn a written plan (pseudocode) into ordered code; build to a requirements checklist; review a teammate's code; run one typed program on a swarm |

### Python World (Grades 7-9, ages 12-15): real Python

#### G7 - Python World 1: Real Python, Variables and Logic (age 12-13, 11 islands)

Real Python (py2) for robot ideas the child already knows, then variables, // and %, elif and and/or, Booleans and truth tables, while-loop counters, binary and hex. Two review islands because this is the hardest transition year. Predict Tutorials use the predict kind so the answer cannot be copied by pressing Run.

| # | Island | Topic | Objectives (the child can...) |
|---|---|---|---|
| 1 | Indent Inlet | Your first real Python: robot moves, for-range loops, while loops, indentation and reading error messages | write robot programs in real Python using forward(), left(), right(), jump(), mine(); repeat moves with for i in range(n) and while not at_flag(); indent loop bodies correctly; read an IndentationError or NameError and fix the named line |
| 2 | **Variable Valley** (existing #9) | Variables, print, number sensors and functions with inputs | store and change a value in a variable; print values and text; read number() tiles into variables; pass a number into a function as a parameter |
| 3 | Remainder Ranch | Whole-number maths: // and %, and turning numbers into text with str() and int() | use // and % to split a total into groups and leftovers; tell int and str values apart; convert with str() and int() to join text and numbers; trace a short program |
| 4 | **Logic Lighthouse** (existing #10) | elif, and / or, comparing text, and a maze algorithm | choose between several cases with if/elif/else; combine conditions with and/or; compare strings; follow a wall-following maze algorithm |
| 5 | Boolean Brook | Booleans True/False, not, truth tables, and gates AND, OR, NOT and XOR | store a condition in a boolean variable; print a truth table for AND, OR, NOT and XOR; build a gate from and/or/not |
| 6 | Tracer's Labyrinth | Review: trace, predict, shorten and fix using everything so far in Python | trace a loop with an accumulator in a table; predict the printed output of a 10-line program; shorten a long program with a function and a loop; fix a wrong elif order |
| 7 | Countdown Cove | while loops with counters and accumulators; testing with normal, boundary and invalid data | write a while loop with a counter that stops correctly; add up values inside a loop; decrement a TTL counter each hop and drop the packet at 0; choose normal, boundary and invalid test inputs |
| 8 | Hex Hollow | Binary and hexadecimal with // and %, built as text with str() | convert a number to binary using % 2 and // 2 in a loop; turn a value 0-15 into a hex digit with an if/elif chain; write an RGB colour as six hex digits |
| 9 | Rewind Rapids | Review 2: while counters, booleans, binary and hex mixed together | predict the output of a while loop with a counter; order a binary converter; fix a boolean bug in a loop condition |
| 10 | Feature Fields | Classification: features, labels, if-rules, training vs test examples, bias | name the features and the label of an example; write if-rules that classify an example; check a rule on test examples it has not seen; explain how unbalanced training data causes bias |
| 11 | Festival Flats | G7 capstone: design brief, success criteria and versions in a small Python program | read a design brief and list success criteria; check a program against its criteria; compare two versions of a program to find what broke; build a small program with variables, //, %, elif and while |

#### G8 - Python World 2: Functions, Lists, Text and Data (age 13-14, 11 islands)

Functions with parameters, lists and statistics, strings and slicing, return values and a learning loop, sound and image as data, halving search, tuples and packets, decision trees, and a team market project. One review island and one breather island (team and Creator Mode).

| # | Island | Topic | Objectives (the child can...) |
|---|---|---|---|
| 1 | Helper Hamlet | def with parameters in Python: split a task into named helper functions | define and call a Python function with parameters; split a task into named helper functions; use a helper inside another helper; knows a function must be defined before it is called |
| 2 | **List Canyon** (existing #11) | Lists, indexes, append and simple statistics | make a list and read items by index; append items in a loop; loop over a list; compute total, mean, max and min |
| 3 | Slice Orchard | Strings and slicing [a:b:step], and string methods (upper, lower, strip, split, join, replace) | slice strings and lists, including negative indexes and steps; clean text with strip, lower and upper; split a line into parts and join parts into a line; turn a binary string back into a number |
| 4 | **Neural Peak** (existing #12) | Functions that return values, and a learning loop | write a function that returns a value; compute weight * input + bias; follow a loop that improves a guess from errors |
| 5 | Clockwork Caves | Review: functions, lists, strings and return in mixed puzzles, with a program-counter preview | predict a list built by a loop and a function; spot the wrong line among paired distractors; trace a program counter stepping through a list of commands; fix a too-early return |
| 6 | Soundwave Shore | Sound and images as data: samples, file size, and lossy vs lossless | store a sound wave as a list of samples; compute image and sound file size from their settings; explain lossless vs lossy and which can be undone |
| 7 | Guess Grotto | Halving search: guess the number, count the steps, compare with linear | find a secret number by halving the range with low, high and mid; count the steps an algorithm takes; compare linear and halving search; knows halving only works when items are in order |
| 8 | Packet Plaza | Tuples: packets as (number, text) pairs that are split, reordered and reassembled | make and unpack tuples such as (seq, text); split a message into numbered packets with slicing; reassemble out-of-order packets with sorted(); detect missing packets that need resending |
| 9 | Sibling Studio | Breather island: no new idea. Build, share and remix levels, and work with a partner robot | design a small level for someone else; coordinate two robots that share a narrow bridge; give kind, specific feedback on a program |
| 10 | Decision Tree Grove | Decision trees as nested ifs, and accuracy as correct out of total | read and write a decision tree as nested if/else; measure accuracy as correct/total on labelled examples; choose the question that splits data best; explain why a keyword chatbot fails on tricky sentences |
| 11 | Makers' Market | G8 capstone: split a project into functions, test a teammate's helper, and integrate | plan a project as a task board; write test cases that catch a broken helper; use a teammate's function from its description without changing it; find an integration bug between two parts |

#### G9 - Python World 3: Structure, Search and Safety (age 14-15, 12 islands)

2D grids, scope and testing, recursion (existing Function Forge), searching (existing Search Sands), dicts and sets, errors with try/except, input safety, a toy CPU, honest data, and a software-lifecycle capstone. Testlab (test-writing) starts here. One review and one breather island.

| # | Island | Topic | Objectives (the child can...) |
|---|---|---|---|
| 1 | Grid Glen | 2D lists (grids): rows, columns and nested loops; images as grids | read and change grid[row][col]; loop over a grid with nested loops; flip and invert an image grid; turn robot sensor readings into a 2D map |
| 2 | Scope Springs | Which box does a name point to? Local vs global, shared lists (aliasing), pure functions and assert | predict which variable a function uses; explain two names for one list and make a copy; write pure functions that take parameters and return results; write test cases that catch a buggy version |
| 3 | **Function Forge** (existing #13) | Functions that return values, and recursion | write functions that return values; write a recursive function with a base case; trace recursive calls |
| 4 | **Search Sands** (existing #14) | Searching: linear search and binary search | write linear search; filter and find the best item; write binary search on sorted data |
| 5 | Checkpoint Cliffs | Review: grids, scope, recursion and searching in mixed puzzles | predict the output order of a recursive function; pick the right line among paired distractors in binary search; trace a nested grid loop; fix two bugs in one program |
| 6 | Lookup Library | Fast lookup by key: dicts (key to value) and sets (is it in?) | create a dict and look up values by key; use in and .get() to handle missing keys; use a set to remove duplicates and test membership; model a DNS lookup with a dict |
| 7 | Oops Outpost | Errors you can catch: try/except, raise and clear error messages | catch ValueError with try/except; raise an error with a clear message for bad input; let good input continue after a bad one |
| 8 | Guardian Gardens | Never trust input: validation, allow-lists, login lockout and firewall rules | validate input with an allow-list; lock an account after repeated failures; write firewall rules with and/not in; block a command string that sneaks in extra commands |
| 9 | Remix Yard | Breather island: no new idea. Upgrade old programs, remix a level, play a team challenge | rewrite an old block program in clean Python; remix someone's level and credit them; coordinate with a partner robot |
| 10 | Register Refinery | A toy CPU: memory list, PC and ACC registers, and the fetch-decode-execute loop | trace PC and ACC through a tiny program; write a short straight-line program for the toy CPU; explain why an 8-bit ACC wraps past 255; read a memory dump in hex |
| 11 | Data Detective Dock | Honest numbers: mean vs median, outliers, chance vs exact probability, and text bar charts | compute mean and median and explain how an outlier affects them; compare a simulated dice frequency with the exact probability; draw a text bar chart |
| 12 | Milestone Mesa | G9 capstone: the software lifecycle: requirements, tests first, build, changing requirements, code review | turn requirements into test cases before coding; extend a program for a new requirement without breaking old tests; review code and spot a seeded issue; build a validated multi-function system with dicts |

### Code Craft (Grades 10-12, ages 15-18): GCSE / A-level depth

#### G10 - Code Craft 1: Tracing, Sorting, Codes and Objects (age 15-16, 11 islands)

GCSE / M.4 level. Tracing and assert, sorting algorithms, ciphers, compression, error detection, logic circuits, tables and queries, and classes. At most 2 related ideas per island; Debug levels have exactly 2 bugs. Starts the living codebase 'Nano's Town' (project kind) in the Harvest Hackathon.

| # | Island | Topic | Objectives (the child can...) |
|---|---|---|---|
| 1 | Prediction Pond | Trace tables, predicting output, and writing tests as predictions | fill a trace table for a loop with 2-3 changing variables; predict the exact printed output of a 10-15 line program; turn exam-style pseudocode into Python; write test cases that catch buggy versions |
| 2 | **Sort Station** (existing #15) | Sorting algorithms and counting their steps | swap two items using a temporary variable; code one bubble pass and a full bubble sort; count swaps and comparisons; explain why insertion sort is quick on nearly-sorted data |
| 3 | Merge Mill | Merge sort: divide and conquer, and comparing how sorts grow | merge two sorted lists with two pointers; explain split-until-one-then-merge; count comparisons and compare bubble sort with merge sort as n doubles; sort records with sorted(key=a named function) |
| 4 | **Cipher Citadel** (existing #16) | Text, binary numbers and ciphers | loop over text and build a new string; encode and decode a Caesar cipher with ord, chr and %; convert denary to binary and back; use a check digit to detect errors |
| 5 | Squeeze Springs | Compression: shorter codes for common letters (prefix codes) and dictionary compression | encode and decode with a prefix-free code table; measure bits saved against 8 bits per character; replace repeated words with short codes (dictionary compression); choose lossy or lossless for a situation |
| 6 | Midway Marsh | Review: traces, sorts, ciphers and compression mixed together | predict a mixed program; order a merge step among distractors; fix two bugs in a cipher-plus-sort program |
| 7 | Checksum Creek | Error detection (parity bits and checksums) and how long a transfer takes | add and check an even-parity bit; compute a checksum and ask for a resend; calculate transfer time from file size and bandwidth |
| 8 | Gate Garden | Boolean algebra: De Morgan's laws and 3-input circuits, ending in a half adder | show two expressions are equal by comparing truth tables; print an 8-row table for a 3-input circuit; turn a written rule into a circuit; build a half adder from XOR and AND |
| 9 | Record Vault | Tables of records and queries: SELECT, WHERE, ORDER BY, and primary keys | store a table as a list of dict records with a primary key; write WHERE and ORDER BY filters in Python; read a short SQL query and predict its rows; use a dict index for fast lookup by key |
| 10 | Blueprint Boulevard | Classes and objects: attributes, methods and __init__ | define a class with __init__ and attributes; write methods that read and change an object's state; make many objects from one class and keep them in a list; explain an object as data plus behaviour |
| 11 | Harvest Hackathon | Team project: requirements, test plan, build, evaluate; the start of the living codebase 'Nano's Town' | turn a user story into requirements and test cases before coding; test with normal, boundary and invalid data; revert a teammate's bad change; work inside a multi-file project |

#### G11 - Code Craft 2: Data Structures, Objects and Data (age 16-17, 12 islands)

A-level Year 12 / M.5. Big-O intuition, dictionaries, stacks and queues, recursion, hash tables, inheritance and encapsulation, linked lists and trees, assembly, joins, and a data-science project. One review island; data-structure Debug levels use testlab.

| # | Island | Topic | Objectives (the child can...) |
|---|---|---|---|
| 1 | Growth Gardens | Big-O: counting steps and how programs grow | count how many times a loop body runs as a formula of n; classify code as O(1), O(log n), O(n), O(n log n) or O(n^2); predict what happens when n doubles; rewrite an O(n^2) check as O(n) with a set |
| 2 | **Dictionary Delta** (existing #17) | Dictionaries, counting and cleaning data | look up values with d.get(key, default); count items with a dictionary; clean messy readings before computing a mean; build a parse-clean-group-decide pipeline |
| 3 | Pancake Pantry | Stacks and queues: push, pop, enqueue, dequeue | use a list as a stack with append and pop; use collections.deque as a queue; match brackets with a stack; choose a stack or a queue for a problem |
| 4 | **Recursion Ridge** (existing #18) | Recursion, memoisation and depth-first search | write a recursive function with a base case and a smaller case; speed up recursion with a memo dictionary; recurse over trees; explore with backtracking |
| 5 | Hash Hollow | Hash tables from scratch, and storing passwords as salted hashes | write a hash function that maps text to a bucket; build a hash table with chaining (put and get); explain collisions and why average lookup is O(1); store a password as a salted hash, never as plain text |
| 6 | Revision Rocks | Review: Big-O, dictionaries, stacks, queues, recursion and hashing | predict mixed data-structure code; trace recursion with the stack it uses; fix two bugs in a data-structure program |
| 7 | Heirloom Hall | Inheritance and polymorphism: subclasses that share and override behaviour | make a subclass with super().__init__ that extends a parent class; override a method so different objects respond to the same call; match a class diagram to code; read a Java-style class and predict what it does |
| 8 | Capsule Cove | Encapsulation: objects that protect their own data and raise specific errors | protect an object's data with validating methods; raise and catch specific exceptions in methods; choose which errors to catch and which to let through |
| 9 | Treehouse Thicket | Linked lists and binary search trees built from node objects | build and walk a linked list of Node objects; insert into and delete from a linked list; insert into and search a binary search tree and print it in order |
| 10 | Opcode Quarry | Assembly language with branches: loops at machine level and addressing modes | trace a Little-Man-style program with BRZ and BRA; write a counting loop in assembly; explain immediate, direct and indirect addressing |
| 11 | Join Junction | Linking tables: joins on a key, and GROUP BY with counts and sums | join two tables on a key with a nested loop and with a dict index; GROUP BY a column and aggregate; output rows as JSON-style text |
| 12 | Discovery Fair | Data-science project in sprints: clean, analyse, chart honestly, conclude; extend Nano's Town | plan a data project as small sprints; compute mean, median, mode and range; spot a misleading chart or a biased sample; read a diff between two versions |

#### G12 - Code Craft 3: Paths, Machines and Safety (exam year) (age 17-18, 12 islands)

A-level Year 13 / M.6, kept the lightest content grade: 7 new-idea islands, 2 reviews/breathers, 2 existing islands and a capstone. Functional style, adders and two's complement, BFS (existing Graph Galaxy), Dijkstra and A*, protocol layers, sharing the CPU and a first race condition, state machines, injection, ML (existing AI Summit), and an NEA-style project in Nano's Town.

| # | Island | Topic | Objectives (the child can...) |
|---|---|---|---|
| 1 | Lambda Lagoon | Functional style: lambda, comprehensions and pure functions | write list and dict comprehensions with conditions; sort and filter records with lambda keys; explain pure functions vs side effects |
| 2 | Circuit Cellar | How a CPU adds: full adders, ripple carry, two's complement and bit masks | build a full adder from two half adders; add 8-bit numbers bit by bit and detect overflow; convert to and from 8-bit two's complement; test, set and clear flag bits with masks |
| 3 | **Graph Galaxy** (existing #19) | Grids, graphs and breadth-first search | find cells in a 2D grid map; convert facing and directions to grid moves; run BFS to find shortest distances; rebuild and drive the actual shortest route |
| 4 | Basecamp Bluff | Review: functional style, adders, BFS and earlier data structures | predict a comprehension, an adder and a BFS order; fix two bugs in a graph program; choose the right structure for a task |
| 5 | Waypoint Woods | Weighted shortest paths: priority queues, Dijkstra and A* | use heapq as a priority queue; run Dijkstra on a weighted grid and explain why BFS fails there; add a Manhattan-distance heuristic (A*) and count fewer expansions |
| 6 | Stack Spires | How the web works in layers: encapsulation, DNS with caching, and HTTP requests | wrap and unwrap data through application, transport, internet and link layers; parse an HTTP request into method, path and headers; cache DNS answers with a time-to-live; read a short JavaScript fetch and predict what it requests |
| 7 | Timeslice Tower | Sharing the CPU: first-come-first-served and round robin, and why two programs sharing data can clash | simulate first-come-first-served and round-robin scheduling and print waiting times; list the interleavings of two tiny programs; find the interleaving that loses an update |
| 8 | Encore Estuary | Breather island: no new idea. Team builds, remixes and a creative showcase | coordinate with a partner robot; remix an earlier project with credit; build a small showcase in Creator Mode |
| 9 | Turing Trail | Finite state machines and simple patterns; a first look at Turing machines | run a finite state machine from a transition table and print ACCEPT or REJECT; design a small FSM for a rule; control the robot with a state machine; predict what a simple Turing machine writes |
| 10 | Sentinel Shoals | Secure coding: injection and allow-list validation | find and fix an injection bug where input is pasted into a query; block bad input with an allow-list; think like an attacker to find an input that breaks a check |
| 11 | **AI Summit** (existing #20) | k-nearest neighbours, perceptrons and testing models | classify with nearest-neighbour distance; use k-voting to resist noisy labels; choose a model with a separate test set; update perceptron weights from errors |
| 12 | Capstone Cape | NEA-style project in Nano's Town: spec, tests first, modules, profiling, evaluation | write a spec with success criteria and acceptance tests before coding; split a program into classes and modules with clear interfaces; profile a slow part with step counts and fix it; evaluate the finished program against its criteria |

### University (Years 1-4, ages 18-22): a Computer Science bachelor's

#### Y1 - University Year 1: Foundations of Computer Science (age 18-19, 13 islands)

Like a first university year (MIT 6.100/6.1200-style, Oxford Prelims): functional programming and closures, proof and induction, discrete maths (counting, number theory, probability), asymptotic analysis, digital logic up to a gate-level CPU, linear algebra and numerical methods. Every island has a worked example first; proofs are checked by running counterexample searches, not by marking prose. One review island and a module project in Nano's Town.

| # | Island | Topic | Objectives (the child can...) |
|---|---|---|---|
| 1 | Freshers' Wharf | Orientation: professional Python habits: style, docstrings, small functions, reading a stack trace, aliasing | write a function with a docstring and clear names; read a multi-level stack trace to the line that failed; explain aliasing and copy lists correctly; split a long script into small testable functions |
| 2 | Closure Cay | Functions as values: higher-order functions, closures, reduce/fold and currying | pass and return functions; write a closure that remembers state (a counter maker); write fold/reduce by hand and express sum, max and map with it; curry a two-argument function |
| 3 | Proof Plateau | Proofs and counterexamples: direct proof, contradiction, invariants, and why one counterexample is enough | test a claim on many cases and find a counterexample; state a loop invariant and check it at every step; tell a proof from 'it worked on examples'; use a parity invariant to show a goal is impossible |
| 4 | Bramble Burrow | Induction and recursion on structures: trees as tagged tuples, structural induction, backtracking search | define a recursive data type with tagged tuples ('leaf', v) / ('node', l, r); write recursive functions by cases that match the type; explain the induction step behind a recursive function; solve a backtracking puzzle such as N-queens |
| 5 | Midterm Market | Review: closures, proofs, induction and recursion mixed together | predict closure and recursion output; find a counterexample to a false claim; review a pull request for 2 seeded issues |
| 6 | Counting Coves | Counting: product and sum rules, permutations, combinations, pigeonhole and inclusion-exclusion | count arrangements with the product rule; compute permutations and combinations with your own functions; use the pigeonhole principle to prove a repeat must exist; check a counting formula by brute force |
| 7 | Asymptote Atoll | Formal growth: O, Theta and Omega, loop analysis, recurrences by unrolling, space complexity, and the sorting lower bound | state f = O(g) with constants and check it numerically; derive the step count of nested and halving loops; unroll T(n) = 2T(n/2) + n; explain why comparison sorting needs about n log n comparisons |
| 8 | Modulo Moorings | Number theory: divisibility, gcd by Euclid, modular arithmetic, inverses, fast power and a toy RSA | compute gcd with Euclid's algorithm and the extended version; do arithmetic mod n and find inverses; write square-and-multiply modpow; encrypt and decrypt with a toy RSA key (modulus below 9 x 10^7) |
| 9 | Flip-Flop Foundry | Sequential logic: latches, flip-flops, registers, a clock, a counter and a datapath, up to a tiny gate-level CPU | simulate an SR latch and a D flip-flop tick by tick; build a register and a binary counter from flip-flops; wire an ALU and registers into a datapath; run a tiny CPU built from your parts to drive Nano |
| 10 | Matrix Meadows | Linear algebra: vectors, matrices, matrix-vector and matrix-matrix products, transformations, and solving small systems | add vectors and compute dot products; multiply matrices with nested loops; rotate and scale points with integer matrices; solve a 3x3 system by elimination |
| 11 | Newton's Knoll | Floating point and numerical methods: rounding error, derivatives by small steps, bisection and Newton's method | explain why 0.1 + 0.2 != 0.3 and compare floats with a tolerance; estimate a derivative with a small step; find a root by bisection and by Newton's method and count iterations; choose a stopping tolerance |
| 12 | Chance Cliffs | Probability: sample spaces, conditional probability, Bayes, expected value and simulation with a given random generator | list a sample space and compute an exact probability as a reduced fraction; apply Bayes' rule to a test result; compute an expected value; simulate with a provided LCG and compare with the exact answer |
| 13 | Jamboree Isle | Year 1 module project in Nano's Town: a text adventure engine with rooms, items and a command parser | design module interfaces before coding; write a command parser and a state machine for rooms; write unit tests and an integration test; review and merge a teammate's module |

#### Y2 - University Year 2: Algorithms, Structures and Machines (age 19-20, 14 islands)

Like a second university year (MIT 6.1210, 6.1020, 6.1910; Oxford Part A): balanced trees and heaps, graph algorithms, dynamic programming, specifications and abstract data types, parsing and compiling, memory and C-style pointers, automata, concurrency, and team software practice. One review island; every algorithm island ends with a Boss that drives Nano.

| # | Island | Topic | Objectives (the child can...) |
|---|---|---|---|
| 1 | Branchwood Grove | Balanced search trees: why BSTs get tall, rotations, AVL balance, and B-tree node splitting | show that sorted input makes a BST a tall stick; perform left and right rotations; rebalance with AVL heights; split a full B-tree node |
| 2 | Priority Pier | Heaps from scratch: sift up and down, heapsort, and the Dijkstra invariant; Bellman-Ford for negative edges | implement a binary heap in a list with sift-up and sift-down; heapsort and count comparisons; explain why Dijkstra fails with negative edges; run Bellman-Ford and detect a negative cycle |
| 3 | Bridgewright Bay | Union-find and minimum spanning trees (Kruskal and Prim) | implement union-find with path compression and union by size; run Kruskal with sorted edges and union-find; compare with Prim using a heap; explain the cut property |
| 4 | Course Crag | Directed acyclic graphs: topological sort, cycle detection, and the critical path | produce a topological order with in-degrees and a min-heap for a canonical order; detect a cycle with DFS colours; compute the longest (critical) path in a DAG |
| 5 | Terrace Tables | Dynamic programming in one dimension: from memoised recursion to tables | turn a recursive solution with memo into a bottom-up table; define the subproblem and recurrence in words; solve stairs, coin change and longest increasing subsequence |
| 6 | Lattice Loft | Dynamic programming in two dimensions: grid paths, LCS, edit distance and 0/1 knapsack, with reconstruction | fill a 2D DP table and rebuild the chosen path; compute the longest common subsequence and edit distance; solve 0/1 knapsack and print the items chosen |
| 7 | Contract Cove | Specifications and abstract data types: preconditions, postconditions, representation invariants and testing against a spec | write a spec with pre- and postconditions; choose test partitions from a spec; implement an ADT with a checked representation invariant; find an ambiguity in an English spec |
| 8 | Crossroads Commons | Review: trees, heaps, graphs, DP and specs; choosing the right structure for a workload | pick a data structure that meets a tick budget; predict mixed algorithm output; review code with seeded issues |
| 9 | Grammar Gulch | Grammars and parsing: tokenising, BNF, recursive-descent parsing and expression trees | tokenise an expression string; read a BNF grammar; write a recursive-descent parser that builds a tree with correct precedence; evaluate the tree |
| 10 | Compiler Quarry | A tiny compiler: expression trees to stack-machine code, variables, and a simple optimiser | generate stack-machine instructions from an expression tree; run them on a stack VM; compile variables and assignment with an environment dict; apply constant folding |
| 11 | Register Reef | Memory up close: addresses, pointers, stack frames, caches, and how a buffer overflow hijacks a program | model memory as a list with addresses and pointers; trace stack frames with saved return addresses; compute cache hits and misses for an access pattern; show how writing past a buffer overwrites a return address; read a short C function and predict its output |
| 12 | Automaton Alley | Automata and computability: NFAs, the subset construction, regex to NFA, DFA minimisation, Turing machines and the halting problem | simulate an NFA with sets of states; convert an NFA to a DFA; build an NFA from a small regex; minimise a DFA by merging states; explain the halting argument |
| 13 | Semaphore Square | Concurrency: interleavings, race conditions, locks, deadlock and producer-consumer | list interleavings of two small threads; find the schedule that loses an update; add a lock and show all schedules are correct; detect a deadlock in a wait-for graph; simulate a bounded producer-consumer queue |
| 14 | Guildhall Isle | Team software practice: version control (diffs, merges, bisect), code review and continuous integration in Nano's Town | read a diff and apply it; resolve a three-way merge; find the commit that broke a test by bisection; review a pull request and integrate a feature with tests |

#### Y3 - University Year 3: Systems, Networks, Data and Intelligence (age 20-21, 13 islands)

Like a third university year (MIT 6.1800 / 6.1810 / 6.3900, Oxford Part B, ACM CS2023 systems and practical units): operating systems (scheduling, memory, files), networking, databases, machine learning from the maths up, language models, applied cryptography and a software-engineering workshop. One review island in each half (Kernel Keep, Request Relay).

| # | Island | Topic | Objectives (the child can...) |
|---|---|---|---|
| 1 | Process Pier | Operating systems: processes, shortest-job-first, multi-level feedback queues and aging | simulate SJF and compute average waiting time (as an integer x10 or a fraction string); simulate a multi-level feedback queue; explain starvation and fix it with aging; choose a scheduler for a workload |
| 2 | Paging Plateau | Virtual memory: pages and frames, address translation, TLBs, multi-level page tables and page replacement | split an address into page number and offset with // and %; translate addresses through a page table and a TLB; simulate FIFO, LRU and optimal replacement and count faults; explain Belady's anomaly |
| 3 | Folder Fjord | File systems: directories as trees, paths, inodes, permissions, and reading shell commands | resolve absolute and relative paths with . and ..; model inodes and hard links; check rwx permissions from an octal mode parsed digit by digit; predict what a short shell script does |
| 4 | Kernel Keep | Review: scheduling, memory and files, plus deadlock avoidance with the banker's algorithm | predict mixed operating-system simulations; run the banker's safety check; fix two bugs in an OS simulation |
| 5 | Subnet Sound | Networks: IP addresses and subnets, longest-prefix match, and distance-vector routing with count-to-infinity | convert a dotted IP to a number and test subnet membership with // and %; forward packets by longest-prefix match; simulate distance-vector routing and show count-to-infinity; fix it with split horizon |
| 6 | Handshake Haven | Reliable transport: handshakes, sequence numbers, stop-and-wait, Go-Back-N, flow control and AIMD congestion control | simulate a three-way handshake; simulate stop-and-wait and Go-Back-N with lost packets from a given loss list; apply a receiver window; trace AIMD window sizes |
| 7 | Query Quay | Databases: relational model, reading SQL, normalisation, indexes, NULL and constraints | read SQL with joins, GROUP BY and HAVING and predict results; normalise a table to remove repeated data; explain how an index speeds lookups; enforce primary and foreign key constraints in code |
| 8 | Request Relay | Review: the web stack end to end: DNS hierarchy, HTTP, REST APIs and JSON | resolve a name through root, TLD and authoritative servers; design REST routes for resources; produce and parse JSON-style text; trace a request from browser to database and back |
| 9 | Gradient Grove | Machine learning maths: loss functions, gradients, gradient descent and linear regression | compute mean squared error; compute a gradient by hand for a line; run gradient descent and tune the learning rate; fit a line and check it on test data |
| 10 | Confusion Cove | Evaluating models: confusion matrices, precision, recall, overfitting, cross-validation and fairness metrics | build a confusion matrix; compute precision and recall as fractions; show overfitting with train vs test accuracy; run k-fold cross-validation; compare error rates across groups |
| 11 | Backprop Bluffs | Neural networks: two layers, backpropagation, and how language models predict the next word (bigrams and embeddings) | run a forward pass through a two-layer network; compute gradients with backpropagation by the chain rule; train a small network to solve XOR; build a bigram next-word model and explain embeddings as vectors |
| 12 | Salted Shore | Applied cryptography: hashing attacks, key stretching, message authentication, digital signatures, Diffie-Hellman and man-in-the-middle | show why unsalted hashes fall to a lookup table; apply key stretching with repeated hashing; compute and verify a toy HMAC; sign and verify with toy RSA; run Diffie-Hellman and show a man-in-the-middle attack |
| 13 | Workshop Wharf | Software engineering workshop: requirements, user stories, estimation, test plans and a team sprint in Nano's Town | turn user stories into acceptance tests; estimate tasks and plan a sprint; write unit, integration and regression tests; deliver a feature through review and CI |

#### Y4 - University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project (age 21-22, 14 islands)

Like a final university year (MIT 6.1220 / 6.1400 / 6.5840 ideas, Oxford Part C options): algorithm design paradigms, recurrences, network flow, NP-hardness and approximation, game search, lambda calculus, distributed systems, parallelism, unsupervised and reinforcement learning, professional software engineering, web security, accessibility, and a final-year project. One review island (Toolbox Terrace).

| # | Island | Topic | Objectives (the child can...) |
|---|---|---|---|
| 1 | Greedy Glade | Greedy algorithms and exchange arguments: interval scheduling, fractional knapsack and Huffman coding | design a greedy rule and test it against a brute-force reference; argue correctness with an exchange argument; build Huffman codes with a heap; find an input where a greedy rule fails |
| 2 | Recurrence Rapids | Divide and conquer analysis: the master theorem, quickselect, Karatsuba and closest pair | apply the master theorem to a recurrence; implement quickselect with a stated pivot rule; multiply big numbers with Karatsuba (as digit lists) and count multiplications; find the closest pair of points in a small set |
| 3 | Flow Falls | Network flow: augmenting paths, Ford-Fulkerson with BFS (Edmonds-Karp), min cut, and bipartite matching | find an augmenting path in a residual graph; compute max flow with BFS augmenting paths; find the minimum cut; solve bipartite matching as a flow problem |
| 4 | Hardness Hollow | Hard problems: P vs NP, reductions, NP-completeness, and approximation algorithms | verify a certificate for an NP problem quickly; reduce one problem to another on small examples; explain why an exponential brute force fails; use a 2-approximation for vertex cover and a greedy colouring |
| 5 | Minimax Moor | Game search: minimax, alpha-beta pruning and evaluation functions | write minimax for a small game tree; add alpha-beta pruning and count nodes saved; write an evaluation function for a depth limit; play a tic-tac-toe mid-game perfectly |
| 6 | Toolbox Terrace | Review: greedy, divide and conquer, flow, hardness and game search; estimation and choosing an approach | choose a paradigm for a new problem; estimate running time from n and the tick budget; find a counterexample to a broken algorithm |
| 7 | Lambda Lake | Lambda calculus and evaluation: terms, substitution, beta reduction, evaluation strategies and Church numerals | represent lambda terms as tagged tuples; perform substitution avoiding capture; reduce terms in normal and applicative order; encode numbers and addition as Church numerals |
| 8 | Clockwork Cluster | Distributed systems: logical clocks, replication, quorums, write-ahead logs, leader election and transactions | order events with Lamport clocks; check read and write quorums; recover state from a write-ahead log after a crash; simulate a simple leader election; explain isolation anomalies in transactions |
| 9 | Parallel Plains | Parallel computing: work and span, Amdahl's law, MapReduce and parallel prefix sums | compute work and span of a task graph; apply Amdahl's law to estimate speed-up (as fractions); write a map, shuffle and reduce word count; compute parallel prefix sums and count rounds |
| 10 | Wanderer's Wilds | Learning without labels and learning by doing: k-means clustering, Q-learning in code, and attention intuition | run k-means with fixed starting centres and print clusters; implement tabular Q-learning with a given random generator; explain exploration vs exploitation; compute a toy attention weighting over words |
| 11 | Refactor Reach | Professional code quality: refactoring safely with golden tests, design patterns, a mini version-control system, CI and semantic versioning | refactor with a golden-output test as a safety net; apply strategy and observer patterns; build a mini version-control store with hashes and parent links; choose a semantic version number for a change |
| 12 | Firewall Fort | Web and application security: injection, cross-site scripting, request forgery, timing attacks, fuzzing and threat modelling | fix SQL injection with parameterised queries in a toy database; escape HTML to stop XSS; add a CSRF token check; write a constant-time comparison; fuzz a parser with generated inputs; list threats with STRIDE |
| 13 | Raster Range | Graphics and human-computer interaction: rasterising lines, colour and contrast, and accessible interface design | rasterise a line with Bresenham's algorithm; compute colour contrast ratios from a provided table; check a UI spec against accessibility rules; spot dark patterns in an interface description |
| 14 | Diploma Docks | Final-year project in Nano's Town: choose a track, write a spec, build, test, evaluate and present | scope a project with a spec and acceptance tests; design and build a multi-module system; evaluate it with measurements and tests; write a short reflective report |

## 4. New level kinds

Four new kinds are proposed; everything else uses the existing engine (blocks, typed-blocks, py2, sort/train/reward/chat labs, team).

### `NEW_KIND:predict`

**Why:** Reading and predicting code is the core programmer skill (PRIMM 'Predict', code review, trace tables). Today a child can always press Run to find the answer, so prediction is not real. Non-readers (G1-G3) also need a picture way to predict.

**Spec:** Level data: {view:'blocks'|'typed'|'py2'|'text', program, lang?:'pseudocode'|'sql'|'asm'|'c'|'js'|'lambda'|'shell', reference?:py2 code for text views, maps:[...], ask:'end_tile'|'facing'|'count'|'output'|'choose'|'table'|'tap_lines', choices?, metric?:'moves'|'blocks'|'fails'}. Run is locked until an answer is given; the engine computes the true answer by running its own simulator (or the py2 reference for text views), so nothing is stored by hand and answers cannot drift. Wrong answer: a 'let's watch' replay in Step mode with the line or block lighting up, then a fresh sibling question; no fail state. littleBots mode: tap a tile or one of 2-3 big pictures, voice prompt. 'tap_lines' marks seeded issues in code review. Reusable as a Practice Arcade warm-up.

### `NEW_KIND:bits`

**Why:** Data representation (binary, pixels, run-length, ASCII, parity, RGB) runs through every grade but cannot be practised on robot maps or in the existing labs. Little children need a tap-the-lamp form before they can write converters in Python.

**Spec:** Level data: {mode:'lamps'|'pixels'|'rle'|'letters'|'parity'|'rgb', labels:'dots'|'numbers', cards?:1-8, target?, grid?:{w<=12,h<=12}, palette?:2-4 colours, codeTable?:'A1'|'ascii', starter?, solution}. The child taps cards or cells and sees a live read-out ('your cards make 13'). The verifier recomputes targets from the solution (sum of lit cards, decode(code)==grid). Fix levels require exactly one wrong item. littleBots: dot labels, targets up to 7. Wrong answers show what the current state makes, never just 'wrong'.

### `NEW_KIND:testlab`

**Why:** Writing tests is half of real programming, but a level that asks for asserts cannot check that the tests are any good. Mutation testing (kill the broken versions) and 'break the claim' (find a counterexample) make test-writing measurable without running child code as tests.

**Spec:** Level data: {mode:'kill'|'break', spec, signature, domain, reference:py2, maxCases, parCases, mutants?:[{code,hint}] (3-8), target?, violates?}. The child fills a table of cases (input plus expected value in kill mode; input only in break mode); from G11 an optional `cases=[...]` literal editor. Each case runs on the reference first; a wrong expected value turns the row yellow. Kill: win when every mutant differs or raises on some case within maxCases. Break: win when the target violates the spec on one input. Hints: after 2 runs, one surviving mutant's hint; after 4, the missing partition (empty, one, many, boundary, negative). Verifier: authored solution kills all mutants; every mutant differs from the reference in the domain.

### `NEW_KIND:project`

**Why:** Programmers work inside codebases that are bigger than one screen and were written by other people. From G10 the 'living codebase' Nano's Town grows across grades, so children practise reading other people's modules, keeping tests green, merging and refactoring.

**Spec:** Level data: {files:[{name, code, editable:boolean}], tests:[{name, code}], entry, maps?}. Tabs for each file; read-only files are shown locked. 'Run tests' runs the py2 test functions and shows green/red per test; the level is won when every listed test passes (plus Nano's map goal if given). The project state carries forward: later islands load the previous version of Nano's Town with the child's own code, with an authored fallback version if the child's code is missing. Same py2 limits; per-level raised caps.

### Real SQL: deferred

A full SQL engine is not proposed. SQL is *read* through `predict` text views with a py2 reference (Record Vault, Join Junction, Query Quay), and *written* as Python over lists of dicts with a provided `select(rows, where_fn, order_key)` helper. This keeps one language for writing and one verifier.

## 5. Engine extensions the plan relies on

- **littleBots flag (G1-G3, required):** voice-read missions and AI cards, icon blocks, dot numbers, Step button with block highlighting, tap-to-place, picture AI cards, picture sort/train modes (0/1 picture features), wrong block glows after one miss.
- **parRequired:** par becomes a win condition (the 'backpack holds N blocks/lines'), used where the lesson is shortening code (nested loops, functions, refactoring).
- **mustFail:** listed programs that must *fail* the level (a fixed for-loop on variable-length maps, a nested-loop solution on a tick budget), so the lesson cannot be skipped. Required on every complexity or 'lesson-needed' level.
- **Counter block (G5 Tally Trail onward):** set/change a number shown on Nano's screen; the level can check its final value.
- **Named blocks with number parameters (G6 Recipe Ridge):** from the parallel project; must ship before Recipe Ridge.
- **Oracle trick:** a provided expensive function (about 100 ticks per call) so binary search and bisect levels can fail a linear scan honestly (Guess Grotto, Guildhall Isle, Refactor Reach).
- **Per-level raised caps:** collections (about 2000), recursion depth (100), strings, for the few levels that need them.
- **Open checker for showcase/free-build levels:** wins on 'reaches flag + uses listed features' instead of exact output.
- **Draft autosave and milestone test groups** for project levels; **py2 snippet palette** (tap-to-insert) from G6 for young typists.
- **Grade Pace (parent setting), Free Play hub, Fast Lane** (placement check lets a strong child skip a review or early island with one Boss), and **save migration**: completed islands are never locked again; islands inserted earlier than a child's progress become optional Side Trails; the profile shows 'islands mastered'.
- **py2 upgrade checklist.** Cheap and worth adding: `& | ^ << >>`, `round()`, `any/all`, `enumerate/zip`, `dict.items()`, `isinstance`, `global`, closures with CPython late binding, float `**` with CPython-exact `str`/`round`. Never available, so briefs never assume them: hashlib, random (use a given LCG), fractions (own gcd), sqlite3, itertools, input() (commands come in vars), 3-argument pow (own modpow), integers above 2^53 (toy RSA modulus below 9 x 10^7). Verify before authoring: mutable defaults evaluated once, rebindable builtins, UnboundLocalError on local assignment.
- **Verifier rules.** Run every py2 reference in real CPython (the repo's Pyodide) and diff against py2.ts; canonical tie-breaks on every problem with several valid answers (heap tuples, smallest id first); integer fixed-point unless the level teaches floats; float levels cross-checked in CPython.

## 6. What a graduate can do, and where it is trained

| Competency | Trained in |
|---|---|
| Read unfamiliar code and predict exactly what it does | Picnic Point, Wobble Maze (G1); Reading Reef (G6); every predict Tutorial G7-G12; Prediction Pond (G10); Register Reef (C), Automaton Alley (Y2); Lambda Lake (Y4) |
| Write correct programs in Python from a specification | Indent Inlet, Variable Valley (G7) through Contract Cove (Y2) and Diploma Docks (Y4) |
| Debug systematically (reproduce, isolate, fix, re-test) | Wobble Maze (G1), Bug Detective Hall (G3), Glitch Gulch (G4), Hiccup Hollow (G6), Oops Outpost (G9), every Debug level; Guildhall Isle bisect (Y2) |
| Test: partitions, boundaries, mutation testing, regression tests | Keep-Going Caves (G2), Fork Falls (G4), Countdown Cove (G7), Makers' Market, Scope Springs (G8-G9), Contract Cove (Y2), Workshop Wharf (Y3) |
| Choose data structures (lists, dicts, sets, stacks, queues, heaps, trees, graphs, hash tables) | List Canyon, Lookup Library, Pancake Pantry, Hash Hollow, Treehouse Thicket, Branchwood Grove, Priority Pier, Crossroads Commons |
| Design and analyse algorithms (search, sort, recursion, greedy, DP, graphs, flow) with Big-O | Tally Trail (G5), Search Sands, Sort Station, Merge Mill, Growth Gardens, Waypoint Woods, Asymptote Atoll, Terrace Tables, Lattice Loft, Greedy Glade, Flow Falls |
| Reason mathematically: logic, proof, induction, counting, number theory, probability, linear algebra | Twin Gate Glade, Boolean Brook, Gate Garden, Proof Plateau, Bramble Burrow, Counting Coves, Modulo Moorings, Chance Cliffs, Matrix Meadows |
| Understand computation's limits: automata, Turing machines, NP-hardness, lambda calculus | Turing Trail (G12), Automaton Alley (Y2), Hardness Hollow, Lambda Lake (Y4) |
| Understand the machine: binary, logic gates, CPU, assembly, memory, compilers | Lamp Lane (G3), Bit Bay, Byte Bazaar, Hex Hollow, Register Refinery, Opcode Quarry, Circuit Cellar, Flip-Flop Foundry, Register Reef, Compiler Quarry |
| Understand operating systems, concurrency and distributed systems | Timeslice Tower (G12), Semaphore Square (Y2), Process Pier, Paging Plateau, Folder Fjord, Kernel Keep (Y3), Clockwork Cluster, Parallel Plains (Y4) |
| Understand networks and the web | Router Roads (G3), Packet Pier, Webpage Weir, Countdown Cove, Packet Plaza, Checksum Creek, Stack Spires, Subnet Sound, Handshake Haven, Request Relay |
| Work with data and databases | Basket Barn (G1), Data Farm, Data Detective Dock, Record Vault, Dictionary Delta, Join Junction, Discovery Fair, Query Quay |
| Build and evaluate machine-learning systems responsibly | Teach-a-Bot Orchard (G3), Nano's Training Hall, Feature Fields, Neural Peak, Decision Tree Grove, AI Summit, Gradient Grove, Confusion Cove, Backprop Bluffs, Wanderer's Wilds |
| Write secure code and think like an attacker | Keystone Keep (G5), Guardian Gardens, Hash Hollow, Sentinel Shoals, Salted Shore, Firewall Fort |
| Engineer software in a team: modules, specs, version control, review, CI, refactoring | Carnival Cove (G4), Makers' Market, Milestone Mesa, Harvest Hackathon (Nano's Town starts), Capstone Cape, Jamboree Isle, Guildhall Isle, Workshop Wharf, Refactor Reach, Diploma Docks |
| Design for people: requirements, accessibility, ethics | AI cards on every level; Carnival Cove, Launchpad Lagoon, Raster Range, Pixel/contrast work, Confusion Cove fairness audit |

## 7. Sources from the research

- CSTA K-12 Computer Science Standards (2017): levels 1A-3B, concepts and practices.
- England National Curriculum, Computing programmes of study KS1-KS4; GCSE Computer Science (OCR J277, AQA 8525) and A-level Computer Science (OCR H446, AQA 7517) specifications, including the NEA project.
- IPST (สสวท.) Thai basic-education curriculum, Technology (Computing Science) strand, 2017 revision, grades ป.1-ม.6.
- ACM/IEEE-CS/AAAI Computer Science Curricula 2023 (CS2023): knowledge areas and competency model.
- MIT EECS: 6.100A/B (Intro to CS with Python), 6.1010 (Fundamentals of Programming), 6.1200 (Mathematics for CS), 6.1210 (Intro to Algorithms), 6.1220 (Design and Analysis of Algorithms), 6.1020 (Software Construction), 6.1910 (Computation Structures), 6.1800 (Computer Systems Engineering), 6.1400 (Computability and Complexity), 6.3900 (Intro to Machine Learning), 6.5840 (Distributed Systems).
- University of Oxford Computer Science: Prelims (Functional Programming, Imperative Programming, Discrete Maths, Digital Systems, Linear Algebra, Probability, Design and Analysis of Algorithms) and Part A/B/C options (Models of Computation, Compilers, Concurrency, Networks, Databases, Security, Machine Learning).
- Sentance, Waite and Kallia (2019), PRIMM: Predict-Run-Investigate-Modify-Make.
- Parsons and Haden (2006), Parsons programming puzzles; Denny et al. on paired distractors.
- Bruner (1960), The Process of Education: the spiral curriculum.
- Dunlosky et al. (2013) and Rohrer and Taylor (2007): spaced and interleaved practice.
- Sweller, Renkl and Atkinson: worked-example and faded-example effects; Kalyuga et al. (2003): the expertise-reversal effect.
- Mutation testing (DeMillo, Lipton and Sayward, 1978) as the basis of the testlab kind.
- Lister et al. (2004), a multi-national study of reading and tracing skills: tracing precedes writing.
