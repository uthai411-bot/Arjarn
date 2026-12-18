// Story arcs for Grade 4 (ages 9-10): two arcs of five islands each.
import type { Arc } from "../story.ts";

export const ARCS_G4: Arc[] = [
  {
    id: "g4-a",
    title: { th: "ติ๊กกี้ หุ่นยนต์ขี้เซา", en: "Tikky the Sleepy Robot" },
    pitch: { th: "ช่วยกันเก็บชิ้นส่วนทั่วหมู่บ้าน เพื่อปลุกหุ่นยนต์ตัวน้อยที่หลับไปนาน", en: "Collect parts around the valley to wake a little robot who slept too long." },
    emoji: "😴",
    color: "#5fc24a",
    grade: "G4",
    cast: [
      { id: "tikky", name: { th: "ติ๊กกี้", en: "Tikky" }, emoji: "🤖", color: "#ffd166" },
      { id: "mali", name: { th: "ยายมะลิ", en: "Granny Mali" }, emoji: "👵", color: "#f4a6c0" },
      { id: "mo", name: { th: "โมตัวตุ่น", en: "Mo the Mole" }, emoji: "🐭", color: "#b0b7bd" },
      { id: "tong", name: { th: "ลุงต้อง", en: "Farmer Tong" }, emoji: "🧑‍🌾", color: "#a3d977" },
    ],
    cards: [
      { id: "g4a-1", name: { th: "ล้อเทอร์โบ", en: "Turbo Wheels" }, emoji: "🛞", blurb: { th: "ล้อวิ่งเร็วที่ทำให้ติ๊กกี้ขยับได้", en: "Speedy wheels that get Tikky moving." } },
      { id: "g4a-2", name: { th: "แขนสว่าน", en: "Drill Arm" }, emoji: "⛏️", blurb: { th: "แขนแข็งแรงที่ขุดหินได้ไม่เหนื่อย", en: "A strong arm that mines rocks without getting tired." } },
      { id: "g4a-3", name: { th: "เฟืองลายซ้อน", en: "Pattern Gears" }, emoji: "⚙️", blurb: { th: "เฟืองที่หมุนวนซ้อนกันเป็นชั้น ๆ", en: "Gears that spin inside other gears." } },
      { id: "g4a-4", name: { th: "แขนตะกร้าเดซี่", en: "Daisy Basket Arm" }, emoji: "🧺", blurb: { th: "แขนตะกร้าที่เก็บดอกไม้ได้อย่างเบามือ", en: "A basket arm that picks flowers gently." } },
      { id: "g4a-5", name: { th: "ตาเซนเซอร์", en: "Sensor Eyes" }, emoji: "👀", blurb: { th: "ดวงตาที่มองเห็นทางข้างหน้า", en: "Eyes that can see the path ahead." } },
      { id: "g4a-fin", name: { th: "ติ๊กกี้ตื่นแล้ว", en: "Tikky Awake" }, emoji: "🌞", blurb: { th: "เพื่อนใหม่ที่ตื่นมาพร้อมรอยยิ้มกว้าง", en: "A new friend who woke up with a big smile." } },
    ],
    islands: [
      {
        island: 1,
        intro: [
          { who: "mali", th: "ในโรงนาเก่ามีหุ่นยนต์ตัวเล็กนอนอยู่ ยายเรียกเขาว่าติ๊กกี้ แต่เขาไม่มีล้อเลย", en: "In the old barn sleeps a small robot. I call him Tikky, but he has no wheels at all." },
          { who: "nano", th: "ฉันเห็นล้อเทอร์โบข้ามสะพานไปอีกฝั่งของเนินหญ้า เราต้องสั่งทางให้ถูกนะ", en: "I see Turbo Wheels across the bridge on the far side of the meadow. We must give the right steps." },
          { who: "mali", th: "ระวังหันผิดทางล่ะ ถ้าพลาดก็ลองใหม่ได้เสมอ ไม่ต้องกลัวจ้ะ", en: "Watch your turns! If you slip, you can always try again. No worries, dear." },
        ],
        outro: [
          { who: "nano", th: "ได้ล้อแล้ว! หมุนติ๊ก ๆ สนุกจัง", en: "Got the wheels! They go tick-tick-tick. So fun!" },
          { who: "tikky", th: "ติ๊ก... ติ๊ก... ขอบคุณ แต่ฉันยังยกอะไรไม่ได้เลย", en: "Tick... tick... thank you. But I still can't lift anything." },
          { who: "mo", th: "ได้ยินเสียงตึง ๆ จากเหมืองไหม ที่นั่นมีแขนสว่านรอเธออยู่!", en: "Hear that thump-thump from the mine? A drill arm is waiting for you there!" },
        ],
        card: "g4a-1",
      },
      {
        island: 2,
        intro: [
          { who: "mo", th: "แขนสว่านอยู่ลึกในเหมือง แต่มีหินก้อนเรียงเป็นแถวขวางทางอยู่เต็มเลย", en: "The drill arm is deep in the mine, but rows of rocks block the way." },
          { who: "nano", th: "ขุดทีละก้อนก็เหนื่อยแย่ แต่หินเรียงซ้ำ ๆ กันนี่ ใช้ Repeat ได้แน่", en: "Mining one by one is tiring, but these rocks repeat. A Repeat block will do it." },
          { who: "mo", th: "เก่งมาก! แต่ดูให้ดีนะ นับรอบผิดไปหนึ่ง หินจะเหลือก้อนหนึ่งเลย", en: "Smart! But count well. One round off and a rock gets left behind." },
        ],
        outro: [
          { who: "nano", th: "แขนสว่านมาแล้ว! ติ๊กกี้ขุดหินได้แล้วนะ", en: "The drill arm is here! Tikky can mine rocks now." },
          { who: "tikky", th: "ว้าว ฉันขยับตัวได้เยอะขึ้น ฉันเริ่มฝันถึงเฟืองลายสวย ๆ แล้ว", en: "Wow, I can move so much more. I'm starting to dream of pretty patterned gears." },
          { who: "mo", th: "ลุงต้องเก็บเฟืองไว้ในไร่ มีทั้งแปลงซ้อนแปลง ไปดูกันนะ", en: "Farmer Tong keeps gears at his farm, with fields inside fields. Go and see!" },
        ],
        card: "g4a-2",
      },
      {
        island: 45,
        intro: [
          { who: "tong", th: "เฟืองลายซ้อนอยู่กลางไร่ แต่ต้องเดินเป็นสี่เหลี่ยมก่อน แล้วค่อยทำซ้ำทีละแถว", en: "The Pattern Gears are in the middle of the farm. Walk a square first, then repeat it row by row." },
          { who: "nano", th: "ลูปซ้อนลูปสินะ! เดินวนหนึ่งรอบ แล้วเอาไปวนอีกหลายรอบ", en: "A loop inside a loop! One loop walks around, then we do that again and again." },
          { who: "tong", th: "ลองคิดก่อนว่าเดินกี่ก้าวรวมทั้งหมด รอบนอกคูณรอบใน แล้วค่อยกดรันนะ", en: "Think first how many steps in all: outer times inner. Then press Run." },
        ],
        outro: [
          { who: "tong", th: "แถวต้นไม้เป็นระเบียบสวยเลย เฟืองลายซ้อนเป็นของเธอแล้ว", en: "The rows of trees look so neat. The Pattern Gears are yours." },
          { who: "tikky", th: "ครืน ๆ เฟืองหมุนแล้ว! แต่ตัวฉันล้าจัง อยากนอนพักสักหน่อย", en: "Whirr! The gears turn! But I'm so tired. I'd like a little rest." },
          { who: "nano", th: "งั้นเราพักกันที่ทุ่งดอกเดซี่ ได้กลิ่นดอกไม้หอม ๆ มาจากทางนั้นแล้ว", en: "Then let's rest at Daisy Dell. I can smell sweet flowers from over there." },
        ],
        card: "g4a-3",
      },
      {
        island: 46,
        intro: [
          { who: "mali", th: "ที่ทุ่งเดซี่นี่ ยายไม่รีบ เราทวนของที่เรียนมา ดูซิจำได้ไหม", en: "At Daisy Dell I'm in no rush. Let's go over what we've learned and see if you remember." },
          { who: "nano", th: "ตะกร้ากองอยู่ แต่คำสั่งสลับกันหมด ต้องเรียงใหม่ให้ถูกลำดับ", en: "The basket pieces are all shuffled up. We must put the blocks back in order." },
          { who: "mali", th: "ทำเสร็จแล้วอย่าลืมนั่งตัวตรง ยืดแขน แล้วพักสายตา สมองจะได้สดชื่น", en: "When you finish, sit tall, stretch your arms and rest your eyes. Your brain will feel fresh." },
        ],
        outro: [
          { who: "nano", th: "แขนตะกร้าเดซี่อยู่ในมือแล้ว และฉันก็สบายตัวขึ้นเยอะ", en: "The Daisy Basket Arm is in my hands, and I feel so much better." },
          { who: "mali", th: "การพักเป็นช่วง ๆ ก็เป็นส่วนหนึ่งของการเรียนจ้ะ", en: "Taking breaks is part of learning too, dear." },
          { who: "tikky", th: "ฉันยังมองอะไรไม่เห็นเลย ฉันได้ยินว่าในป่ามีดวงตาที่มองได้ไกล", en: "I still can't see a thing. I heard the forest has eyes that can see far." },
        ],
        card: "g4a-4",
      },
      {
        island: 3,
        intro: [
          { who: "nano", th: "ป่านี้มีทางแยกเยอะมาก ตาเซนเซอร์ซ่อนอยู่สุดทาง แต่ธงอยู่ไกลเกินมอง", en: "This forest has many forks. The Sensor Eyes hide at the end, but the flag is too far to see." },
          { who: "mo", th: "ใช้เซนเซอร์สิ ถ้าข้างหน้ามีทางก็เดินตรง ไม่งั้นก็หันไปอีกทาง", en: "Use the sensors! If the path is ahead, go straight. Else turn the other way." },
          { who: "nano", th: "ไปกันเลย ต้องเลือกเซนเซอร์ให้ถูกตัวด้วย ถ้าผิดเราจะเดินหลง", en: "Let's go. I must pick the right sensor, or we'll walk in circles." },
        ],
        outro: [
          { who: "nano", th: "เจอแล้ว ตาเซนเซอร์! ใส่ให้ติ๊กกี้เลยนะ", en: "Found them, the Sensor Eyes! Let's put them on Tikky." },
          { who: "tikky", th: "ฉันมองเห็นแล้ว มีแสงอุ่น ๆ ตรงนั้นด้วย", en: "I can see! And there's a warm light over there." },
        ],
        card: "g4a-5",
      },
    ],
    finale: [
      { who: "tikky", th: "ฉันมีล้อ แขน เฟือง ตะกร้า และตา ฉันตื่นเต็มตัวแล้ว สวัสดีทุกคน!", en: "I have wheels, arms, gears, a basket and eyes. I'm fully awake. Hello, everyone!" },
      { who: "mali", th: "ขอบใจนะนาโนกับเธอ ที่ช่วยกันหาชิ้นส่วนให้เพื่อนตัวน้อยของเรา", en: "Thank you, Nano and you, for finding parts for our little friend." },
      { who: "tong", th: "คืนนี้ลุงจะทำขนมหวานฉลองใหญ่ให้ทุกคนเลย", en: "Tonight I'll make sweet treats for a big party for everyone." },
      { who: "nano", th: "เพื่อนใหม่ตัวแรกที่เราช่วยกันประกอบ ฉันภูมิใจมากเลย", en: "Our very first friend that we built together. I'm so proud." },
    ],
    finaleCard: "g4a-fin",
  },
  {
    id: "g4-b",
    title: { th: "งานคาร์นิวัลที่อ่าวคาร์นิวัล", en: "The Carnival at Carnival Cove" },
    pitch: { th: "เรือคาร์นิวัลหลงทาง ต้องใช้เข็มทิศ โคมไฟ และความกล้าช่วยพากลับมา", en: "A carnival ship is lost. A compass, lamps and brave thinking will bring it home." },
    emoji: "🎡",
    color: "#f72585",
    grade: "G4",
    cast: [
      { id: "ploy", name: { th: "กัปตันพลอย", en: "Captain Ploy" }, emoji: "🧑‍✈️", color: "#4361ee" },
      { id: "kook", name: { th: "กุ๊กนกนางนวล", en: "Kook the Seagull" }, emoji: "🕊️", color: "#90e0ef" },
      { id: "lek", name: { th: "ลุงโคม", en: "Uncle Khom" }, emoji: "🏮", color: "#ffb703" },
      { id: "bibi", name: { th: "บิบิผีเสื้อกลางคืน", en: "Bibi the Moth" }, emoji: "🦋", color: "#e76f51" },
    ],
    cards: [
      { id: "g4b-1", name: { th: "เข็มทิศเลือกทาง", en: "Choice Compass" }, emoji: "🧭", blurb: { th: "เข็มทิศที่ช่วยเลือกเครื่องมือให้ถูกงาน", en: "A compass that helps pick the right tool for the job." } },
      { id: "g4b-2", name: { th: "ตะเกียงกะพริบ", en: "Blink Lamp" }, emoji: "💡", blurb: { th: "ตะเกียงที่ส่งรหัสเปิดปิดข้ามน้ำทะเล", en: "A lamp that sends on/off codes across the water." } },
      { id: "g4b-3", name: { th: "โคมไฟราตรี", en: "Night Lantern" }, emoji: "🏮", blurb: { th: "โคมที่ส่องทางให้เมืองยามค่ำคืน", en: "A lantern that lights the city at night." } },
      { id: "g4b-4", name: { th: "แว่นขยายหาบั๊ก", en: "Bug Magnifier" }, emoji: "🔍", blurb: { th: "แว่นขยายที่ช่วยหาจุดผิดเล็ก ๆ", en: "A magnifier that spots tiny mistakes." } },
      { id: "g4b-5", name: { th: "เป้ไอพ่นปาร์ตี้", en: "Party Jetpack" }, emoji: "🎉", blurb: { th: "เป้พ่นไฟประดับที่พาเครื่องเล่นลอยขึ้นฟ้า", en: "A sparkly jetpack that lifts a ride into the sky." } },
      { id: "g4b-fin", name: { th: "ตั๋วงานคาร์นิวัล", en: "Carnival Ticket" }, emoji: "🎟️", blurb: { th: "ตั๋วฉลองงานใหญ่ ที่ทุกคนมาร่วมสนุกด้วยกัน", en: "A ticket to the big party that everyone shares." } },
    ],
    islands: [
      {
        island: 47,
        intro: [
          { who: "ploy", th: "เรือคาร์นิวัลของฉันหลงอยู่ในสายหมอกแถวน้ำตก ทางแยกเยอะจนงงไปหมด", en: "My carnival ship is lost in the mist near the falls. So many forks, I'm all mixed up." },
          { who: "nano", th: "เข็มทิศเลือกทางอยู่หลังน้ำตก ต้องเลือกเครื่องมือให้ถูก: Repeat, Until, While หรือ If", en: "The Choice Compass is behind the falls. We must pick the right tool: Repeat, Until, While or If." },
          { who: "ploy", th: "อย่าลืมลองแผนบนแผนที่แปลก ๆ ด้วยนะ เช่นไม่มีหินเลยสักก้อน", en: "Test your plan on odd maps too, like one with no rocks at all." },
        ],
        outro: [
          { who: "nano", th: "ได้เข็มทิศแล้ว! มันชี้ทางไปอ่าวตรงนั้น", en: "Got the compass! It points toward the bay over there." },
          { who: "ploy", th: "ขอบคุณจ้า! แต่ที่อ่าวมีเสียงกะพริบ ๆ ส่งสัญญาณแปลก ๆ มาอยู่", en: "Thank you! But I hear blinking from the bay, sending odd signals." },
          { who: "kook", th: "กุ๊ก กุ๊ก! ตะเกียงที่อ่าวส่งรหัสมา ใครอ่านออกบ้าง", en: "Kook kook! The lamp at the bay is sending a code. Who can read it?" },
        ],
        card: "g4b-1",
      },
      {
        island: 48,
        intro: [
          { who: "kook", th: "ตะเกียงบนทุ่นกะพริบทั้งคืน ไฟติดแปลว่า 1 ไฟดับแปลว่า 0", en: "The lamp on the buoy blinks all night. Lit means 1, dark means 0." },
          { who: "nano", th: "การ์ดห้าใบ ใบแรกมีค่า 1 ใบต่อไปเป็นสองเท่าไปเรื่อย ๆ ใช้นับได้ถึง 31", en: "Five cards: the first is 1 and each next one doubles. They count up to 31." },
          { who: "kook", th: "รหัสลับเป็นแค่ปริศนาสนุก ๆ ไม่ได้ทำให้ปลอดภัย ใช้รหัสผ่านดี ๆ ด้วยนะ", en: "A secret code is just a fun puzzle. It doesn't keep you safe, so use good passwords too." },
        ],
        outro: [
          { who: "nano", th: "ถอดรหัสเสร็จแล้ว ตะเกียงกะพริบเป็นของเราแล้ว", en: "Code cracked. The Blink Lamp is ours now." },
          { who: "kook", th: "ข้อความบอกว่า เมืองโคมไฟ ลุงโคมรออยู่", en: "The message says Lantern Lane. Uncle Khom is waiting." },
          { who: "ploy", th: "ไปกันเลย แต่ตอนนี้ฟ้ามืดแล้ว ต้องมีโคมส่องทางนะ", en: "Let's go. It's getting dark, so we'll need a lantern for the road." },
        ],
        card: "g4b-2",
      },
      {
        island: 49,
        intro: [
          { who: "lek", th: "เมืองโคมไฟของลุงมืดสนิทเลย โคมไฟราตรีจะส่องทางให้ทั้งเมือง", en: "My lantern city is dark. The Night Lantern will light the whole town." },
          { who: "nano", th: "โปรแกรมต้องใช้ได้ทุกมุมถนน ตรวจเซนเซอร์ก่อน แล้วค่อยเลือกเลี้ยวซ้ายหรือขวา", en: "Our program must work at every corner. Check the sensor, then pick left or right." },
          { who: "lek", th: "บนกระดานโคมมีข้อความใจร้ายติดอยู่ใบหนึ่ง เราไม่ต้องตอบ บล็อกแล้วบอกผู้ใหญ่ที่ไว้ใจนะ", en: "A mean note is stuck on the lantern board. Don't answer it. Block it and tell a trusted grown-up." },
        ],
        outro: [
          { who: "nano", th: "โคมสว่างทั้งเมืองแล้ว และข้อความใจร้ายก็หายไปด้วย", en: "The whole town glows, and the mean note is gone." },
          { who: "lek", th: "เก่งมาก! ดูท่าว่ามีตัวเล็ก ๆ นอนอยู่ในเครื่องโคมเก่าด้วยนะ", en: "Well done! It looks like a little someone is sleeping inside the old lantern machine." },
          { who: "bibi", th: "ฟึบ ๆ... ขอโทษทีที่ทำเครื่องรวน ฉันแค่หนาวและอยากนอนใกล้ไฟ", en: "Flutter... sorry I jammed the machine. I was cold and wanted to nap near the light." },
        ],
        card: "g4b-3",
      },
      {
        island: 50,
        intro: [
          { who: "bibi", th: "ฉันบิบิ ผีเสื้อกลางคืน ฉันเข้าไปนอนในเครื่อง มันเลยรวนไปหมด", en: "I'm Bibi the moth. I crept into the machine to nap, and it all went wonky." },
          { who: "nano", th: "เคยมีผีเสื้อติดอยู่ในเครื่องจริง ๆ คนเลยเรียกจุดผิดว่า bug", en: "A moth once got stuck in a real machine, so people call mistakes bugs." },
          { who: "bibi", th: "แว่นขยายหาบั๊กอยู่ในเหมืองนี้ ทายก่อนว่าโปรแกรมจะหยุดที่ไหน แก้ทีละจุด แล้วรันใหม่", en: "The Bug Magnifier is in this mine. Predict where it stops, fix one thing, then run again." },
        ],
        outro: [
          { who: "nano", th: "ได้แว่นขยายแล้ว และเครื่องโคมกลับมาทำงานปกติ", en: "Got the magnifier, and the lantern machine works again." },
          { who: "bibi", th: "ขอบใจนะ ฉันขอไปช่วยดูแลงานคาร์นิวัลด้วยได้ไหม", en: "Thank you! May I help out at the carnival, too?" },
          { who: "ploy", th: "ได้เลย ที่อ่าวคาร์นิวัลต้องมีเครื่องเล่นใหม่ ยังขาดแต่เป้ไอพ่นปาร์ตี้", en: "Of course. Carnival Cove needs a new ride, and it only lacks the Party Jetpack." },
        ],
        card: "g4b-4",
      },
      {
        island: 51,
        intro: [
          { who: "ploy", th: "วันนี้งานคาร์นิวัลแล้ว! เรามาวางแผนเครื่องเล่นกัน ดูรายการข้อกำหนดก่อน", en: "Carnival day is here! Let's plan a ride. Check the list of requirements first." },
          { who: "nano", th: "ผลัดกันเป็นคนขับ คนจดทาง แล้วช่วยปรับโปรแกรมของเพื่อน", en: "We swap roles as driver and navigator, then improve a friend's program." },
          { who: "kook", th: "ถ้าเราเอาไอเดียของใครมาต่อยอด ก็ต้องบอกชื่อคนทำเดิมด้วยนะ", en: "If we remix someone's idea, we must credit the one who made it." },
        ],
        outro: [
          { who: "nano", th: "เครื่องเล่นลอยขึ้นแล้ว มีชื่อเพื่อน ๆ ติดอยู่ที่ป้ายเต็มไปหมด", en: "The ride lifts off, with all our friends' names on the sign." },
          { who: "ploy", th: "งานคาร์นิวัลเริ่มแล้ว ขอบคุณทุกคนที่ช่วยกัน", en: "The carnival begins. Thank you, everyone, for helping." },
        ],
        card: "g4b-5",
      },
    ],
    finale: [
      { who: "ploy", th: "ทุกคนเข้ามาเลย! ไฟประดับ เสียงเพลง และเครื่องเล่นรอทุกคนอยู่", en: "Come on in, everyone! Lights, music and rides are all waiting." },
      { who: "lek", th: "โคมของลุงสว่างไปทั่วอ่าว สวยกว่าทุกปีเลย", en: "My lanterns glow across the bay, prettier than ever." },
      { who: "bibi", th: "ฉันไม่หนาวอีกแล้ว เพราะมีเพื่อนเต็มไปหมด", en: "I'm not cold anymore, because I'm surrounded by friends." },
      { who: "nano", th: "เด็ก ๆ ก็ช่วยกันฝึกอีกนิด พักบ้าง แล้วมาเล่นกันใหม่นะ", en: "Keep practising a bit, rest sometimes, and come play again." },
    ],
    finaleCard: "g4b-fin",
  },
];
