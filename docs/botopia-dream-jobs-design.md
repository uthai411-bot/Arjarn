# Botopia: Dream Jobs City (เมืองอาชีพในฝัน): design draft v1

A new part of Botopia where children play make-believe jobs: doctor, chemist, physicist, scientist, programmer, and more later. Through play they build their own career road map. The feel is a fantasy game. It must not feel like learning about a real job.

---

## 1. Analysis: why would children want to play?

The parent set 6 goals: things to discover, imagination, curiosity, wanting to win, succeeding, and being recognised by the group. Each goal maps to a game mechanic:

| Goal | What it means in the child's head | Mechanic that delivers it |
|---|---|---|
| Things to discover | "What's behind that door?" | Mystery cases marked **?** on the map, secret rooms, rare patients and creatures, collectible case files |
| Imagination | "I'm a super genius" | Fantasy setting (cute monsters, robots, magic potions), a lab you decorate yourself, inventing and naming your own potions and gadgets |
| Curiosity | "Why did it turn out like that?" | Every result has a one-line "why", plus a **"Try what-if"** button to experiment again. A discovery book collects every discovery (like a monster collection book) |
| Wanting to win | "One more time, and I'll get 3 stars" | Stars, boss cases, a daily challenge, unlimited retries with no penalty, a "personal record" |
| Succeeding | "I did it!" | Difficulty goes up gradually, with a hint every time you get stuck. No one gets stuck for long |
| Recognised by the group | "My friends saw me get my title" | Titles and uniforms on the avatar, visible in the Plaza; a Hall of Fame; inviting friends to help with a case (a doctor heals a teammate, a chemist brews a potion for the team) |

**What makes it boring (avoid):** real salaries, real exams, paperwork, long text, being scored down for wrong answers, comparing ranks across ages.
**Core principle:** **a job is a superpower, not a burden.** Real knowledge is hidden inside the game mechanics. Children learn without noticing.

---

## 2. The world: Dream Jobs City

A new zone of Botopia, walked to from the Plaza through a portal. Each job is a district with its own original look:

| Job | District | Fantasy setting | Real knowledge hidden inside |
|---|---|---|---|
| 🩺 Doctor | **Creature Clinic** | Treat cute monsters, robots and people with funny illnesses that are based on real ones | Human body, illness symptoms, germs, first aid, diagnosis by reasoning |
| 🧪 Chemist | **Potion Lab** | Brew magic potions that are really chemistry | States of matter, mixing, acids and bases (red cabbage indicator), reactions, measuring |
| ⚡ Physicist | **Gadget Park** | Build gadgets and stunts | Force, motion, angles, friction, magnets, electricity, light and mirrors, gravity on different planets |
| 🔬 Scientist / biologist | **Wild Lab** | Look after and study strange creatures and plants | Living things, food chains, ecosystems, experiments and variables |
| 💻 Programmer | **Bot Agency** (links to the existing Botopia islands) | Hacker team that solves problems for the whole city | Code, logic, data, automation |
| 🛠 Engineer | Links to **Build Lab** (in progress) | Build cars, planes, spaceships | Design, testing, improving |

Later districts: Astronaut (Star Port), Vet, Architect, Kitchen Scientist (chef + chemistry), Detective (forensic science).

---

## 3. Core loop of every job (same pattern, different content)

```
📋 A case arrives  →  🔍 Investigate / collect clues  →  🧪 Act (mini-game)  →  🎉 Funny result + "why"  →  ⭐ Reward  →  🔓 Harder case
```

- **A case arrives:** a patient walks in, the city calls for help, or a potion order comes in, told as a 20–30 second cartoon (re-using the same characters as AJARN School).
- **Investigate:** use tools to collect clues (stethoscope, thermometer, microscope, magnifying glass).
- **Act:** a short mini-game (2–5 minutes) that uses a real idea.
- **Result:** even a failure is funny, for example the potion explodes into bubbles and the patient turns purple for a moment. The game says "why" in one line, and the child can try again straight away.
- **Reward:** stars, Bits, new tools, uniform pieces, and a case file for the collection.

---

