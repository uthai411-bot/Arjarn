# Botopia School: the AI subject (Grades 3-12). Design

Status: DESIGN ONLY (2026-12-23). No code, no content written. Author: design agent for the parent.
Read with: `CLAUDE.md` (child-safety rules are binding), `src/lib/school/{types,catalog,progress,tutor-prompt}.ts`,
`src/lib/school/AUTHORING.md`, `src/lib/api/tutor.ts`, `content-review/school/SYLLABUS.md`.

Honesty note. Things I read in the repo are stated as fact. Framework facts come from web searches on
2026-12-23; several were only confirmed through secondary summaries (marked **[verify]**). Cost and effort
numbers are my estimates, not measurements.

---

## 0. Decisions in one page

| # | Decision | Recommendation |
|---|---|---|
| D1 | Seventh subject family `ai`, courses `g3-ai` ... `g12-ai` (one shared course per grade, like Thai and Social at G10-12; not per UK/IB/US/TH track) | yes |
| D2 | 127 topics, 10 courses, teacher "Teacher Echo" | yes |
| D3 | Live model in the "Prompt Lab" | OFF by default, a per-child parent switch, from Grade 5 up; everything else works with no live model |
| D4 | Children never use real external AI products by themselves | parent-present "family missions" only (G9+), written as optional cards |
| D5 | Where "builds" run | only inside the app (Pyodide worker for Python, sandboxed iframe for HTML/JS). No public hosting |
| D6 | Pilot | G7 first (oldest child; exercises every new mechanic), then G5, then fill G3-4, G6, G8-12 |
| D7 | No brand names in child lessons (AUTHORING.md already bans brands); a yearly parent-only "tool guide" names current products | yes |

---

## 1. Aims and what a G12 finisher can really do

### Aims
1. **AI literacy for every child**: what AI is, how it learns, where it fails (hallucination, bias, stale or
   missing data), privacy, ethics, and when not to use it.
2. **Prompting as a craft**: clear instruction, context, role, examples, constraints, iteration, step-by-step
   reasoning, evaluation of the result. Taught as engineering (write, test, measure, improve), not as magic words.
3. **Use AI to make things, while staying the pilot**: the child must be able to read, test and explain
   whatever AI produced. Rule: *understand before you outsource*. AI is only used to write code in a language
   the child has already learned in the computing course (Python from G7, HTML/CSS from G5-6, JavaScript from G8,
   SQL from G9).
4. **Responsible use**: honesty about AI help, copyright, cheating, safety, parent visibility.

### A child who passes G12-AI can, and can show in a portfolio:
- Explain, to a non-expert, how a language model is trained and why it hallucinates.
- Write a prompt or system prompt for a real task, test it on a set of inputs, measure pass rate, and improve it
  with a changelog (prompt versioning).
- Take a one-page product brief, turn it into a spec with acceptance tests, have AI write a working program,
  review it line by line, find AI's mistakes (bugs, insecure code, invented library calls), and fix them.
- Build and ship (inside the app): a Python tool, a small browser game, a web app with data, and an
  "AI-powered tool" with retrieval (RAG) or a tool-calling loop (against safe, fake tools), with tests,
  an evaluation report, a README and a model-card style "what it can't do" note.
- Make safe design choices: no personal data, least privilege, human approval for risky actions,
  logging, fallbacks, honest AI-use statement, copyright and licence check.

**Portfolio (the "evidence")**, kept per child in a new "My Builds" page and visible to the parent:

| Band | Portfolio items |
|---|---|
| G3-4 | My AI Field Guide (poster); Prompt Card Deck (12 good/bad prompt cards) |
| G5-6 | Prompt Recipe Book (10 tested recipes); a fact-checked AI-assisted report with AI-use statement |
| G7-8 | 3 programs built with AI (quiz game, text tool, JS page) each with prompt log + review notes; a mini-game design doc |
| G9-10 | A browser game; a data/web app; a prompt eval report; one automation script |
| G11-12 | An AI-powered system (RAG or agent) with tests, eval report, README, risk assessment; capstone presentation |

What this does NOT claim: no one can become a licensed "prompt engineer" (there is no such licence). The claim is
"has the competences described by the frameworks in section 5 at the level of that band, shown by tasks that a
parent can inspect".

---

## 2. The ladder

### Shape of the subject
- 5 strands in every grade: **U** Understand (how AI works, limits); **P** Prompt craft; **T** Tools and systems;
  **B** Build; **S** Safe, honest, fair.
- The prompt method grows with the child (same names every year so it feels like one story):
  G3 *Ask clearly* (what, who, how many) -> G4 *Task + Audience + Format* -> G5 *+ Context + Example* ->
  G6 *+ Constraints + Check* -> G7 *Role + steps + delimiters* -> G8 *iterate + patterns* ->
  G9 *spec + structure (JSON/sections)* -> G10 *system prompts + evals + chains* -> G11 *tools + retrieval* ->
  G12 *context engineering and release process*.
- Teacher: **Teacher Echo** 🦜 "a clever parrot who copies patterns very well, says 'I might be wrong, how can we
  check?', and never does your thinking for you" (gold #f5c518). The parrot is deliberate: it carries the idea that
  a model reproduces patterns.
- Voice follows `AUTHORING.md` by grade band. English course (EP by design), brand-free.

