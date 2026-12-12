# Botopia platform plan: mixing learning and play, going commercial, App Store and screen-time control

Draft v1, 2026-12-12

## 1. Goals

1. Let children take turns between play and learning on a schedule the parent sets. For example: play for 30 minutes, then do 2 School levels, then play for 20 minutes, then go back to learning.
2. Let other families use it, and make it a commercial product.
3. Publish it as an app on the App Store (iPad, iPhone) and Google Play (Android).
4. Let parents control how long children use the iPad or phone.

**Core decision:** game and school must be **one app, under one name and one domain** (option ก, botopia.samud.ai). Mixing learning and play needs one shared timer, one set of profiles and one parent page. If they are split across two domains, the browser treats them as two separate websites, so the two halves cannot see each other's time or progress.

---

## 2. Play ⇄ learn loop ("Family Schedule")

### How it looks to children

- The top bar always shows the current block, for example 🎮 Play time 30:00, or 📚 Learning 0/2 levels.
- When play time is almost up:
  - A gentle warning appears 5 minutes before the end, and again 1 minute before.
  - The game never cuts off in the middle of a level or a race. The child can finish what they are on. A safety cap of +3 minutes keeps this from running long.
  - The game saves automatically. Then Nano says, "Brain break! Let's power up with 2 School levels." A big button takes the child straight to the levels that AJARN School has picked for their level.
- After finishing their learning, the child gets a celebration and play time unlocks right away. They come back to exactly where they left off in the game.
- Learning is never framed as a punishment. Learning blocks give a small extra reward, such as a Bits bonus, a "Smart Streak" badge or a rare outfit item. This is a reward, not a penalty for skipping.
- Children can see the whole day's plan as a train, for example 🎮→📚→🎮→📚→🌙. They know what comes next and how much is left.

### What parents set (on the /parent page, behind the PIN)

| Setting | Example |
|---|---|
| Schedule | Play 30 → learn 2 levels → play 20 → learn 2 levels |
| Learn by level count or by time | 2 levels, or 15 minutes |
| Subjects for learning blocks | Maths + English, or let the AI teacher choose from weak spots |
| Total daily limit | Weekdays 1 hour 30, weekends 2 hours 30 |
| Bedtime | After 20:00, show "Good night" and lock |
| Different rules per child | น้องบีม (5) uses shorter blocks |
| Real homework | Parent ticks "finished school homework" to unlock a play block |
| Remote pause / give extra time | From the parent's phone (once accounts exist, see section 3) |

### Technical design

- A single **Session Engine** sits at the top of the app and tracks blocks, time and level counts.
  - Every School level and every game level sends a "done" event to it.
  - Pages ask it whether they may continue.
  - Today's rules are written into the profile as data, for example `rules: { blocks:[{play:30},{learn:{levels:2}}], dailyMax, bedtime }`.
- Time counts only while the screen is open and the child is active (it uses `visibilitychange`). It keeps counting across a page reload, so reloading does not reset it.
- At first, data stays on the device. Once accounts exist, the server checks the rules too, so clearing data or switching devices cannot get around them.
- This replaces the existing gentle 20-minute session end, and still follows CLAUDE.md: gentle, no scaring, no dark patterns.

---

## 3. Going commercial: what has to change

| Area | Now (family use) | Needed for commercial |
|---|---|---|
| Saves | In the browser (localStorage); lost if the device changes | **Parent account + cloud save**, synced across devices (Cloudflare D1 or Durable Objects) |
| Sign-in | None | Parents sign in with Sign in with Apple, Google or email. Children never sign in and never give personal information; they just pick their avatar |
| Law | Family only | Children's data rules: Thailand **PDPA** (consent from parent or guardian), US **COPPA**, UK Age Appropriate Design Code, GDPR-K. Need a privacy policy, terms, verifiable parental consent, and data deletion on request. **Must be reviewed by a lawyer before launch** |
| Playing together | Family rooms with a code | **No strangers.** Only family or friends the parent approves, or a school class. No live voice with strangers. Chat uses ready-made phrases plus filtering. Need a report button and a moderation team |
| AI teacher | Daily cap for one family | Quota per child, tied to the subscription plan. Follow Anthropic's usage policy for products used by minors (safeguards, telling users it is AI). Parents can see transcripts |
| Payment | None | Monthly or yearly subscription. **Inside apps you must use Apple / Google in-app purchase** (15–30% fee; 15% for small developers). On the web, a payment gateway such as Stripe or Omise. No loot boxes, no real-money purchases inside the game |
| Hosting | Cloudflare free plan | Workers Paid at $5/month plus usage-based costs. It scales well; AI cost is the main cost to watch |
| Support | — | Help pages, a support email, a status page, error tracking that doesn't collect children's data |
| Content | Original | Fine as is. Check that no art or names copy existing games. Have teachers review content flagged as sensitive |