## 4. Reusable mini-game engines (so new jobs need no new code)

Following the **"careers are configuration, never code"** principle in CLAUDE.md, every case is written as data (JSON) that picks one of these engines:

| Engine | How to play | Example use |
|---|---|---|
| **Clue Detective** | Collect clues, then choose the cause that fits all of them (narrowing down a decision tree) | Doctor diagnosing, finding an ecosystem problem |
| **Mix & Measure** | Pour, mix, heat and measure to hit a target value | Potions, mixing a medicine to the right strength (pretend, never real doses) |
| **Step Sequence** | Put steps in the right order (picture-first for little children) | First aid, experiment steps |
| **Slider Sim** | Adjust values, see the result, and find the best setting | Catapult angle, a germ outbreak in town |
| **Build & Test** | Assemble, test, improve | Gadgets, bridges (shared with Build Lab) |
| **Code Bot** | Write a program (the existing Botopia engine) | Medicine delivery robot, lab robot |

New job = new data + new art. No new game system needed.

---

## 5. Example job: Doctor (from easy to complex)

Patients are cute monsters, robots and people. No gore. **Every first-aid case says "tell an adult" first**, as CLAUDE.md requires. Medicines are pretend ones such as "Bubble Syrup" or "Star Spray", never real drugs or doses.

| Level | Case | Engine | Hidden knowledge |
|---|---|---|---|
| 1 | **Ouch!** A robot falls and scrapes its knee | Step Sequence | Tell an adult → wash → cover with a plaster |
| 2 | **Hot Head:** a monster has a fever | Clue + read the thermometer | Reading numbers, normal vs high temperature |
| 3 | **Sneeze Storm:** a creature can't stop sneezing | Clue Detective | Allergies, testing one thing at a time |
| 4 | **Crack!** A broken bone | X-ray puzzle + Step | Skeleton, splints |
| 5 | **Tummy Trouble:** a mystery tummy ache | Clue (food diary) | Digestive system, clean food |
| 6 | **Glowing Spots** | Clue Detective (several symptoms) | Comparing symptoms to work out the cause |
| 7 | **Germ Invasion:** germs spread across town | Slider Sim | Hand washing, spreading, immunity |
| 8 | **Heart Pipes:** a creature's blood flow is blocked | Pipe puzzle | Circulatory system, pulse |
| 9 | **Brain Signals:** a robot's signals are crossed | Wiring puzzle | Nervous system |
| 10 | **Boss: The Mystery Illness** | Clue Detective with a limited number of tests | Reasoning like a real doctor: choose which tests are worth doing |

Specialisations once the basics are done: Germ Hunter, Animal Doctor, Bone Expert, Brain Lab.

## 6. Short examples for other jobs

- **🧪 Potion Lab:** colour potions (mixing colours) → cold potion (ice melting / freezing) → the potion that changes colour (red cabbage + vinegar/soap) → fizzing potion (bicarbonate + vinegar, safe) → boss: brew a potion to rescue the town's dirty river (separation and filtering).
- **⚡ Gadget Park:** ramps and toy cars (friction) → catapult over a wall (angle) → magnet path → circuits to light the city → laser mirror puzzle → boss: jump on the Moon vs Earth (gravity).
- **🔬 Wild Lab:** what does this creature eat? (food chain) → build a home suited to the creature (habitat) → fair-test experiment → boss: save a wobbling ecosystem.
- **💻 Bot Agency:** write a program for a medicine delivery robot at the clinic, a potion-mixing robot at the lab, and a light-switching robot in Gadget Park. This joins every job together.

---

### Built: Gadget Park, Wild Lab, Bot Agency (10 cases each, 3 tiers, same 4 engines)