### "No duplication" with computing (already in the app)
| Existing course | What it already teaches | What AI course does instead |
|---|---|---|
| g3 "Staying safe and smart online", g4 "Is it true? Checking what you find online", g5 "scams, fake news" | online safety, checking sources | AI-specific version: hallucination, fake media. Cross-link, one recap line, no re-teaching |
| g6 "Computing and society: bias, AI and ownership" (1 topic) | AI exists, bias, ownership | G6-AI t03 runs the experiments that make bias visible |
| g6/g7 Python, lists, functions, testing | the language | G7-AI uses it; never re-teaches syntax |
| g8 "AI, bias and personal data" (1 topic) | definitions, personal data | G8-AI t12 is an applied audit |
| g9 "Cyber security", "Databases and SQL" | threats, defences, SQL | G9-AI t08/t09 apply them to AI-written code |
| g10-uk-cs "Robotics and AI"; g10-us-csp "bias, safe computing" | overview | G10-AI is about *using and building with* models |
| g12-uk-cs "Neural networks and ML"; g12-ib-cs unit "Machine learning" (4 topics) | the theory and maths of ML | G12-AI t09 is a short applied recap and points there; it never teaches the maths |

Rule for authors: before writing a topic, grep `public/school/*computing*` and the CS courses for the concept;
if taught, write "Remember from Computing ..." (one line) and go on to the applied part.

### Per-grade lists (unit -> topics with a one-line goal)
Marker in brackets: **[S]** simulated (recorded or rule-based), **[L]** may use the live Prompt Lab (if the parent
switch is on; there is always a simulated fallback), **[C]** code runs in the browser (Pyodide / sandboxed page),
**[P]** portfolio item. Topics without a marker are plain lesson + questions.

#### Band G3-4 "AI explorer" (age 8-10). No live model. Unplugged and simulated.

**Grade 3 (11 topics)**
- Unit 1 Meet AI
  1. What is AI? Tell a machine that follows rules from one that learns from examples.
  2. AI around us: spot AI in maps, voice helpers, cameras, translation, video suggestions.
  3. Teaching by examples: sort cards (cats/dogs, ripe/unripe) and see how a pattern-finder learns [S].
  4. When AI gets it wrong: too few or odd examples give silly mistakes (the "only saw red apples" machine) [S].
- Unit 2 Talking to a helper
  5. A prompt is a message: write a clear instruction for a robot helper (make-a-sandwich style) [S].
  6. Say who, what, how many: add the details a helper cannot guess.
  7. Try, look, improve: ask again with a better message.
- Unit 3 Smart and safe
  8. Private things stay private: names, addresses, school and photos never go in a prompt; tell a grown-up.
  9. AI can make things up: "AI says" is not "true"; check with a book or an adult.
  10. AI is not a person: it has no feelings; be kind anyway; who made it and who is responsible.
  11. Project: My AI Field Guide for my family [P].

**Grade 4 (12 topics)**
- Unit 1 How machines learn
  1. Data in, patterns out: examples, features and labels.
  2. Training and testing: practise on some examples, test on new ones [S].
  3. Guess with confidence: AI gives a best guess, "80% sure" is not "right".
  4. Fair data: who is missing from the examples? First look at bias [S].
- Unit 2 Prompt craft
  5. Task, Audience, Format: the three-part prompt.
  6. Give an example: show one and ask for more like it.
  7. Too vague, too long: trim a prompt until it is just right [S].
  8. Compare two answers: which prompt got the better result, and why [S].
- Unit 3 Truth and honesty
  9. Spot the made-up fact: find the false sentence in an AI answer.
  10. Check with two sources (extends the Computing "Is it true?" topic).
  11. Fake pictures and voices: how to notice, and what to do (tell an adult).
  12. Project: Prompt Card Deck, 12 good/bad prompt cards [P].

#### Band G5-6 "AI helper" (age 10-12). First optional live Prompt Lab (parent switch). Python begins in Computing.

**Grade 5 (12 topics)**
- Unit 1 Inside the chatbot
  1. Predict the next word: what a language model really does (play a tiny next-word game) [S].
  2. Why it sounds sure but can be wrong: how hallucination happens.
  3. Training data and "old news": what it has never seen.
- Unit 2 Prompt craft
  4. Context: tell it what it cannot guess [S][L].
  5. Examples (few-shot): show the pattern, get the pattern [S][L].
  6. Constraints: length, level, things to avoid [S][L].
  7. Rewrite lab: fix five weak prompts, scored by a checklist [S][L].
  8. Follow-up prompts: a chat is a series of drafts [L].
- Unit 3 Learning well with AI
  9. A study buddy, not an answer machine: ask it to quiz and explain, not to do homework.
  10. The check routine: "Stop, Check, Compare" before believing an answer [S].
- Unit 4 Safe and fair
  11. Privacy: what happens to words I type; what to never type.
  12. Bias in pictures and stories; and "AI is not my friend" (who to talk to when upset).

**Grade 6 (12 topics)**
- Unit 1 How AI sees and learns
  1. Rules vs examples: a nearest-neighbour toy that learns (a few lines of Python) [C].
  2. How a computer sees a picture: pixels to labels (links to Computing binary/pictures).
  3. Bias in, bias out: run the experiment on a small dataset [S][C].
