// Grade 11 · Island 8 · Ethics & Law Lane: Thailand's PDPA and Computer Crime Act,
// copyright and software licences, AI fairness, the environment and accessibility.
// General principles for learners, not legal advice. Rounds with numbers are proven by `py`.
import type { PuzzleLevelData } from "../../puzzleLevels";

export const ETHICS_LAW_LANE: PuzzleLevelData[] = [
  {
    id: "g11-ethics-01-personal-data",
    title: { en: "What Is Personal Data?", th: "ข้อมูลส่วนบุคคลคืออะไร?" },
    difficulty: 1,
    learn: {
      title: { en: "Thailand's PDPA protects personal data", th: "พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล (PDPA) ปกป้องข้อมูลของเรา" },
      points: [
        {
          en: "The Personal Data Protection Act B.E. 2562 (2019) has been fully in force since June 2022.",
          th: "พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 มีผลบังคับใช้เต็มรูปแบบตั้งแต่เดือนมิถุนายน 2565",
        },
        {
          en: "Personal data is any information that can identify a living person, directly or indirectly.",
          th: "ข้อมูลส่วนบุคคลคือข้อมูลที่ระบุตัวบุคคลที่ยังมีชีวิตได้ ไม่ว่าทางตรงหรือทางอ้อม",
        },
        {
          en: "Sensitive data needs extra care: health, religion, ethnicity, political views, criminal records and biometrics such as fingerprints.",
          th: "ข้อมูลอ่อนไหวต้องดูแลเป็นพิเศษ เช่น สุขภาพ ศาสนา เชื้อชาติ ความคิดเห็นทางการเมือง ประวัติอาชญากรรม และข้อมูลชีวภาพอย่างลายนิ้วมือ",
        },
        {
          en: "Collect only what you really need. This is called data minimisation.",
          th: "เก็บเฉพาะข้อมูลที่จำเป็นจริง ๆ เรียกว่าหลักการเก็บข้อมูลเท่าที่จำเป็น",
        },
      ],
      example: "Personal: full name, student ID, face photo\nNot personal: the school's bus timetable",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "Which of these is personal data?", th: "ข้อใดเป็นข้อมูลส่วนบุคคล?" },
        options: ["The canteen's opening hours", "A student's phone number", "The average class size", "A recipe for som tam"],
        answer: 1,
        explain: {
          en: "A phone number can be used to identify and contact one person. The others are about places or groups, not a person.",
          th: "เบอร์โทรศัพท์ใช้ระบุและติดต่อคนคนหนึ่งได้ ข้ออื่นเป็นข้อมูลของสถานที่หรือกลุ่ม ไม่ใช่ของบุคคล",
        },
      },
      {
        kind: "choice",
        prompt: { en: "Which one is sensitive personal data, needing the most care?", th: "ข้อใดเป็นข้อมูลส่วนบุคคลที่อ่อนไหว ต้องระวังที่สุด?" },
        options: ["A student's shoe size", "A student's club name", "A student's medical history"],
        answer: 2,
        explain: {
          en: "Health data is a sensitive category. If it leaks, it can lead to unfair treatment, so it usually needs explicit consent or another strict legal reason.",
          th: "ข้อมูลสุขภาพเป็นข้อมูลอ่อนไหว ถ้ารั่วไหลอาจทำให้ถูกปฏิบัติอย่างไม่เป็นธรรม โดยทั่วไปจึงต้องได้รับความยินยอมโดยชัดแจ้งหรือมีเหตุผลทางกฎหมายที่เข้มงวด",
        },
      },
      {
        kind: "choice",
        prompt: {
          en: "A café loyalty app asks for your national ID number just to collect coffee stamps. Which principle does this break?",
          th: "แอปสะสมแต้มร้านกาแฟขอเลขบัตรประชาชนเพียงเพื่อสะสมแสตมป์ ขัดกับหลักการข้อใด?",
        },
        options: ["Data minimisation", "Open source", "Accessibility"],
        answer: 0,
        explain: {
          en: "Stamps need a way to recognise you, not your ID number. Collecting more than the purpose needs adds risk for no benefit.",
          th: "การสะสมแต้มแค่ต้องจำลูกค้าได้ ไม่จำเป็นต้องใช้เลขบัตรประชาชน การเก็บเกินจุดประสงค์เพิ่มความเสี่ยงโดยไม่มีประโยชน์",
        },
      },
      {
        kind: "choice",
        prompt: { en: "Under the PDPA, what can a person ask an organisation to do with their data?", th: "ตาม PDPA เจ้าของข้อมูลขอให้องค์กรทำอะไรกับข้อมูลของตนได้?" },
        options: ["Pay them for every login", "Show them other people's data", "Let them see and correct it"],
        answer: 2,
        explain: {
          en: "Data subjects have rights, such as access, correction, deletion in some cases, and withdrawing consent. They never get other people's data.",
          th: "เจ้าของข้อมูลมีสิทธิ เช่น ขอเข้าถึง ขอแก้ไข ขอลบในบางกรณี และถอนความยินยอม แต่ไม่มีสิทธิดูข้อมูลของคนอื่น",
        },
      },
      {
        kind: "choice",
        prompt: {
          en: "Your class makes a sign-up form for a football tournament. Which question should you remove?",
          th: "ห้องเรียนทำแบบฟอร์มสมัครแข่งฟุตบอล คำถามข้อใดควรตัดออก?",
        },
        options: ["What is your team name?", "What is your religion?", "Which position do you play?"],
        answer: 1,
        explain: {
          en: "Religion is sensitive data and has nothing to do with a football match. Only ask what the purpose needs.",
          th: "ศาสนาเป็นข้อมูลอ่อนไหวและไม่เกี่ยวกับการแข่งฟุตบอลเลย ถามเฉพาะสิ่งที่จำเป็นต่อจุดประสงค์",
        },
      },
    ],
    intro: {
      en: "Welcome to Ethics & Law Lane! Every app collects data. Let's learn what counts as personal.",
      th: "ยินดีต้อนรับสู่ถนนจริยธรรมและกฎหมาย! ทุกแอปเก็บข้อมูล มาเรียนรู้ว่าอะไรนับเป็นข้อมูลส่วนบุคคล",
    },
    win: { en: "You can spot personal and sensitive data!", th: "แยกข้อมูลส่วนบุคคลและข้อมูลอ่อนไหวได้แล้ว!" },
    lesson: {
      en: "Personal data identifies a person. Sensitive data needs extra care. Collect only what you need.",
      th: "ข้อมูลส่วนบุคคลระบุตัวคนได้ ข้อมูลอ่อนไหวต้องดูแลเป็นพิเศษ และเก็บเฉพาะที่จำเป็น",
    },
  },
  {
    id: "g11-ethics-02-consent",
    title: { en: "Consent and Data Breaches", th: "ความยินยอมและข้อมูลรั่วไหล" },
    difficulty: 2,
    learn: {
      title: { en: "Using data fairly, and what to do when it leaks", th: "ใช้ข้อมูลอย่างเป็นธรรม และทำอย่างไรเมื่อข้อมูลรั่ว" },
      points: [
        {
          en: "An organisation needs a lawful basis to use personal data. Consent is one; a contract or a legal duty are others.",
          th: "องค์กรต้องมีฐานทางกฎหมายในการใช้ข้อมูลส่วนบุคคล ความยินยอมเป็นฐานหนึ่ง สัญญาหรือหน้าที่ตามกฎหมายก็เป็นฐานได้",
        },
        {
          en: "Good consent is clear, freely given, for a stated purpose, and as easy to withdraw as to give.",
          th: "ความยินยอมที่ดีต้องชัดเจน ให้โดยอิสระ ระบุจุดประสงค์ และถอนได้ง่ายเหมือนตอนให้",
        },
        {
          en: "Keep data only as long as it is needed, then delete it safely.",
          th: "เก็บข้อมูลไว้เท่าที่จำเป็น แล้วลบทิ้งอย่างปลอดภัย",
        },
        {
          en: "If a breach risks people's rights, the PDPC must generally be told within 72 hours of finding it.",
          th: "ถ้าข้อมูลรั่วไหลและมีความเสี่ยงต่อสิทธิของบุคคล โดยทั่วไปต้องแจ้งสำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคล (สคส.) ภายใน 72 ชั่วโมงนับจากที่ทราบ",
        },
      ],
      example: "☐ Yes, send me news about new menu items.\n(unticked by default, and an Unsubscribe link in every email)",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "Which description fits valid consent?", th: "ข้อใดตรงกับความยินยอมที่ใช้ได้?" },
        options: ["Clear, freely given and easy to withdraw", "Hidden in long small print", "Assumed if the user says nothing"],
        answer: 0,
        explain: {
          en: "Silence or a pre-ticked box is not real consent. The person must actively and knowingly agree, and be able to change their mind.",
          th: "การนิ่งเฉยหรือช่องที่ติ๊กไว้ให้ก่อนไม่ใช่ความยินยอมจริง ต้องเป็นการตกลงอย่างตั้งใจและรู้ตัว และเปลี่ยนใจได้",
        },
      },
      {
        kind: "choice",
        prompt: {
          en: "Ploy agreed that a gym app could send her marketing emails. Now she wants them to stop. What can she do?",
          th: "พลอยเคยยินยอมให้แอปฟิตเนสส่งอีเมลโฆษณา ตอนนี้อยากให้หยุดส่ง เธอทำอะไรได้?",
        },
        options: ["Nothing, consent lasts forever", "Withdraw her consent", "Hack the app to delete her email"],
        answer: 1,
        explain: {
          en: "Consent can be withdrawn at any time, and the app should stop using her data for that purpose. Hacking would itself be a crime.",
          th: "ถอนความยินยอมได้ทุกเมื่อ และแอปควรหยุดใช้ข้อมูลเพื่อจุดประสงค์นั้น ส่วนการแฮ็กเองก็เป็นความผิด",
        },
      },
      {
        kind: "choice",
        prompt: {
          en: "A tutoring school keeps every former student's address and phone number forever, just in case. What should it do?",
          th: "โรงเรียนกวดวิชาเก็บที่อยู่และเบอร์โทรของนักเรียนเก่าทุกคนไว้ตลอดไป เผื่อได้ใช้ ควรทำอย่างไร?",
        },
        options: [
          "Post the list online as a backup",
          "Sell the list to cover storage costs",
          "Keep data only as long as needed, then delete it safely",
        ],
        answer: 2,
        explain: {
          en: "Old data that is no longer needed is pure risk: if it leaks, people are harmed. Set a retention period and delete safely.",
          th: "ข้อมูลเก่าที่ไม่จำเป็นแล้วมีแต่ความเสี่ยง ถ้ารั่วไหลก็มีคนเดือดร้อน ควรกำหนดระยะเวลาเก็บและลบอย่างปลอดภัย",
        },
      },
      {
        kind: "order",
        prompt: {
          en: "A shop finds that customer data has leaked. Put the response steps in a sensible order.",
          th: "ร้านค้าพบว่าข้อมูลลูกค้ารั่วไหล เรียงขั้นตอนการรับมือให้เหมาะสม",
        },
        items: [
          "Contain the breach and stop the leak",
          "Assess the risk to the people affected",
          "Notify the PDPC within 72 hours if there is a risk",
          "Tell affected people if the risk is high",
          "Fix the cause and review security",
        ],
        explain: {
          en: "First stop the damage, then judge the risk. Report to the regulator in time, warn people at high risk so they can protect themselves, then fix the root cause.",
          th: "หยุดความเสียหายก่อน แล้วประเมินความเสี่ยง แจ้งหน่วยงานกำกับให้ทันเวลา แจ้งผู้ได้รับผลกระทบเมื่อเสี่ยงสูงเพื่อให้ป้องกันตัวได้ แล้วแก้ที่ต้นเหตุ",
        },
      },
      {
        kind: "input",
        prompt: {
          en: "A breach is found on Monday at 09:00. On which day at 09:00 does the 72-hour deadline end?",
          th: "พบข้อมูลรั่วไหลวันจันทร์ 09:00 น. กำหนด 72 ชั่วโมงจะครบวันอะไรเวลา 09:00 น.? (ตอบเป็นภาษาอังกฤษ)",
        },
        answer: "Thursday",
        accept: ["Thu"],
        placeholder: { en: "a day of the week", th: "ชื่อวันภาษาอังกฤษ" },
        explain: {
          en: "72 hours is exactly 3 days: Monday → Tuesday → Wednesday → Thursday. Weekends and holidays do not stop the clock.",
          th: "72 ชั่วโมงคือ 3 วันพอดี จันทร์ → อังคาร → พุธ → พฤหัสบดี (Thursday) และวันหยุดก็ไม่ได้ทำให้เวลาหยุดนับ",
        },
        py: `from datetime import datetime, timedelta\nfound = datetime(2025, 6, 2, 9, 0)\nassert found.strftime("%A") == "Monday"\nprint((found + timedelta(hours=72)).strftime("%A"))`,
      },
    ],
    intro: {
      en: "A juice bar on the lane collects customer emails. Let's help it use them fairly and safely.",
      th: "ร้านน้ำผลไม้ริมถนนเก็บอีเมลลูกค้า มาช่วยให้ร้านใช้ข้อมูลอย่างเป็นธรรมและปลอดภัยกัน",
    },
    win: { en: "Consent, retention and breach response: all clear!", th: "ความยินยอม ระยะเวลาเก็บ และการรับมือข้อมูลรั่ว เข้าใจหมดแล้ว!" },
    lesson: {
      en: "Use data with a lawful basis, keep it only as long as needed, and act fast and openly when it leaks.",
      th: "ใช้ข้อมูลโดยมีฐานทางกฎหมาย เก็บไว้เท่าที่จำเป็น และเมื่อรั่วไหลต้องรีบรับมืออย่างโปร่งใส",
    },
  },
  {
    id: "g11-ethics-03-computer-crime",
    title: { en: "The Computer Crime Act", th: "พ.ร.บ.คอมพิวเตอร์" },
    difficulty: 3,
    learn: {
      title: { en: "Thailand's Computer Crime Act", th: "พ.ร.บ.ว่าด้วยการกระทำความผิดเกี่ยวกับคอมพิวเตอร์" },
      points: [
        {
          en: "The Computer Crime Act B.E. 2550 (2007), amended in 2560 (2017), sets out offences involving computers.",
          th: "พ.ร.บ.ว่าด้วยการกระทำความผิดเกี่ยวกับคอมพิวเตอร์ พ.ศ. 2550 แก้ไขเพิ่มเติม พ.ศ. 2560 กำหนดความผิดที่เกี่ยวกับคอมพิวเตอร์",
        },
        {
          en: "In general it is an offence to access a system or data without permission, or to share someone's access codes.",
          th: "โดยทั่วไป การเข้าถึงระบบหรือข้อมูลโดยไม่ได้รับอนุญาต หรือการเปิดเผยรหัสผ่านของผู้อื่น เป็นความผิด",
        },
        {
          en: "So are intercepting data, damaging or changing data, and putting false data online that can harm the public.",
          th: "การดักรับข้อมูล การทำลายหรือแก้ไขข้อมูล และการนำข้อมูลเท็จเข้าสู่ระบบจนอาจเกิดความเสียหายต่อประชาชน ก็เป็นความผิดเช่นกัน",
        },
        {
          en: "A joke or curiosity is not an excuse. If you find a security hole, report it; never exploit it.",
          th: "การทำเล่น ๆ หรืออยากรู้ไม่ใช่ข้ออ้าง ถ้าพบช่องโหว่ให้แจ้งผู้ดูแล ห้ามนำไปใช้",
        },
      ],
      example: "Allowed: logging in to your own account.\nNot allowed: logging in to anyone else's.",
    },
    rounds: [
      {
        kind: "choice",
        prompt: {
          en: "Nat guesses his friend's password and reads her chats as a joke. In general, under the Computer Crime Act this is…",
          th: "ณัฐเดารหัสผ่านของเพื่อนแล้วเข้าไปอ่านแชตเล่น ๆ โดยทั่วไปตาม พ.ร.บ.คอมพิวเตอร์ ถือว่า…",
        },
        options: ["Unauthorised access, an offence", "Fine, because it was a joke", "Fine, if he logs out quickly"],
        answer: 0,
        explain: {
          en: "Accessing a system that is protected and that you have no permission to use is an offence. The reason or time spent does not change that.",
          th: "การเข้าถึงระบบที่มีการป้องกันโดยไม่ได้รับอนุญาตเป็นความผิด เหตุผลหรือเวลาที่ใช้ไม่ได้ทำให้ไม่ผิด",
        },
      },
      {
        kind: "choice",
        prompt: {
          en: "Someone posts a teacher's login for the grades system in a group chat. Is sharing it a problem?",
          th: "มีคนโพสต์รหัสเข้าระบบคะแนนของครูลงในแชตกลุ่ม การแชร์แบบนี้มีปัญหาไหม?",
        },
        options: ["Yes, sharing access codes is an offence", "No, if the password was weak", "No, it is only a school rule"],
        answer: 0,
        explain: {
          en: "Disclosing someone else's access measures so others can get in is itself an offence, even if the sharer never logs in.",
          th: "การเปิดเผยวิธีเข้าถึงระบบของผู้อื่นให้คนอื่นเข้าได้ ถือเป็นความผิดในตัวเอง แม้คนแชร์ไม่ได้เข้าระบบเองก็ตาม",
        },
      },
      {
        kind: "choice",
        prompt: {
          en: "A made-up post claims a dam has burst, and people panic. Which kind of offence relates to this?",
          th: "มีโพสต์แต่งขึ้นว่าเขื่อนแตก จนผู้คนตื่นตระหนก เกี่ยวข้องกับความผิดประเภทใด?",
        },
        options: ["Copyright infringement", "Breaking accessibility rules", "False data that may harm the public"],
        answer: 2,
        explain: {
          en: "Putting false data into a computer system in a way that may cause public panic or harm is covered by the Act. Check sources before you share.",
          th: "การนำข้อมูลเท็จเข้าสู่ระบบคอมพิวเตอร์ที่อาจทำให้ประชาชนตื่นตระหนกหรือเสียหาย อยู่ในขอบเขตของ พ.ร.บ.นี้ ตรวจสอบแหล่งที่มาก่อนแชร์เสมอ",
        },
      },
      {
        kind: "choice",
        prompt: {
          en: "A shop sends advert emails every day with no way to unsubscribe. What did the 2017 amendment generally add?",
          th: "ร้านค้าส่งอีเมลโฆษณาทุกวันโดยไม่มีวิธียกเลิกรับ การแก้ไขปี 2560 โดยทั่วไปเพิ่มอะไรไว้?",
        },
        options: ["All online adverts are banned", "Senders must let people easily refuse", "Only paper adverts are allowed"],
        answer: 1,
        explain: {
          en: "Adverts are allowed, but sending them in a way that annoys people without an easy way to opt out can be an offence.",
          th: "การโฆษณาทำได้ แต่การส่งจนก่อความเดือดร้อนรำคาญโดยไม่เปิดโอกาสให้ปฏิเสธได้ง่าย อาจเป็นความผิด",
        },
      },
      {
        kind: "choice",
        prompt: {
          en: "Ton notices a security hole in the school website that could show students' marks. What is the responsible thing to do?",
          th: "ต้นพบช่องโหว่ในเว็บไซต์โรงเรียนที่อาจทำให้เห็นคะแนนของนักเรียน ควรทำอย่างไรจึงจะรับผิดชอบที่สุด?",
        },
        options: ["Post it online to warn everyone", "Report it privately to the school IT team", "Test it by changing a few marks"],
        answer: 1,
        explain: {
          en: "Responsible disclosure: tell the owner privately and do not use the hole. Posting it publicly helps attackers, and changing data is an offence.",
          th: "การเปิดเผยอย่างรับผิดชอบคือแจ้งเจ้าของระบบเป็นการส่วนตัวและไม่ใช้ช่องโหว่นั้น การโพสต์สาธารณะช่วยผู้โจมตี และการแก้ไขข้อมูลเป็นความผิด",
        },
      },
    ],
    intro: {
      en: "Online actions have real-world rules. Let's see where Thailand's Computer Crime Act draws the line.",
      th: "การกระทำออนไลน์มีกฎในโลกจริง มาดูกันว่า พ.ร.บ.คอมพิวเตอร์ของไทยขีดเส้นไว้ตรงไหน",
    },
    win: { en: "You know where the legal lines are online!", th: "รู้แล้วว่าเส้นแบ่งทางกฎหมายบนโลกออนไลน์อยู่ตรงไหน!" },
    lesson: {
      en: "No permission means no access. Never share others' logins, check before you share news, and report security holes responsibly.",
      th: "ไม่ได้รับอนุญาตห้ามเข้าถึง ห้ามแชร์รหัสของผู้อื่น ตรวจข่าวก่อนแชร์ และแจ้งช่องโหว่อย่างรับผิดชอบ",
    },
  },
  {
    id: "g11-ethics-04-licences",
    title: { en: "Copyright and Licences", th: "ลิขสิทธิ์และสัญญาอนุญาต" },
    difficulty: 4,
    learn: {
      title: { en: "Who may copy, change and share a work?", th: "ใครคัดลอก ดัดแปลง และแจกจ่ายผลงานได้บ้าง?" },
      points: [
        {
          en: "Under Thai copyright law, a creator owns copyright in their work automatically. No registration is needed.",
          th: "ตามกฎหมายลิขสิทธิ์ของไทย ผู้สร้างสรรค์ได้ลิขสิทธิ์ในผลงานโดยอัตโนมัติ ไม่ต้องจดทะเบียน",
        },
        {
          en: "A licence says what others may do. Proprietary software usually keeps its source code secret.",
          th: "สัญญาอนุญาต (licence) บอกว่าคนอื่นทำอะไรได้บ้าง ซอฟต์แวร์กรรมสิทธิ์มักเก็บซอร์สโค้ดเป็นความลับ",
        },
        {
          en: "Open source: MIT lets you reuse code if you keep the notice. GPL is copyleft: share a changed version and you must share its source under the GPL too.",
          th: "โอเพนซอร์ส: MIT ให้นำโค้ดไปใช้ได้ถ้าคงข้อความลิขสิทธิ์ไว้ ส่วน GPL เป็น copyleft ถ้าแจกจ่ายฉบับที่แก้ไข ต้องเปิดซอร์สภายใต้ GPL ด้วย",
        },
        {
          en: "Creative Commons: BY means credit the creator, NC means non-commercial only, SA means share alike.",
          th: "ครีเอทีฟคอมมอนส์: BY คือต้องให้เครดิต NC คือห้ามใช้เชิงพาณิชย์ SA คือต้องใช้สัญญาอนุญาตแบบเดียวกัน",
        },
      ],
      example: "Photo: CC BY-SA 4.0\n→ credit the photographer\n→ share any edited version under CC BY-SA too",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "You use MIT-licensed code in your school app. What must you do?", th: "ใช้โค้ดที่มีสัญญาอนุญาต MIT ในแอปของโรงเรียน ต้องทำอะไร?" },
        options: ["Publish all your app's source code", "Pay the original author", "Keep the copyright and licence notice"],
        answer: 2,
        explain: {
          en: "MIT is a permissive licence. You may use, change and even sell the code, as long as the copyright and licence notice stays with it.",
          th: "MIT เป็นสัญญาอนุญาตแบบผ่อนปรน ใช้ แก้ไข หรือแม้แต่ขายได้ ขอแค่คงข้อความลิขสิทธิ์และสัญญาอนุญาตไว้",
        },
      },
      {
        kind: "choice",
        prompt: {
          en: "You improve a GPL program and give copies to other people. What does the GPL require?",
          th: "ปรับปรุงโปรแกรมที่ใช้ GPL แล้วแจกจ่ายให้คนอื่น GPL กำหนดให้ทำอะไร?",
        },
        options: ["Share your changed source code under the GPL", "Nothing at all", "Remove the original author's name"],
        answer: 0,
        explain: {
          en: "Copyleft keeps the freedom going: anyone who receives your version gets the source and the same rights. Using it privately without sharing has no such duty.",
          th: "copyleft ส่งต่ออิสระไปเรื่อย ๆ คนที่ได้รับฉบับของเราต้องได้ซอร์สโค้ดและสิทธิแบบเดียวกัน ถ้าใช้เองโดยไม่แจกจ่ายก็ไม่มีหน้าที่นี้",
        },
      },
      {
        kind: "choice",
        prompt: {
          en: "A photo is licensed CC BY-NC. Can a shop use it in a paid advert?",
          th: "ภาพถ่ายใช้สัญญาอนุญาต CC BY-NC ร้านค้านำไปใช้ในโฆษณาแบบเสียเงินได้ไหม?",
        },
        options: ["Yes, if it credits the photographer", "Yes, anything online is free", "No, NC means non-commercial only"],
        answer: 2,
        explain: {
          en: "Credit (BY) is needed, but NC forbids commercial use. The shop would need separate permission from the photographer.",
          th: "ต้องให้เครดิต (BY) ก็จริง แต่ NC ห้ามใช้เชิงพาณิชย์ ร้านต้องขออนุญาตจากช่างภาพแยกต่างหาก",
        },
      },
      {
        kind: "order",
        prompt: { en: "You want to use an image from the web on your club poster. Put these checks in order.", th: "อยากใช้ภาพจากเว็บบนโปสเตอร์ชมรม เรียงขั้นตอนการตรวจสอบ" },
        items: [
          "Find the original source of the image",
          "Read its licence or terms of use",
          "Check that your use is allowed",
          "Give credit the way the licence asks",
        ],
        explain: {
          en: "Copies get passed around, so start at the source. Then read the licence, check it allows your use (such as commercial or edited), and credit properly.",
          th: "ภาพมักถูกส่งต่อกันไป จึงต้องเริ่มจากต้นฉบับ แล้วอ่านสัญญาอนุญาต ตรวจว่าการใช้ของเราได้รับอนุญาต (เช่น เชิงพาณิชย์หรือดัดแปลง) และให้เครดิตให้ถูกต้อง",
        },
      },
      {
        kind: "choice",
        prompt: { en: "Which is true of proprietary software?", th: "ข้อใดเป็นจริงเกี่ยวกับซอฟต์แวร์กรรมสิทธิ์?" },
        options: [
          "Anyone may copy and resell it",
          "The source is usually secret and use follows the licence agreement",
          "It is always free of charge",
        ],
        answer: 1,
        explain: {
          en: "Proprietary software is owned by a company or person who controls copying and changes. Some is free to download, but you still must follow its licence.",
          th: "ซอฟต์แวร์กรรมสิทธิ์มีเจ้าของที่ควบคุมการคัดลอกและแก้ไข บางตัวดาวน์โหลดฟรีได้ แต่ก็ต้องทำตามสัญญาอนุญาต",
        },
      },
      {
        kind: "choice",
        prompt: {
          en: "Mint copies a whole chapter of a textbook and sells the copies to classmates. Is this fair use?",
          th: "มิ้นท์ถ่ายสำเนาหนังสือเรียนทั้งบทแล้วขายให้เพื่อน ๆ เป็นการใช้งานที่เป็นธรรมไหม?",
        },
        options: ["Probably not: it copies a lot and makes money", "Yes, because it is for study", "Yes, if she changes the font"],
        answer: 0,
        explain: {
          en: "Thai law allows some limited use for study or research, but not use that harms the owner's normal market. Selling copies of a large part is likely infringement.",
          th: "กฎหมายไทยยอมให้ใช้ได้บ้างอย่างจำกัดเพื่อการศึกษาหรือวิจัย แต่ต้องไม่กระทบการแสวงประโยชน์ตามปกติของเจ้าของ การขายสำเนาจำนวนมากจึงน่าจะละเมิดลิขสิทธิ์",
        },
      },
    ],
    intro: {
      en: "A student band wants to share code, music and photos online. Let's check the licences first.",
      th: "วงดนตรีของนักเรียนอยากแชร์โค้ด เพลง และรูปภาพออนไลน์ มาตรวจสัญญาอนุญาตกันก่อน",
    },
    win: { en: "You can read a licence like a pro!", th: "อ่านสัญญาอนุญาตได้อย่างมือโปร!" },
    lesson: {
      en: "Creators own copyright automatically. The licence tells you what you may do: MIT, GPL and Creative Commons each set different rules.",
      th: "ผู้สร้างได้ลิขสิทธิ์โดยอัตโนมัติ สัญญาอนุญาตบอกว่าเราทำอะไรได้ MIT, GPL และครีเอทีฟคอมมอนส์มีกติกาต่างกัน",
    },
  },
  {
    id: "g11-ethics-05-ai-planet",
    title: { en: "Fair AI, Green Tech, Open Doors", th: "AI ที่เป็นธรรม เทคโนโลยีสีเขียว ประตูที่เปิดกว้าง" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "Technology should be fair, sustainable and usable by everyone", th: "เทคโนโลยีควรเป็นธรรม ยั่งยืน และทุกคนใช้ได้" },
      points: [
        {
          en: "AI learns from past data. If that data is biased, the AI can repeat the bias, even if nobody meant it.",
          th: "AI เรียนรู้จากข้อมูลในอดีต ถ้าข้อมูลมีอคติ AI ก็อาจทำซ้ำอคตินั้น แม้ไม่มีใครตั้งใจ",
        },
        {
          en: "Test results for each group, and keep a human in charge of important decisions.",
          th: "ทดสอบผลลัพธ์แยกตามกลุ่ม และให้มนุษย์เป็นผู้ตัดสินใจเรื่องสำคัญ",
        },
        {
          en: "Computing uses energy and creates e-waste. Repairing and reusing devices helps most.",
          th: "การใช้คอมพิวเตอร์ใช้พลังงานและสร้างขยะอิเล็กทรอนิกส์ การซ่อมและนำกลับมาใช้ใหม่ช่วยได้มากที่สุด",
        },
        {
          en: "Accessible design (alt text, captions, good contrast, keyboard use) follows guidelines such as WCAG.",
          th: "การออกแบบให้ทุกคนเข้าถึงได้ (ข้อความแทนภาพ คำบรรยาย สีตัดกันชัด ใช้คีย์บอร์ดได้) มีแนวทางอย่าง WCAG",
        },
      ],
      example: "Group A: 30 of 50 accepted → 60%\nGroup B: 20 of 50 accepted → 40%\nA gap like this is a reason to investigate.",
    },
    rounds: [
      {
        kind: "input",
        prompt: {
          en: "A loan app's AI approved 45 of 60 applicants from Bangkok and 12 of 40 from rural provinces. What percentage of rural applicants was approved?",
          th: "AI ของแอปสินเชื่ออนุมัติผู้สมัครจากกรุงเทพฯ 45 จาก 60 คน และจากต่างจังหวัด 12 จาก 40 คน ผู้สมัครต่างจังหวัดได้รับอนุมัติกี่เปอร์เซ็นต์?",
        },
        answer: "30",
        accept: ["30%"],
        placeholder: { en: "a percentage", th: "เปอร์เซ็นต์" },
        explain: {
          en: "12 ÷ 40 = 0.3, so 30%. Bangkok is 45 ÷ 60 = 75%. A gap that large needs checking.",
          th: "12 ÷ 40 = 0.3 คือ 30% ส่วนกรุงเทพฯ 45 ÷ 60 = 75% ช่องว่างขนาดนี้ต้องตรวจสอบ",
        },
        py: `groups = {"Bangkok": (45, 60), "Rural": (12, 40)}\napproved, total = groups["Rural"]\nprint(round(approved / total * 100))`,
      },
      {
        kind: "choice",
        prompt: { en: "The rates are 75% and 30%. What is the best next step?", th: "อัตราอนุมัติคือ 75% กับ 30% ขั้นต่อไปที่ดีที่สุดคืออะไร?" },
        options: [
          "Ignore it, computers are always neutral",
          "Investigate the training data and test the model for bias",
          "Stop accepting rural applicants",
        ],
        answer: 1,
        explain: {
          en: "The gap might have fair reasons, or it might copy old unfair patterns in the data. Investigate, test each group, and fix the model if it is biased.",
          th: "ช่องว่างนี้อาจมีเหตุผลที่เป็นธรรม หรืออาจเลียนแบบรูปแบบที่ไม่เป็นธรรมในข้อมูลเก่า ต้องตรวจสอบ ทดสอบแยกกลุ่ม และแก้โมเดลถ้ามีอคติ",
        },
      },
      {
        kind: "choice",
        prompt: {
          en: "A hospital uses AI to flag X-rays that may show disease. Who should make the final decision?",
          th: "โรงพยาบาลใช้ AI ช่วยคัดภาพเอกซเรย์ที่อาจพบโรค ใครควรเป็นผู้ตัดสินใจขั้นสุดท้าย?",
        },
        options: ["The AI alone, it is faster", "Whoever is free at the time", "A trained doctor who reviews the AI's flag"],
        answer: 2,
        explain: {
          en: "Human oversight: AI can help a doctor work faster, but a trained person must check and be accountable for decisions that affect people's lives.",
          th: "มนุษย์ต้องกำกับดูแล AI ช่วยให้หมอทำงานเร็วขึ้น แต่ผู้เชี่ยวชาญต้องตรวจสอบและรับผิดชอบการตัดสินใจที่กระทบชีวิตคน",
        },
      },
      {
        kind: "choice",
        prompt: {
          en: "A blind student's screen reader cannot describe the photos on the school website. What fixes this?",
          th: "โปรแกรมอ่านหน้าจอของนักเรียนที่ตาบอดอธิบายรูปบนเว็บโรงเรียนไม่ได้ ต้องแก้อย่างไร?",
        },
        options: ["Add alt text to the images", "Make the images bigger", "Use brighter colours"],
        answer: 0,
        explain: {
          en: "Alt text is a short written description that screen readers speak aloud. Size and colour do not help someone who cannot see the image.",
          th: "ข้อความแทนภาพ (alt text) คือคำอธิบายสั้น ๆ ที่โปรแกรมอ่านหน้าจออ่านออกเสียงให้ ขนาดหรือสีไม่ช่วยคนที่มองไม่เห็นภาพ",
        },
      },
      {
        kind: "order",
        prompt: {
          en: "An old laptop still works but is slow. Order these choices from best to worst for the planet.",
          th: "แล็ปท็อปเก่ายังใช้ได้แต่ช้า เรียงทางเลือกจากดีที่สุดไปแย่ที่สุดต่อโลก",
        },
        items: [
          "Repair or upgrade it and keep using it",
          "Give it to someone who can reuse it",
          "Take it to a proper e-waste recycler",
          "Throw it in the general rubbish",
        ],
        explain: {
          en: "Most of a laptop's footprint comes from making it, so using it longer saves the most. Recycling recovers metals, and the bin can leak toxic materials.",
          th: "ผลกระทบส่วนใหญ่ของแล็ปท็อปเกิดตอนผลิต การใช้ให้นานขึ้นจึงช่วยมากที่สุด การรีไซเคิลนำโลหะกลับมาใช้ได้ ส่วนการทิ้งรวมกับขยะทั่วไปอาจปล่อยสารพิษ",
        },
      },
      {
        kind: "input",
        prompt: {
          en: "A school server draws 400 watts, all day, every day, for a 365-day year. How many kilowatt-hours (kWh) is that?",
          th: "เซิร์ฟเวอร์ของโรงเรียนใช้ไฟ 400 วัตต์ ตลอดวันทุกวันเป็นเวลา 1 ปี (365 วัน) คิดเป็นกี่กิโลวัตต์-ชั่วโมง (kWh)?",
        },
        answer: "3504",
        accept: ["3,504", "3504 kWh"],
        placeholder: { en: "kWh", th: "kWh" },
        hint: { en: "kWh = watts × hours ÷ 1000.", th: "kWh = วัตต์ × ชั่วโมง ÷ 1000" },
        explain: {
          en: "400 × 24 × 365 ÷ 1000 = 3,504 kWh. Servers that run idle all year waste energy, so sharing, sleeping or right-sizing them matters.",
          th: "400 × 24 × 365 ÷ 1000 = 3,504 kWh เซิร์ฟเวอร์ที่เปิดทิ้งไว้ทั้งปีโดยไม่ได้ใช้เปลืองพลังงาน การใช้ร่วมกัน ตั้งให้พัก หรือเลือกขนาดให้พอดีจึงสำคัญ",
        },
        py: `watts, hours = 400, 24 * 365\nprint(watts * hours // 1000)`,
      },
    ],
    intro: {
      en: "Boss time! The city wants a new smart service. Make sure it is fair, green and open to everyone.",
      th: "ด่านบอส! เมืองอยากได้บริการอัจฉริยะใหม่ ช่วยดูให้มันเป็นธรรม รักษ์โลก และทุกคนเข้าถึงได้",
    },
    win: { en: "A fair, green, accessible service! You are a responsible technologist.", th: "บริการที่เป็นธรรม รักษ์โลก และทุกคนเข้าถึงได้! เราเป็นนักเทคโนโลยีที่มีความรับผิดชอบ" },
    lesson: {
      en: "Measure fairness across groups, keep humans in charge, design for everyone, and keep devices in use for longer.",
      th: "วัดความเป็นธรรมแยกตามกลุ่ม ให้มนุษย์กำกับดูแล ออกแบบเพื่อทุกคน และใช้อุปกรณ์ให้นานขึ้น",
    },
  },
];