| Job | Cases (engine) | Safety line on every case |
|---|---|---|
| ⚡ Physicist, Gadget Park | Ramp Racer (friction, slider, taster) · Over the Wall (throwing) · Magnet Mystery (clue) · Light Up the City (circuit, step) · Light Bounce (reflection) · Seesaw Balance (levers, mix) · Egg Drop Rescue (air resistance) · Twang Guitar (pitch, mix) · Chain Reaction (energy, step) · Boss: Moon Mystery (gravity, clue with 1-2 tests) | Toy batteries only, never the plugs in the wall |
| 🔬 Scientist, Wild Lab | Who Eats What? (food chain, step, taster) · Shelly's Home (habitat, clue) · Bird Bath (measuring, mix) · Mystery Tracks (evidence, clue) · Bee Garden (pollination, slider) · Damp or Dry? (fair test, step) · Tadpole Time (life cycle, step) · Hide and Seek (camouflage, slider) · New Creature! (classifying, clue) · Boss: Wobble Wood (ecosystem, slider) | Watch animals gently, never hurt them, put them back |
| 💻 Programmer, Bot Agency | Delivery Bot (sequence, step, taster) · Bug Hunt (debugging, clue) · Lost Gear Hunt (binary search, clue) · Charge Up! (loops, mix) · Weather Rules (IF rules, clue) · Lamp Code (binary, slider) · Sandwich Bot (exact instructions, step) · Crossing Bot (events, step) · Secret Code (cipher, slider) · Boss: City Glitch (clue with 2 tests) | none (pretend code); Nano visits the clinic, Gadget Park and the Wild Lab |

Verify (scripts/jobs-checks.ts) proves every case solvable at every tier, requires "with an adult" for anything a child could try at home or outdoors, denies plugs, sockets and lasers in Gadget Park and harming, trapping or taking animals home in the Wild Lab. All Dream Jobs cases, the Bot Agency's too, are play in the Family Schedule, never learning time (scripts/verify-schedule.mjs). Job and place names stay English in both languages, also on the Thai parent card.

## 7. Career road map shown as a skill map

- Each job is shown as a constellation, with cases as stars connected in a line. When the child finishes a case, its star lights up.
- **Titles by level:** Trainee → Apprentice → Pro → Expert → Legend. These are game names, not real ranks.
- **Every age can play:** each case has 3 difficulty levels that adjust automatically.
  - 5-year-olds: pictures and voice only.
  - 7-year-olds: simple rules.
  - 10–12-year-olds: reasoning, numbers and variables.
- **Career fair (try every job):** at the start, every child gets a short "taster case" for each job. The system then suggests what they seem to enjoy, based on what they replay and how many stars they collect: "You seem to love potions! Try Chemist Pro cases."
- **Crossover:** some cases need two jobs, for example the clinic needs a medicine, so the chemist brews it. This makes children curious about other jobs too.

## 8. Being recognised in the group (family only)

- **Titles and uniforms** (lab coat, doctor's coat, chemist's goggles) from the wardrobe, worn on the avatar in the Plaza.
- **Hall of Fame** in the Plaza: shows the latest discoveries of everyone in the family.
- **Team cases:** a team needs different jobs. The doctor heals, the chemist brews, the programmer writes the robot. Every role matters.
- **Shared goals:** for example, "this week the family discovers 30 creatures together". Children help each other instead of competing across ages.
- **Show your lab:** decorate your own lab and invite friends to look around.

## 9. For parents (behind the PIN, not shown to children)

The parent page shows which real subjects each case taught: biology, chemistry, physics, coding. It links them to AJARN School subjects and to the real path for each career. The Doctor card states clearly that the real job requires medical school and a licence, which the game cannot replace (as in CLAUDE.md).

## 10. Rules

- Original art only, never copying a real game. Prizes are Bits, badges and outfits only. No money, no gacha, no pressure.
- Short English game text, with voice reading it aloud for little children.
- Safety: no personal information; first aid always says "tell an adult" first; no gore; medicines are pretend.

## 11. Suggested build order

1. **MVP:** Dream Jobs City + **Doctor** (10 cases) + **Potion Lab** (10 cases) + the 4 core engines (Clue, Mix, Step, Slider) + the skill map + the career fair.
2. **Gadget Park** + **Wild Lab** + **Bot Agency** (built, see section 6).
3. Team cases, Hall of Fame, lab decoration, job uniforms (linked to the wardrobe).
4. New jobs as data: Astronaut, Vet, Architect, Kitchen Scientist, Detective.