- Unit 2 Prompt craft
  4. Roles and audiences: "act as a ... for a ..." and its limits [S][L].
  5. Big tasks in small steps (decomposition, from Computing) [L].
  6. Ask for the steps, then check the steps: reasoning you can inspect [S][L].
  7. Output formats: lists, tables, checklists, rubrics [L].
- Unit 3 Making with AI
  8. A writing helper: outline, draft, revise, and my voice stays mine [L].
  9. Image prompts: subject, style, light; a recorded gallery shows how words change pictures [S].
  10. Ask AI to explain code: read a Python snippet with a helper (no new code is written yet) [S][L][C].
- Unit 4 Responsible use
  11. Whose work is it? Credit, copying, and the school-work rules.
  12. Project: a fact-checked AI-assisted report with an AI-use statement [P].

#### Band G7-8 "AI collaborator" (age 12-14). Prompts to programs.

**Grade 7 (13 topics)**
- Unit 1 Under the hood
  1. Tokens, context and "temperature": why the same prompt gives different answers [S].
  2. A tiny text generator: build a Markov-chain word predictor in Python [C].
  3. From neurons to networks: weights and "loss" by intuition, no maths.
- Unit 2 Prompt engineering basics
  4. Prompt anatomy: role, task, context, examples, format, constraints [S][L].
  5. Delimiters and structured output: ask for a table or JSON you can use [L][C].
  6. Test your prompt on five inputs, not one [S][L].
  7. Prompt versions and a changelog: iterate like a scientist [L].
- Unit 3 AI writes Python
  8. Describe the program first: inputs, outputs, examples (a spec) [L].
  9. Read before you run: explain AI code line by line [L][C].
  10. Test it: write test cases first, then find the bug AI made [C].
  11. Debug with AI: give code + error + what you expected [L][C].
- Unit 4 Build
  12. Project: a quiz game with AI as pair-programmer [L][C][P].
  13. Safety review of my build and my AI-use statement [P].

**Grade 8 (13 topics)**
- Unit 1 How learning works
  1. Training, validation and overfitting: a small classifier in Python [C].
  2. Meaning as numbers: embeddings by intuition (word similarity demo) [S].
  3. Pre-training, fine-tuning and feedback: how a chat model is made, at a glance.
- Unit 2 Prompting II
  4. Step-by-step reasoning: when it helps and when it hurts [S][L].
  5. Few-shot design: choosing, ordering and edge-case examples [S][L].
  6. Prompt patterns: persona, critic, planner, grader [L].
  7. Prompt injection: text can hijack instructions (safe, simulated demo) [S].
- Unit 3 Build with Python and JavaScript
  8. Plan a project with AI: user stories and a feature list [L].
  9. AI + JavaScript: a small interactive page (links Computing G8 JavaScript) [L][C].
  10. Refactor and explain: keep only what I can explain [L][C].
  11. A data helper: AI cleans and summarises a CSV in Python, I check it [L][C].
- Unit 4 Ethics and law
  12. Personal data, consent and consequences: audit a made-up app (extends Computing "AI, bias and personal data").
  13. Project: a mini-game with design doc and prompt log [L][C][P].

#### Band G9-10 "AI builder" (age 14-16). Specs, tests, web apps, APIs and automation.

**Grade 9 (13 topics)**
- Unit 1 Specs and structure
  1. A product brief for AI: requirements, constraints, acceptance criteria [L].
  2. Structured prompts: sections and JSON schemas [L][C].
  3. System prompt vs user prompt: who instructs the model [S].
- Unit 2 Web pages and games
  4. AI + HTML/CSS: build, restyle, and check accessibility [L][C].
  5. AI + JavaScript: a canvas game from a spec (sandboxed page) [L][C].
  6. Playtest and balance: iterate with prompts and observations [L][C].
  7. Assets and licences: sprites, sounds, who owns what.
- Unit 3 Data and security
  8. AI + SQL: write, run and check queries against sample data (Computing G9 SQL) [L][C].
  9. Is AI-written code safe? Validation, injection, secrets (Computing G9 cyber security) [C].
- Unit 4 Evaluate and decide
  10. Evaluate outputs: rubrics, golden examples, pass rates [S][C].
  11. Grounding and citations: make the model answer only from supplied text [S][L].
  12. Risks and debate: bias, deepfakes, privacy, jobs (structured debate).
  13. Project: a web app (e.g. study planner) with spec, tests, review notes [L][C][P].

**Grade 10 (13 topics)**
- Unit 1 LLM apps foundations
  1. Model sizes and trade-offs: quality, speed, cost (brand-free).
  2. Context windows and memory: why long chats drift [S].
  3. Sampling and determinism: temperature, repeatability, flaky tests [S].
- Unit 2 APIs and automation
  4. What an API is: request, response, JSON; keys never go in code (mock API in the sandbox) [C].
  5. Calling a model from code: messages, roles, system prompt (mock model; live optional) [C][L].
  6. Automations: scripts that do chores (rename files, summarise notes) [C].
  7. Errors, retries, rate limits and cost estimates [C].
- Unit 3 Prompting III
  8. Prompt chaining: split a workflow into stages [C][L].
  9. Eval sets and regression tests for prompts [C].
  10. Prompt injection defences: separate data from instructions, least privilege [S][C].
  11. AI in exam years: what is allowed, what is not, how to disclose (IB / Cambridge style).