**Suggested business model:** free to try (the first islands, plus a little School content), then a family subscription covering up to 4 children with everything unlocked. A school plan can come later, with a teacher dashboard and class rooms.

---

## 4. App on iPad, iPhone and Android

### Options

| Approach | Pros | Cons | Verdict |
|---|---|---|---|
| PWA (now) | Already done, free | Not in the store, no access to Screen Time, iOS restrictions | Keep for the web |
| **Capacitor** (wraps the existing web app in a native app) | Reuses almost 100% of the current code (Next static export + three.js + Pyodide). Native plugins can be added: Screen Time, notifications, in-app purchase, Sign in with Apple | Some native code needed for Screen Time. A Mac (or a cloud Mac) is needed to build for iOS | ✅ **Recommended** |
| Rewrite in React Native / Flutter | Fully native | Rewrite everything, months of work | ❌ |

- Costs: Apple Developer $99/year; Google Play $25 one time.
- Capacitor is a new npm package, so it needs approval before it is installed.
- Before going public, the family can test through TestFlight (iOS) and Internal testing (Android).
- Store rules for children's apps (the **Kids Category**):
  - no third-party ads or tracking;
  - a parental gate before purchases and external links;
  - a clear privacy policy.

---

## 5. Controlling device time (iPad, phone, Android)

There are two levels of control, and they need to work together:

| Level | Who controls it | What it does |
|---|---|---|
| **Inside Botopia** | Our app (section 2) | Play/learn blocks, daily limit, bedtime. Works on every device, including the web |
| **The whole device** | The operating system | Limits other apps (YouTube, games), total screen time, which apps are allowed |

### iPad / iPhone

- **Use right away, free:**
  - **Screen Time**, with Family Sharing, set from the parent's iPhone.
  - **Guided Access**, which locks the iPad to a single app.
- **In the native app (Phase 2):** use Apple's **Screen Time API** (FamilyControls, ManagedSettings, DeviceActivity). It can do things like:
  - "Unlock YouTube for 20 minutes once 2 School levels are done";
  - "Block other apps during learning blocks".
  - This needs the **Family Controls entitlement**, which you must apply to Apple for, plus some Swift code as a Capacitor plugin.

### Android

- **Use right away:** **Google Family Link**, which sets time limits, bedtime and allowed apps from the parent's phone.
- **In our app:** control our own app's time, as on iOS.
- Locking other apps on Android needs special permissions (Device Admin / Accessibility), which Google Play restricts heavily. **Not recommended.** Use Family Link for device-wide control.

**Summary:** Botopia controls its own play/learn time. Whole-device control uses Screen Time / Family Link. In the iOS app, the two can be linked through the Screen Time API.

---

## 6. Roadmap

| Phase | What | Result |
|---|---|---|
| **0. Now** | Single app on botopia.samud.ai (option ก) + a "move my save" button + **Family Schedule** in the browser + family Screen Time / Family Link setup guide | The children use the play/learn loop right away |
| **1. Accounts** | Parent account, cloud save, multiple devices, remote control from the parent's phone, server-side rule checks | Ready for multiple devices; the base for commercial |
| **2. Apps** | Capacitor for iOS and Android, TestFlight for the family, Screen Time API, notifications | Installed on iPad / Android like a real app |
| **3. Commercial beta** | Lawyer + privacy policy, subscriptions (IAP + web), support, moderation, a few trial families | First paying customers |
| **4. Schools** | Teacher dashboard, class rooms, curriculum reports | B2B revenue |

Phases 0 and 1 benefit the family directly and are also the base for commercial use. Phase 3 should start only after the product has been used by the family until it is solid.
