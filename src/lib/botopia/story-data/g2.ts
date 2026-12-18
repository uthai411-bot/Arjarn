// Story arcs for Grade 2 (ages 7-8): a mystery (The Lonely Echo) and a festival (Parade Day).
import type { Arc } from "../story.ts";

export const ARCS_G2: Arc[] = [
  {
    id: "g2-a",
    title: { th: "เสียงสะท้อนผู้เหงา", en: "The Lonely Echo" },
    pitch: { th: "ใครกันนะ ที่พูดตามนาโนอยู่ในทุ่งหญ้า?", en: "Who keeps copying Nano in the meadow?" },
    emoji: "🔔",
    color: "#52b788",
    grade: "G2",
    cast: [
      { id: "ekko", name: { th: "เอ็คโค่", en: "Ekko" }, emoji: "🫧", color: "#80ed99" },
      { id: "mali", name: { th: "ยายมะลิ", en: "Granny Mali" }, emoji: "👵", color: "#ffd166" },
      { id: "pip", name: { th: "ปิ๊บ", en: "Pip" }, emoji: "🔮", color: "#f72585" },
    ],
    cards: [
      { id: "g2a-1", name: { th: "ชิปเอ็คโค่", en: "Echo Chip" }, emoji: "🔁", blurb: { th: "ชิปเล็ก ๆ ที่ทำให้ทำซ้ำได้ไม่เบื่อ", en: "A tiny chip that repeats things without getting bored." } },
      { id: "g2a-2", name: { th: "เฟืองจังหวะ", en: "Rhythm Gears" }, emoji: "⚙️", blurb: { th: "เฟืองที่หมุนเป็นจังหวะเพลงเดิมซ้ำ ๆ", en: "Gears that turn in the same song pattern again and again." } },
      { id: "g2a-3", name: { th: "เข็มทิศทางลัด", en: "Route Compass" }, emoji: "🧭", blurb: { th: "ช่วยเลือกทางที่เดินน้อยก้าวที่สุด", en: "It helps you pick the way with the fewest steps." } },
      { id: "g2a-4", name: { th: "ลูกแก้วปิ๊บ", en: "Pip the Marble" }, emoji: "🔮", blurb: { th: "ลูกแก้วขี้อายที่รู้จักรหัสลับสามคำ", en: "A shy marble who knows a three-word secret code." } },
      { id: "g2a-fin", name: { th: "เอ็คโค่เพื่อนใหม่", en: "Ekko the Friend" }, emoji: "🫧", blurb: { th: "เสียงสะท้อนที่ไม่เหงาอีกต่อไป", en: "An echo who is not lonely anymore." } },
    ],
    islands: [
      {
        island: 29,
        intro: [
          { who: "nano", th: "เอ๊ะ! ฉันพูดว่า \"สวัสดี\" แล้วมีเสียงพูดตามด้วย!", en: "Hey! I said \"hello\" and something said it back!" },
          { who: "mali", th: "นั่นเสียงสะท้อนจ้ะ มันชอบทำซ้ำทุกอย่างเลย", en: "That is an echo, dear. It loves to repeat everything." },
          { who: "nano", th: "งั้นฉันก็ต้องลองบ้าง! เดินไปข้างหน้าซ้ำ ๆ ด้วยบล็อกวนซ้ำ", en: "Then I will try it too! Forward again and again with a repeat." },
          { who: "nano", th: "เธอช่วยฉันตั้งจุดนับให้ตรงกับทางด้วยนะ", en: "Help me set the dots to match the path." },
        ],
        outro: [
          { who: "nano", th: "ทำสำเร็จ! ซ้ำสิบก้าวโดยไม่ต้องวางบล็อกสิบอัน", en: "Done! Ten steps without ten blocks." },
          { who: "ekko", th: "ฮิ... ฮิ... (เสียงหัวเราะเบา ๆ ลอยมาจากป่าเล็ก ๆ)", en: "Hee... hee... (a tiny giggle floats over from the grove)" },
          { who: "nano", th: "เสียงมาจากป่าข้างหน้า ไปดูกัน!", en: "It came from the grove ahead. Let us go and see!" },
        ],
        card: "g2a-1",
      },
      {
        island: 30,
        intro: [
          { who: "ekko", th: "ตึก-ตัก ตึก-ตัก... ตึก-ตัก ตึก-ตัก...", en: "Tum-tap, tum-tap... tum-tap, tum-tap..." },
          { who: "nano", th: "ต้นไม้ที่นี่ส่งเสียงเป็นจังหวะ เหมือนเพลงเลย!", en: "The trees here make a beat, just like a song!" },
          { who: "mali", th: "เพลงมีลายซ้ำนะจ๊ะ ใส่หลายบล็อกไว้ในวนซ้ำเดียวได้", en: "Songs have a pattern, dear. Put many blocks in one repeat." },
          { who: "nano", th: "ลายนี้ไปทางไหนต่อนะ? ช่วยดูหน่อย", en: "Which way does this pattern go next? Help me look." },
        ],
        outro: [
          { who: "nano", th: "เฟืองหมุนครบจังหวะแล้ว เพลงเพราะจัง", en: "The gears turn in rhythm now. What a lovely song." },
          { who: "ekko", th: "ขอบคุณนะ... (เสียงเล็ก ๆ กระซิบมาจากทางลัดหิน)", en: "Thank you... (a small voice whispers from the stone steps)" },
          { who: "nano", th: "มีบันไดหินหลายทางเลย เสียงนั้นไปทางไหนนะ?", en: "There are many stone paths. Which one did the voice take?" },
        ],
        card: "g2a-2",
      },
      {
        island: 31,
        intro: [
          { who: "nano", th: "บันไดหินมีสองทางไปถึงที่เดียวกันเลย", en: "Two stone paths lead to the very same spot." },
          { who: "mali", th: "เจ้าเสียงน้อยวิ่งเร็วนะ เราต้องตามให้ทัน", en: "The little voice moves fast. We must keep up." },
          { who: "nano", th: "เทียบสองโปรแกรมกัน อันไหนใช้บล็อกน้อยกว่า เดินสั้นกว่า?", en: "Let us compare two programs. Which has fewer blocks and a shorter walk?" },
        ],
        outro: [
          { who: "nano", th: "เราเลือกทางลัดที่ดีที่สุดแล้ว เย้!", en: "We picked the best shortcut. Yay!" },
          { who: "pip", th: "กลิ้ง... กลิ้ง... (ลูกแก้วใสกลิ้งหายเข้าไปในเขาวงกต)", en: "Roll... roll... (a clear marble rolls into the maze)" },
          { who: "nano", th: "ลูกแก้วนั่นแอบมองเราอยู่! ตามเข้าไปเลย", en: "That marble was peeking at us! Follow it in!" },
        ],
        card: "g2a-3",
      },
      {
        island: 32,
        intro: [
          { who: "pip", th: "อุ๊ย! ฉันหลงทางในเขาวงกตของตัวเอง", en: "Oops! I am lost in my own maze." },
          { who: "nano", th: "ไม่เป็นไร! เราจะใช้ของที่เรียนมาทั้งหมดช่วยเธอ", en: "No worries! We will use everything we have learned." },
          { who: "nano", th: "ทายก่อนนะว่าโปรแกรมนี้จะไปหยุดที่ไหน", en: "First, guess where this program will stop." },
          { who: "pip", th: "ถ้าผิดก็ลองใหม่ได้เสมอ ไม่ต้องกลัวนะ", en: "If you are wrong, you can always try again. Do not worry." },
        ],
        outro: [
          { who: "pip", th: "ฉันมีรหัสลับสามคำ เหมือน \"หินก้อนเมฆ\" ฉันเก็บไว้เป็นความลับ", en: "My secret is three random words, like marble-cloud-taco. I keep it secret." },
          { who: "mali", th: "ดีมากจ้ะ รหัสดี ๆ บอกแค่ผู้ใหญ่ที่เราไว้ใจ", en: "Well done, dear. Tell a good code only to a grown-up you trust." },
          { who: "ekko", th: "ฮือ... ใครช่วยฉันบ้าง... (เสียงอยู่ในเงามืดของหมอก)", en: "Hoo... will somebody help me... (a voice from the misty shade)" },
        ],
        card: "g2a-4",
      },
    ],
    finale: [
      { who: "nano", th: "เธอคือเอ็คโค่ที่ตามเรามาตลอดเลยใช่ไหม?", en: "You are the echo who followed us all along, right?" },
      { who: "ekko", th: "ใช่... ฉันเหงา อยากมีเพื่อนคุยด้วย เลยพูดตามทุกคน", en: "Yes... I was lonely and wanted a friend, so I copied everyone." },
      { who: "mali", th: "ไม่ต้องเหงาแล้วจ้ะ มาร่วมวงเพลงของเรานะ", en: "No more lonely, dear. Come and join our song." },
      { who: "ekko", th: "เย้! ฉันจะซ้ำเพลงให้ไพเราะที่สุดในโลก", en: "Yay! I will repeat the loveliest song in the world." },
    ],
    finaleCard: "g2a-fin",
  },
  {
    id: "g2-b",
    title: { th: "วันขบวนพาเหรด", en: "Parade Day" },
    pitch: { th: "ช่วยเมืองเล็ก ๆ เตรียมงานเทศกาลให้ทันตอนเย็น", en: "Help a little town get ready for its festival." },
    emoji: "🎉",
    color: "#ff9f1c",
    grade: "G2",
    cast: [
      { id: "dot", name: { th: "ด็อท", en: "Dot" }, emoji: "🎨", color: "#ff9f1c" },
      { id: "tide", name: { th: "กัปตันไทด์", en: "Captain Tide" }, emoji: "🦦", color: "#48cae4" },
      { id: "poppy", name: { th: "คุณป๊อปปี้", en: "Mayor Poppy" }, emoji: "🎩", color: "#ffd60a" },
    ],
    cards: [
      { id: "g2b-1", name: { th: "ดวงตาพิกเซล", en: "Pixel Eyes" }, emoji: "👁️", blurb: { th: "มองรูปเป็นช่องสีเล็ก ๆ", en: "It sees a picture as tiny coloured squares." } },
      { id: "g2b-2", name: { th: "เสาวิทยุ", en: "Radio Antenna" }, emoji: "📡", blurb: { th: "ส่งข่าวเดียวไปถึงหลายเครื่อง", en: "One message goes out to many computers." } },
      { id: "g2b-3", name: { th: "ตัวหาธง", en: "Flag Finder" }, emoji: "🚩", blurb: { th: "พาเดินต่อไปจนเจอธง", en: "It keeps you going until you find the flag." } },
      { id: "g2b-4", name: { th: "กลองขบวนพาเหรด", en: "Parade Drum" }, emoji: "🥁", blurb: { th: "ตีแล้วทั้งเมืองเริ่มเต้นรำ", en: "One tap and the whole town starts to dance." } },
      { id: "g2b-fin", name: { th: "ดาวเกรด 2", en: "Grade 2 Star" }, emoji: "⭐", blurb: { th: "ดาวของคนช่วยจัดงานเทศกาล", en: "A star for the helper of the festival." } },
    ],
    islands: [
      {
        island: 33,
        intro: [
          { who: "poppy", th: "ว้าย! ป้ายใหญ่ของงานเทศกาลหายไปแล้ว!", en: "Oh dear! The big festival banner is missing!" },
          { who: "dot", th: "ฉันวาดใหม่ได้ ภาพก็คือช่องสีเล็ก ๆ หลายช่องเรียงกัน", en: "I can paint it again. A picture is just tiny coloured squares in rows." },
          { who: "nano", th: "มีรหัสสีทีละแถวด้วย! มาระบายตามรหัสกัน", en: "There is a colour code for each row! Let us paint by the code." },
        ],
        outro: [
          { who: "dot", th: "ป้ายสวยแล้ว! ทุกช่องสีถูกที่เลย", en: "The banner looks great! Every square is in place." },
          { who: "poppy", th: "ต้องบอกเรือทุกลำให้มาที่ท่าเรือ ไปหากัปตันไทด์กัน", en: "We must tell every boat to come to the docks. Let us find Captain Tide." },
          { who: "nano", th: "ท่าเรืออยู่ทางโน้น ได้ยินเสียงแตรเรือแล้ว!", en: "The docks are that way. I can hear the horns already!" },
        ],
        card: "g2b-1",
      },
      {
        island: 34,
        intro: [
          { who: "tide", th: "ปู๊น ปู๊น! เรือหลายลำต้องไปที่เดียวกัน แต่ฉันตะโกนไม่ไหวแล้ว", en: "Toot toot! Many boats must go to one place, but I cannot shout so far." },
          { who: "nano", th: "งั้นเราเขียนโปรแกรมเดียว ให้ทุกลำทำตามเลย!", en: "Then we write one program and every boat follows it!" },
          { who: "tide", th: "แต่ท่าเรือแต่ละวันไม่เหมือนกัน ต้องลองหลายแผนที่นะ", en: "But the docks change each day, so test it on a few maps." },
        ],
        outro: [
          { who: "tide", th: "เรือทุกลำมาถึงพร้อมกัน ไม่ใช่โชคช่วยด้วย!", en: "Every boat arrived together, and not just by luck!" },
          { who: "nano", th: "ข่าวก็ไปถึงหลายเครื่องพร้อมกันได้ ผ่านเสาวิทยุนี้", en: "One message can reach many computers at once through this antenna." },
          { who: "dot", th: "แต่ถ้ำทางไปจัตุรัส มืดมาก ต้องหาธงนำทางให้เจอ", en: "But the cave road to the plaza is dark. We need a flag to guide us." },
        ],
        card: "g2b-2",
      },
      {
        island: 35,
        intro: [
          { who: "nano", th: "ถ้ำนี้ทางยาวไม่เท่ากันเลย นับก้าวไม่ได้!", en: "The paths in this cave are all different lengths. I cannot count steps!" },
          { who: "dot", th: "ไม่ต้องนับก็ได้ เดินต่อไปเรื่อย ๆ จนเจอธง", en: "You do not have to count. Just keep going until you find the flag." },
          { who: "nano", th: "วนซ้ำแบบ \"จนกว่าจะถึงธง\" เหมาะที่สุดเลย", en: "A \"repeat until the flag\" loop is just right." },
        ],
        outro: [
          { who: "nano", th: "เจอธงแล้ว! ทางออกอยู่ตรงหน้า", en: "Found the flag! The way out is right ahead." },
          { who: "tide", th: "เหมือนเครื่องซักผ้านะ ทำไปจนผ้าสะอาดก็หยุดเอง", en: "Like a washing machine, it runs until the clothes are clean and then stops." },
          { who: "poppy", th: "ตึม ตึม ตึม! เสียงกลองดังมาจากจัตุรัสแล้ว", en: "Boom boom boom! I hear a drum from the plaza!" },
        ],
        card: "g2b-3",
      },
      {
        island: 36,
        intro: [
          { who: "poppy", th: "ยินดีต้อนรับสู่จัตุรัสขบวนพาเหรด! แต่กลองยังไม่ดังเลย", en: "Welcome to Parade Plaza! But the drum will not play yet." },
          { who: "nano", th: "เรามีวนซ้ำ ลาย ธง และรหัสพิกเซล ใช้รวมกันได้!", en: "We have loops, patterns, flags and pixel codes. Let us use them all!" },
          { who: "dot", th: "ระวังป้ายเด้งเสียงดังนะ ต้องถามผู้ใหญ่ก่อนกดเสมอ", en: "Watch out for noisy pop-ups. Ask a grown-up before you tap." },
        ],
        outro: [
          { who: "poppy", th: "กลองดังแล้ว! ทุกคนเต้นรำไปตามจังหวะ", en: "The drum is playing! Everyone is dancing to the beat." },
          { who: "nano", th: "เมืองสวยที่สุดเลย และเรามีเพื่อนเพิ่มอีกเยอะ", en: "The town looks wonderful, and we made so many friends." },
        ],
        card: "g2b-4",
      },
    ],
    finale: [
      { who: "poppy", th: "ป้ายสวย เรือมาครบ ทางสว่าง กลองดังแล้ว ขอบคุณมาก!", en: "Banner, boats, lights and drum are all ready. Thank you!" },
      { who: "tide", th: "ดวงดาวนี้ของเธอ คนช่วยเมืองของเรา", en: "This star is for you, helper of our town." },
      { who: "dot", th: "ขบวนพาเหรดเริ่มเลย! นาโน เธอเป็นผู้นำขบวนนะ", en: "Let the parade begin! Nano, you lead the way." },
      { who: "nano", th: "เย้! ทุกคนเดินตามฉันมา ตึม ตึม ตึม!", en: "Hooray! Everyone follow me. Boom boom boom!" },
    ],
    finaleCard: "g2b-fin",
  },
];