- Unit 4 Build
  12. Project: an assistant for a real task (e.g. revision flashcard maker) with logs [C][L][P].
  13. Model card and "when not to use AI" decision [P].

#### Band G11-12 "Prompt engineer and AI-systems builder" (age 16-18).

**Grade 11 (14 topics)**
- Unit 1 Retrieval and grounding (RAG)
  1. Why RAG: knowledge the model does not have.
  2. Search by hand: chunking, keyword scoring (BM25) in Python; embeddings by intuition [C].
  3. Build a Q&A over a small document set (in-app corpus, no web) [C][L].
  4. Evaluate RAG: did it retrieve the right chunk, is the answer faithful to it [C].
- Unit 2 Agents and tools
  5. Tool calling: the model proposes, the program executes (fake tools) [S][C].
  6. The agent loop: plan, act, observe, stop; budgets and guardrails [C].
  7. Human in the loop: which actions need approval [S].
  8. Validating structured output; multi-step workflows [C].
- Unit 3 Software engineering with AI
  9. Spec -> tests -> code: test-driven development with AI [C][L].
  10. Review AI code: security, licences, hidden bugs [C].
  11. Version control: commits, branches, diffs, reverting a bad AI change (in-app mini-git) [C].
  12. README, docs and project-context files.
- Unit 4 Safety and project
  13. Red-team your own system (defensive), logging and monitoring [S][C].
  14. Project: an AI-powered tool with RAG or agent, tests, eval report [P].

**Grade 12 (14 topics)**
- Unit 1 Context engineering
  1. Design the whole context: system prompt, tools, memory, retrieved text.
  2. Model choice and routing: cost, latency, quality, caching.
  3. Evaluation at scale: metrics, model-as-judge limits, human review, regression suites [C].
  4. Versioning and release: prompts and systems as software [C].
- Unit 2 Systems
  5. Architecture of an AI product: front end, back end, model, storage, queue.
  6. Privacy by design: personal data, retention, consent; PDPA (Thailand) and GDPR in outline.
  7. Reliability: failure modes, fallbacks, monitoring, incident review [C].
  8. Responsible deployment: terms, age rules, transparency; real-world launch only with a parent (outside the app).
- Unit 3 Frontier and society
  9. How models are trained, at one level up (pre-training, preference feedback, scaling, limits). Points to IB/UK CS ML topics; no maths.
  10. Safety, alignment and misuse: the open debates, with sources.
  11. AI, work and my future: what to learn next (links to the careers tracks).
- Unit 4 Capstone
  12. Capstone design: problem, users, risk assessment [P].
  13. Capstone build: iterate, test, evaluate [C][L][P].
  14. Capstone review and presentation: demo, model card, reflection, parent sign-off [P].

**Totals**: 11+12+12+12+13+13+13+13+14+14 = **127 topics** in 10 courses. 5-15 practice questions per topic
(AUTHORING range), 2 check questions, plus per grade 1 "performance task" (section 5).

Prerequisite knowledge (soft, shown on the course card, not a hard lock): G7-AI needs Python basics (Computing G5-6),
G8 needs G7 Python, G9 needs HTML/JS basics (Computing G5, G8), G10-12 need SQL/Python from G9+.

---

## 3. How children practise with no unrestricted live model

Facts about today's app (from the code): the site is a static export on a Cloudflare Worker; the only live model is
`POST /api/tutor` (`src/lib/api/tutor.ts`, model claude-sonnet-4-6, system prompt built on the server from a fixed
context, child text only goes in `messages`, 30 turns/4000 chars cap, quota guard `AiQuota` ($90/month, 500 calls
a day, 200 per address), transcripts saved to the parent area). School questions are only `choice | number | word`.
School lessons do **not** run code today; Pyodide is used by the Botopia game (`CodeLevel.tsx`, `pyRunner.ts`,
`harness.ts`, modes python/sql/html, 5-second timeout in a Web Worker).

### Exercise types

| # | Type | How it works | New code? |
|---|---|---|---|
| 1 | Concept questions | existing choice/number/word | **content only** |
| 2 | Spot the hallucination | an AI answer is in the stem; child picks the false claim (choice) | content only. A "tap the sentences" kind is nicer: **new small kind `flag`** |
| 3 | Compare two prompts / two answers | stem shows both, child chooses the better and why (choice) | content only |
| 4 | Order the steps (rank) | e.g. put prompt-fixing steps in order | new small kind `rank` |
| 5 | Build a prompt from chips | drag Task/Audience/Format/Context chips into a prompt; checked against rules | new kind `build` (rule check, no model) |
| 6 | **Prompt rubric lab (simulated)** | child writes a free-text prompt; a rule engine scores features (has audience? format? length limit? example? no personal info? mentions a check?) and returns the matching *recorded* model answer for that feature set, plus "what changed and why". 3-4 features -> 8-16 recorded answers per lab | **new**: `src/lib/school/ai-rubric.ts` (pure, testable in node like the other verify scripts) + `PromptLab.tsx` + a `prompt` question kind. Content: lab JSON |
| 7 | Scripted chat (iteration practice) | a canned "AI" with branching replies; child chooses or types a follow-up (matched to intents) | same engine as 6 |
| 8 | Review the AI's code | AI-written Python (recorded) with a planted bug; child finds the line (click) or fixes it; tests run in Pyodide | new kind `code` in School (reuse `harness.ts` + `pyRunner.ts`); the game's `CodeLevel` is the model. Content: code + tests |
| 9 | Write a program from a spec using recorded AI output | child edits a recorded AI draft until tests pass | same as 8 |
| 10 | Run generated web pages/games | HTML+JS in a sandboxed iframe | new `BuildViewer` (see safety below) |
| 11 | Toy models the child builds | Markov text generator, nearest-neighbour, tiny classifier, BM25 search, toy agent loop with a fake `llm()` and fake tools | Python content run in Pyodide (code kind) |
| 12 | Mock APIs | `fetch`-like functions inside the sandbox returning fake JSON | content + a few helper functions in the harness `setup` |
| 13 | Mini-git | in-memory files, commit/branch/diff/revert commands matched by a small interpreter | new small component, G11 only; optional (can be replaced by questions) |
| 14 | **Live Prompt Lab (optional)** | child's prompt goes to a fenced server route, answer is shown as plain text, everything logged | **new server work**, see 3.1 |
| 15 | Family missions | parent-present use of a real AI product, then child writes a reflection answered in a `word`/choice question | content only (+ parent-facing card) |

Recorded outputs are generated once at authoring time by a script that calls the model (`scripts/record-lab-outputs.mjs`,
new), checked by humans, stored in the lab JSON with the model name and date shown to the child ("a model answered
this way in 2026"). They go stale, which is itself a lesson, and costs nothing at run time.

**Estimated share**: G3-4 about 95% content-only (plus sorting/rubric labs). G5-6 about 70% content, 30% lab.
G7-12 about 45% content, 55% lab/code.

### 3.1 The live Prompt Lab (optional, behind the parent switch)

Design: reuse `handleTutor` and add a `lab` request kind next to `school` and `check` (same pattern as `check`).
- Request: `{ lab: { id }, messages: [one user turn] }`. The **task and persona live on the server** in a lab
  registry (`src/lib/school/ai-labs.ts`, server-only): e.g. "you are a helper that summarises text for a child;
  refuse anything else". The child cannot supply or see a system prompt, so cannot rewrite the safety fence.
- Fence = the existing school safety block (no personal info, no secrets from parents, topic fence, no brands)
  plus lab rules: no human-persona role-play (friend, partner), no links, no personal data, short outputs
  (max_tokens 400 for G5-6, 800 G7-8, 1500 for code in G9+), refuse to write graded homework.
- Input filter on client and server (regex: e-mail, phone, 13-digit ID, street-address patterns, "my name is",
  social handles, URLs). On a hit: do not call the model, teach ("Take the private part out").
- Cheaper model for labs (a small model, **[verify]** current id and price at build time; a smaller model also makes
  mistakes visible, which is useful teaching). Separate quota: per child per day (suggest 15 runs G5-6, 30 G7+,
  chosen by the parent) counted in the Accounts Durable Object next to the tutor `ai_turns`; global $90 guard applies.
  Rough cost, **unverified**: a 1,500-token code answer is about one cent on a small model; 30 a day for 2 children
  is on the order of $10-20 a month; with the large model about 3 times that. Needs real measurement in the pilot.
- Output rendered as plain text or in a code block, never as HTML. Code is run only when the child presses Run,
  and only in the sandboxes below.
- Every lab turn goes into the parent transcripts (`appendTranscriptMessage`) under "AI Lab · <topic>".
- No tools, no browsing, no image generation, no file upload. (Image prompting is taught from recorded galleries.)
- Honest limit: no prompt fence is jailbreak-proof. Mitigations are layered: server-held persona, narrow tasks,
  caps, input filter, transcripts, parent switch, and no consequential tool access.

### 3.2 Running AI-written code safely (needed from G7)
- **Python**: Pyodide in a Web Worker with the existing 5 s kill. Gap found: `public/py-worker.mjs` has no network
  block and I found no Content-Security-Policy in the repo, so code can call the browser's `fetch`. AI-written code
  is less trusted than the child's own. Before launch add a CSP (`connect-src 'self'` for the worker) or remove
  `fetch`/`XMLHttpRequest`/`js` module access in the worker before running learner code. **Must-do.**
- **HTML/JS**: `<iframe sandbox="allow-scripts" srcdoc=...>` without `allow-same-origin`, with a meta CSP
  `default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:` so the page cannot reach
  the network, cookies, parent storage or the child's save.
- Memory and loop limits: Pyodide worker timeout; iframe can be torn down after N seconds of CPU via a
  `requestAnimationFrame` watchdog. Honest: a hard CPU kill of an iframe is not possible, only removal of the frame.

---

## 4. Child safety

Hard rules (extend `CLAUDE.md`; same standing as the existing ones):
1. **Age gates by grade and parent switch**: G3-4 no live model at all. Live Prompt Lab from G5, per-child switch,
   default OFF. Live code generation from G7 (needs the same switch). Parent can also cap the grade the child may open
   in AI (new stretch rule, section 6). Agents/tools are simulated only, at every grade.
2. **No personal information in any prompt**: taught first (G3 t08, every grade revisits), enforced by the input filter.
3. **Parent sees everything**: all lab prompts and answers in the transcripts (existing mechanism) plus a build log
   (prompt, answer, run result, date) in "My Builds".
4. **No open web**: no browsing/search tool; RAG corpora are in-app; recorded media only; generated pages cannot
   touch the network (3.2).
5. **No emotional-companion use**: topics and the fence say the AI is not a friend; no human-persona role-play
   (DfE's 2026 update also flags emotional dependence **[verify]**). Distress cues in the child's text get the existing
   tutor behaviour: kind, brief, "talk to a trusted adult now".
6. **Copyright and cheating**: three-level AI-use ladder taught from G6 and printed on every build: *No AI / AI
   helped (explain, quiz, feedback) / AI drafted (I reviewed and rewrote)*; always disclose; keep prompt log and
   drafts. School homework: the tutor refuses to do it (already in the prompt); the AI course teaches *how to
   ask for help that keeps the learning*. In exam years (G10-12) teach the real rules of IB and Cambridge:
   AI-generated content must be credited **(IB, confirmed)**, schools and teachers judge acceptable use and ask for
   drafts **(Cambridge, secondary source [verify])**. Our own check tests are in-app questions.
7. **No real-money purchases, no paid loot, no pressure timers** (existing rule). Children never see, enter or store
   API keys; the API lesson uses a mock API; real keys are only ever a parent topic. No in-app sharing of builds
   outside the family (Plaza share is a separate parent switch, default off, after parent review).
8. **Real AI products**: most consumer chat tools have their own age terms (often 13+ with parent, some 18+), which
   change often. The app never links a child to an account. "Family missions" (G9+) are written for a parent to run
   with the child, and the parent checks the current terms.
9. **Parent decides** (same principle as `save.motivation`): per-child switches in the parent page: AI subject on/off,
   live Prompt Lab on/off, daily lab cap, highest AI grade, Plaza sharing of builds, portfolio sign-off. Defaults gentle.
10. **Honest content**: tool features change fast, so lessons teach durable ideas and avoid version claims; a
   `verifiedOn` date per lab; accuracy audit pass in production (section 7).

---

## 5. Assessment and equivalence to real frameworks

### Checks (reuse the app's mechanics)
- Per topic: practice 5-15 + 2 check questions (existing). Course **grade check = all check questions, 80% pass**
  opens the next grade (existing `PASS`, `saveCheck`).
- Per grade, **one performance task** (new `prompt` or `code` question with a rubric, scored by rules, e.g. "improve this
  prompt from 2/6 to 5/6 features", "fix the three bugs in this AI program"). Required for the grade pass (suggest 1 of
  the check's 20-26 questions weight, plus must score at least 4/6 on the rubric). Free-text parts that a rule cannot
  judge are NOT auto-scored: they are portfolio items reviewed by the parent.
- Spaced review and mixed rounds already work for any family.
- **Capstone per band** (portfolio, parent sign-off in the parent page, not model-graded; the teacher gives feedback only):
  G4 Prompt Card Deck; G6 fact-checked report; G8 mini-game + design doc; G10 assistant + model card;
  G12 capstone system + eval report + presentation. Rubric (4 levels): works as specified / tested / reviewed and
  explained / honest AI-use and risks.

### Mapping to published frameworks (what I checked)

| Source | Status | How the course maps |
|---|---|---|
| **UNESCO, AI competency framework for students (2024)**: 12 competencies, 4 dimensions (human-centred mindset, ethics of AI, AI techniques and applications, AI system design), 3 progression levels (Understand, Apply, Create). https://www.unesco.org/en/articles/ai-competency-framework-students | confirmed by search; full competency text not read | G3-6 = Understand; G7-10 = Apply; G11-12 = Create. Mindset/ethics = strand S; techniques = U; system design = T+B |
| **EC + OECD, AI Literacy Framework for primary and secondary education** (draft May 2025, final launched 2026; domains Engage with / Create with / Manage / Shape (draft: Designing) AI; sources disagree on 19 vs 22 competences). https://ailiteracyframework.org/ ; https://ec.europa.eu/newsroom/eacea_oep/items/944140/ | confirmed by search; competence list not read | Engage = U+S; Create with AI = P+B; Manage = T (agents, human in loop, eval); Shape = G10-12 systems. Feeds the OECD PISA 2029 assessment |
| **AI4K12, Five Big Ideas in AI** (Perception; Representation & Reasoning; Learning; Natural Interaction; Societal Impact) in 4 grade bands K-2, 3-5, 6-8, 9-12. https://ai4k12.org | confirmed; band charts partly read | Perception: G3 t02, G6 t02; Learning: G3 t03, G4, G6 t01, G8 t01; Reasoning: G5 t01, G7 t02-03; Natural interaction: all prompting topics; Societal impact: strand S every grade |
| **CSTA/AI4K12, "AI Learning Priorities for All K-12 Students" (2025)** and the 2026 CSTA PK-12 standards, which spread AI through the five concepts with an [AI] tag (so AI is not a separate CSTA course). https://csteachers.org/pk12standards/ | confirmed via secondary summaries **[verify]** | Course supplies the AI strand a CS curriculum otherwise spreads thin; cross-reference table to be built from the PDF during authoring |
| **UK DfE, generative AI product safety expectations** (Jan 2025, updated early 2026): filtering, activity logging, security, design/testing, governance; distress detection; manipulation and emotional dependence | confirmed via secondary summaries **[verify]** against gov.uk | Used as the checklist for the Lab itself (section 4), not as curriculum |
| **IB, "AI in learning, teaching, and assessment"**: AI-generated work in assessment must be credited and referenced. https://www.ibo.org/programmes/artificial-intelligence-ai-in-learning-teaching-and-assessment/ | confirmed | G10-12 integrity topics; AI-use ladder |
| **Cambridge International, guidance on generative AI in coursework** | only secondary sources found; official page not retrieved **[verify]** | same topics; do not cite specifics in lessons until read |
| **Anthropic prompt-engineering docs** (be clear and direct, examples/multishot, think step by step, structure with XML-style tags, system prompts/roles, iterate and evaluate; plus "context engineering" post). https://anthropic.mintlify.app/en/docs/build-with-claude/prompt-engineering/overview ; https://www.anthropic.com/research/effective-context-engineering-for-ai-agents | confirmed (docs mirror and Anthropic post) | G4-10 prompt craft sequence; G12 context engineering |
| **OpenAI prompt-engineering guide** (six strategies: clear instructions, reference text, split tasks, give time to think, use tools, test systematically) | official page not retrieved; strategies seen on secondary pages **[verify]** | same sequence: constraints, grounding (G9), chains (G10), tools (G11), eval (G9-10, 12) |
| **Anthropic "AI Fluency" 4Ds (Delegation, Description, Discernment, Diligence)** | from memory, **not checked this session [verify]** | optional spine for the parent summary only |

**What "equivalent" can honestly mean.** A child who passes every grade check, the performance tasks and the band
capstones has demonstrated the competences in the UNESCO and EC-OECD frameworks at the stated levels, using tasks the
parent can inspect. This is *alignment*, not certification: none of these bodies certifies a product like this.
For outside validation, recommend (a) a parent/teacher panel at the G12 capstone, (b) a portfolio the child can show
a university or employer, (c) an optional external check at G10-12 (a local CS teacher or a recognised course), to be
chosen by the parent. I did not verify any third-party certificate suited to children and will not name one.

Gap to confirm before any claim in Thai or English marketing: obtain the primary PDFs of UNESCO, EC-OECD, CSTA and
Cambridge and make the cross-reference table line-by-line (a task for the content pass, section 7).

---

## 6. Code integration plan (adding a seventh family)

Effort in engineer-days for one engineer who knows the repo; agent-assisted work is likely faster; treat as
+/- 50%.

| Area | Files | Change | Days |
|---|---|---|---|
| Types | `src/lib/school/types.ts` | `Family` += `"ai"`; new `Question` kinds `flag`, `rank`, `build`, `prompt`, `code` (+ interfaces); lab block type or `lab?: LabSpec` on `Topic` | 1 |
| Catalog | `src/lib/school/catalog.ts` | `TEACHERS.ai` (Echo 🦜), `FAMILY_ORDER` += "ai", `FAMILY_NAME`, `FAMILY_NAME_TH` ("ปัญญาประดิษฐ์ (AI)"), generate `g3-ai`..`g12-ai` (skip G1-2 in `core()`; add to `sharedUpper()` for G10-12) | 0.5 |
| Access | `src/lib/school/progress.ts` | `isOpen` has `STRETCH = 3` for all families; AI gets its own smaller stretch (suggest 1) and optional soft prerequisite note from Computing; `passedFamily` works as is | 0.5 |
| Home and map | `components/school/SchoolHome.tsx` (hard-coded list of six families in `anyOpen`), `lib/school/map.ts` (`FAMILY_ICON`), `lib/schedule/suggest.ts` and `ScheduleCard.tsx` (subject picker), `SchoolParentCard.tsx` | use `FAMILY_ORDER`; add icon; add the subject to the Family Schedule | 1 |
| Tutor prompt | `src/lib/school/tutor-prompt.ts` | an `ai` branch: do not write the child's prompt for them, ask them to try then critique; never present model output as true; refuse and redirect requests for harmful or private uses; reinforce "is it checked?"; `voice()` unchanged | 0.5 |
| Lab route | `src/lib/api/tutor.ts`, `src/app/api/tutor/route.ts`, worker route in `worker.ts`, new `src/lib/school/ai-labs.ts`, `src/lib/api/lab-check.ts` (input filter) | `lab` request kind, server-held lab registry, PII filter, caps, model env var, usage + quota | 3-4 |
| Quota and parent switch | `src/lib/account/service.ts` (Accounts DO), `plans.ts`/`membership.ts` (`can("ai_lab")`), `/ai-turn`, `lib/botopia/save` type for the child's AI settings | per-child lab flag, daily lab cap, grade cap; parent page card | 2-3 |
| UI: questions | `QuestionCard.tsx`, `CheckView.tsx`, `TopicView.tsx`, `ReviewView.tsx` | render and score `flag`, `rank`, `build`, `prompt`, `code`; make sure checks and review rounds accept them | 3 |
| UI: Prompt Lab | new `components/school/ai/PromptLab.tsx`, `lib/school/ai-rubric.ts` | simulated lab + live mode, transcript logging | 4 |
| UI: code in School | new `CodeQuestion.tsx` using `lib/game/python/{pyRunner,harness}.ts`; `BuildViewer.tsx` (sandbox iframe) | the existing Pyodide worker serves it | 4-5 |
| Hardening | `public/py-worker.mjs`, headers (CSP) in `worker.ts` / static headers | network block for learner code (3.2) | 1 |
| Portfolio | new `app/school/builds`, `lib/school/builds.ts`, cloud save size check in `lib/account/{sync,rules,client}.ts` | My Builds, prompt log, parent view, sign-off | 3-4 |
| Mini-git (optional) | new component | G11 t11 | 2 |
| Scripts | `scripts/verify-school.mjs` (new kinds, family lists), `gen-level-index.mjs`, `school-hours.mjs` (`FAMILIES` list), `verify-spoken.mjs` (EP list is "math, english, science, computing": add `ai`), `check-i18n.mjs` (new UI strings must be th/en pairs), new `verify-ai-labs.mjs` (rubric golden tests, every feature set has a recorded answer, no personal data, no URLs), `record-lab-outputs.mjs` | 3 |
| i18n | `lib/i18n*`, Parent card strings, Lab UI | tx(lang, th, en) pairs; course content stays English (EP by design) | 1 |
| Docs | `AUTHORING.md` (AI section, question kinds, brand-free rule), `SYLLABUS.md` (AI brief), `CLAUDE.md` (safety rules 1-10), `docs/HANDOFF.md` | 1 |

Approximate totals: Phase A (family wired in, content-only, existing kinds): **3-4 days**. Phase B (new kinds + simulated
lab): **+7-9**. Phase C (live lab, quota, parent switch): **+5-7**. Phase D (code in School, sandboxes, hardening,
portfolio): **+9-11**. Phase E (mini-git, polish): **+3**. Whole thing about **27-34 engineer-days**, uncertainty high on
Phases C and D (cloud save size, Huawei/older tablets running Pyodide and sandboxed iframes: the repo already notes a
Huawei browser lacks some APIs; must be tested).

Test additions: the repo's verify scripts pattern (pure functions testable in node); no framework change.

---

## 7. Production plan

### Volume
- 127 topics; about 1,100 practice questions (avg 9) + 254 check questions + 10 performance tasks + about 120
  lab specs (about 100 simulated labs with 8-16 recorded answers each).
- Content passes follow what the repo's history shows works (author, then line-by-line audits):
  1. **Author** per course (1 agent per grade, `AUTHORING.md` shape, lessons + practice + check + story/quest/facts), 10 runs.
  2. **Verify and repair** (`verify-school`), 10 runs.
  3. **Accuracy audit**: second agent checks every claim about AI (these facts age fast), 10 runs.
  4. **Class (teach/lecture) and spoken-line audit**, 10 runs.
  5. **Lab recording**: scripts run models to record answers, then a human-grade review, 1 pass per grade.
  6. **Child-safety review**: every lab and every example prompt checked for personal data, brands, scary content, 1 pass.
  7. Parent review of G7 before any further grade.
  So about 40-50 agent runs plus the recording script. Calls to record outputs: roughly 100 labs x 10 variants = 1,000
  calls, low tens of dollars (**estimate**).

### Order
1. Phase A + B in code, then **pilot G7** (the 12-year-old is in G7; every mechanic appears: prompting, Python
   building, review, tests, portfolio). Parent reviews before more content.
2. **G5** (10-year-old; first live-lab grade).
3. **G6, G8**, then **G3-4** (the 5- and 7-year-olds can only reach them through stretch, so lower priority), then G9-12.
4. Phase C (live lab) lands after G7 is validated with simulated labs; the pilot decides if live is needed at all.
5. Phase D (code/builds) before G7's code topics ship; G7 t02, t08-t12 need it, so Phase D is in the pilot path
   (that is the biggest schedule risk). Fallback: G7 pilot first with only non-code topics.

### Risks
| Risk | Why it matters | Mitigation |
|---|---|---|
| Content goes stale | AI products and rules change monthly | durable concepts, no brands/versions, `verifiedOn` per lab, yearly refresh |
| Wrong facts | AUTHORING says wrong content is the worst bug | accuracy audit pass; cite sources in `standard` |
| Over-claiming "prompt engineer" | no official credential exists | say "aligned"; portfolio and external panel |
| Jailbreak / unsafe output from live lab | children are the audience | layers in 3.1, default off, transcripts, small caps |
| Cost | shared $90 budget with the tutor | separate lab quota, small model, measure in pilot |
| AI-written code run on the child's device | network, loops | CSP, worker rules, sandbox iframe (3.2) |
| Cheating concerns | child lets AI do homework | AI-use ladder, tutor policy, in-app checks, parent visibility |
| Dependence | child stops thinking | "understand before outsource", review-first tasks, no answer-dumping, gentle session limits (existing) |
| Device support | Pyodide size and Huawei browser quirks | test early on the family's tablets (HANDOFF says Huawei quirks exist) |
| Scope creep with the G1-6 curriculum gap work | the parent also asked for the EP gap analysis | sequence AI after that audit, or run in parallel but on separate files |
| Cloud save size | builds can be large | cap each build (e.g. 100 KB), count in sync rules; verify limits in `docs/accounts.md` |

---

## 8. Open questions I could not settle alone (parent decides)
1. Live Prompt Lab: allow at all, from which grade, daily cap, budget share.
2. Real products: do you want family missions with real AI tools (G9+), or in-app only?
3. Sharing: may finished builds go to the family Plaza (parent-approved), or stay private?
4. Pilot grade and timing relative to the EP curriculum gap work.
5. Tool names: keep lessons brand-free (my recommendation) or allow common product names at G9+.
