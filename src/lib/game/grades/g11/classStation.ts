// Grade 11 · Island 1 · Class Station: classes, __init__, attributes, methods that change
// state, __str__, encapsulation (a savings account that refuses overdrafts), and a class
// that holds a list of other objects (boss). Tests build objects and check their state.
import type { CodeLevelData } from "../../codeLevels";

const CLASS_REQ = { key: "ClassDef", label: { en: "a class", th: "คลาส" } };

const STATION_REF = `class Station:
    def __init__(self, name, line):
        self.name = name
        self.line = line

    def label(self):
        return f"{self.name} ({self.line} Line)"
`;

const CARD_REF = `class Card:
    def __init__(self, owner):
        self.owner = owner
        self.balance = 0
        self.trips = 0

    def top_up(self, amount):
        self.balance += amount

    def ride(self, fare):
        self.balance -= fare
        self.trips += 1
`;

const TRAIN_REF = `class Train:
    def __init__(self, number, carriages, seats):
        self.number = number
        self.carriages = carriages
        self.seats = seats

    def add_carriage(self):
        self.carriages += 1

    def capacity(self):
        return self.carriages * self.seats

    def __str__(self):
        return f"Train {self.number}: {self.carriages} carriages, {self.capacity()} seats"
`;

const SAVINGS_REF = `class SavingsAccount:
    def __init__(self, owner):
        self.owner = owner
        self.__balance = 0

    def deposit(self, amount):
        if amount <= 0:
            return False
        self.__balance += amount
        return True

    def withdraw(self, amount):
        if amount <= 0 or amount > self.__balance:
            return False
        self.__balance -= amount
        return True

    def get_balance(self):
        return self.__balance
`;

const BOARD_REF = `class Passenger:
    def __init__(self, name, destination):
        self.name = name
        self.destination = destination

class Train:
    def __init__(self, seats):
        self.seats = seats
        self.passengers = []

    def board(self, passenger):
        if len(self.passengers) >= self.seats:
            return False
        self.passengers.append(passenger)
        return True

    def arrive(self, station):
        staying = []
        for p in self.passengers:
            if p.destination != station:
                staying.append(p)
        left = len(self.passengers) - len(staying)
        self.passengers = staying
        return left

    def names(self):
        return [p.name for p in self.passengers]

    def __str__(self):
        return f"Train: {len(self.passengers)}/{self.seats} seats taken"
`;

export const CLASS_STATION: CodeLevelData[] = [
  {
    id: "g11-classes-01-station",
    title: { en: "Station Sign", th: "ป้ายสถานี" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "A class is a blueprint for objects", th: "คลาสคือพิมพ์เขียวของออบเจกต์" },
      points: [
        { en: "class Station: describes what every station has and can do.", th: "class Station: บอกว่าสถานีทุกแห่งมีอะไรและทำอะไรได้" },
        {
          en: "__init__ runs when you make an object. It stores data in attributes like self.name.",
          th: "__init__ ทำงานตอนสร้างออบเจกต์ และเก็บข้อมูลไว้ในแอตทริบิวต์ เช่น self.name",
        },
        { en: "self means \"this object\". Every method gets self as its first parameter.", th: "self แปลว่า \"ออบเจกต์ตัวนี้\" ทุกเมธอดรับ self เป็นพารามิเตอร์ตัวแรก" },
        { en: "Station(\"Siam\", \"Silom\") makes a new object. Each object keeps its own attributes.", th: "Station(\"Siam\", \"Silom\") สร้างออบเจกต์ใหม่ แต่ละออบเจกต์มีแอตทริบิวต์ของตัวเอง" },
      ],
      example:
        'class Stall:\n    def __init__(self, owner, food):\n        self.owner = owner\n        self.food = food\n\n    def sign(self):\n        return f"{self.owner} sells {self.food}"\n\ns = Stall("Aunt Nid", "khanom krok")\nprint(s.sign())',
    },
    task: {
      en: "Write a class Station.\n__init__(self, name, line) stores self.name and self.line.\nlabel() returns text like \"Siam (Sukhumvit Line)\".",
      th: "เขียนคลาส Station\n__init__(self, name, line) เก็บ self.name และ self.line\nlabel() คืนค่าข้อความแบบ \"Siam (Sukhumvit Line)\"",
    },
    starter: 'class Station:\n    def __init__(self, name, line):\n        self.name = name\n        # store the line too\n\n    def label(self):\n        return ""\n',
    tests: [
      {
        kind: "assert",
        label: { en: "Station(\"Siam\", \"Sukhumvit\") stores name and line", th: "Station(\"Siam\", \"Sukhumvit\") เก็บ name และ line" },
        code: 's = Station("Siam", "Sukhumvit")\nassert s.name == "Siam", f"name is {getattr(s, \'name\', None)!r}"\nassert getattr(s, "line", None) == "Sukhumvit", "self.line is not stored"',
      },
      {
        kind: "assert",
        label: { en: "label() gives \"Siam (Sukhumvit Line)\"", th: "label() ได้ \"Siam (Sukhumvit Line)\"" },
        code: 'got = Station("Siam", "Sukhumvit").label()\nassert got == "Siam (Sukhumvit Line)", f"label() returned {got!r}"',
      },
      {
        kind: "assert",
        label: { en: "Two stations keep their own data", th: "สองสถานีเก็บข้อมูลของตัวเอง" },
        code: 'a = Station("Mo Chit", "Sukhumvit")\nb = Station("Saphan Taksin", "Silom")\nassert a.label() == "Mo Chit (Sukhumvit Line)", f"a.label() is {a.label()!r}"\nassert b.label() == "Saphan Taksin (Silom Line)", f"b.label() is {b.label()!r}"',
        hidden: true,
      },
    ],
    mustUse: [CLASS_REQ],
    optimalLines: 6,
    reference: STATION_REF,
    wrongs: [
      // forgets self. — the values vanish when __init__ ends
      'class Station:\n    def __init__(self, name, line):\n        name = name\n        line = line\n\n    def label(self):\n        return f"{self.name} ({self.line} Line)"\n',
      // hard-codes the first station
      'class Station:\n    def __init__(self, name, line):\n        self.name = name\n        self.line = line\n\n    def label(self):\n        return "Siam (Sukhumvit Line)"\n',
      // uses the parameter names inside label, where they do not exist
      'class Station:\n    def __init__(self, name, line):\n        self.name = name\n        self.line = line\n\n    def label(self):\n        return f"{name} ({line} Line)"\n',
    ],
    intro: {
      en: "Welcome to Class Station! Every station sign has the same shape. Let's build a blueprint for them.",
      th: "ยินดีต้อนรับสู่สถานีคลาส! ป้ายสถานีทุกป้ายมีรูปแบบเดียวกัน มาสร้างพิมพ์เขียวกัน",
    },
    win: { en: "One class, as many station signs as you like!", th: "คลาสเดียว สร้างป้ายสถานีได้ไม่จำกัด!" },
    lesson: {
      en: "A class bundles data (attributes) and actions (methods). __init__ fills in the attributes for each new object.",
      th: "คลาสรวมข้อมูล (แอตทริบิวต์) และการกระทำ (เมธอด) ไว้ด้วยกัน __init__ เติมแอตทริบิวต์ให้ออบเจกต์ใหม่แต่ละตัว",
    },
    hints: [
      { en: "Inside __init__, save each parameter onto self: self.line = line.", th: "ใน __init__ ให้เก็บพารามิเตอร์แต่ละตัวไว้ใน self: self.line = line" },
      { en: "In label(), read the data back with self.name and self.line inside an f-string.", th: "ใน label() อ่านข้อมูลกลับด้วย self.name และ self.line ใน f-string" },
      { en: STATION_REF.trimEnd(), th: STATION_REF.trimEnd() },
    ],
  },
  {
    id: "g11-classes-02-card",
    title: { en: "Rabbit Card", th: "บัตรแรบบิท" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Methods change an object's state", th: "เมธอดเปลี่ยนสถานะของออบเจกต์" },
      points: [
        { en: "An object's state is the values of its attributes right now.", th: "สถานะของออบเจกต์คือค่าของแอตทริบิวต์ ณ ตอนนี้" },
        { en: "A method can update them: self.points += 5 adds to what is already there.", th: "เมธอดแก้ค่าได้: self.points += 5 บวกเพิ่มจากค่าเดิม" },
        { en: "Start values can be fixed in __init__, like self.points = 0.", th: "ค่าเริ่มต้นกำหนดใน __init__ ได้ เช่น self.points = 0" },
        { en: "Each object changes on its own. Topping up one card never changes another.", th: "แต่ละออบเจกต์เปลี่ยนแยกกัน เติมเงินบัตรใบหนึ่งไม่กระทบใบอื่น" },
      ],
      example:
        'class Stamps:\n    def __init__(self):\n        self.count = 0\n\n    def stamp(self):\n        self.count += 1\n\nc = Stamps()\nc.stamp()\nc.stamp()\nprint(c.count)   # 2',
    },
    task: {
      en: "Write a class Card for train fares.\n__init__(self, owner): store owner; balance and trips both start at 0.\ntop_up(amount) adds to the balance.\nride(fare) takes the fare off the balance and adds 1 to trips.",
      th: "เขียนคลาส Card สำหรับค่าโดยสาร\n__init__(self, owner): เก็บ owner โดย balance และ trips เริ่มที่ 0\ntop_up(amount) เพิ่มเงินในบัตร\nride(fare) หักค่าโดยสารออกจาก balance และเพิ่ม trips ขึ้น 1",
    },
    starter: 'class Card:\n    def __init__(self, owner):\n        self.owner = owner\n        self.balance = 0\n\n    def top_up(self, amount):\n        pass\n',
    tests: [
      {
        kind: "assert",
        label: { en: "A new card starts at 0 baht and 0 trips", th: "บัตรใหม่เริ่มที่ 0 บาท 0 เที่ยว" },
        code: 'c = Card("Mali")\nassert c.owner == "Mali"\nassert c.balance == 0, f"balance is {c.balance}"\nassert getattr(c, "trips", None) == 0, "trips should start at 0"',
      },
      {
        kind: "assert",
        label: { en: "Top up 100, ride for 30: 70 baht left, 1 trip", th: "เติม 100 นั่ง 30: เหลือ 70 บาท 1 เที่ยว" },
        code: 'c = Card("Mali")\nc.top_up(100)\nc.ride(30)\nassert c.balance == 70, f"balance is {c.balance}, expected 70"\nassert c.trips == 1, f"trips is {c.trips}, expected 1"',
      },
      {
        kind: "assert",
        label: { en: "Several top-ups and rides add up", th: "เติมเงินและนั่งหลายครั้งรวมกันถูกต้อง" },
        code: 'c = Card("Ton")\nc.top_up(50)\nc.top_up(100)\nc.ride(16)\nc.ride(44)\nc.ride(25)\nassert c.balance == 65, f"balance is {c.balance}, expected 65"\nassert c.trips == 3, f"trips is {c.trips}, expected 3"',
        hidden: true,
      },
      {
        kind: "assert",
        label: { en: "Two cards are separate", th: "บัตรสองใบแยกกัน" },
        code: 'a = Card("Ploy")\nb = Card("Nok")\na.top_up(200)\na.ride(40)\nassert b.balance == 0 and b.trips == 0, "changing card a changed card b"\nassert a.balance == 160 and a.trips == 1, f"card a: {a.balance} baht, {a.trips} trips"',
        hidden: true,
      },
    ],
    mustUse: [CLASS_REQ],
    optimalLines: 10,
    reference: CARD_REF,
    wrongs: [
      // top_up replaces the balance instead of adding to it
      'class Card:\n    def __init__(self, owner):\n        self.owner = owner\n        self.balance = 0\n        self.trips = 0\n\n    def top_up(self, amount):\n        self.balance = amount\n\n    def ride(self, fare):\n        self.balance -= fare\n        self.trips += 1\n',
      // forgets to count the trip
      'class Card:\n    def __init__(self, owner):\n        self.owner = owner\n        self.balance = 0\n        self.trips = 0\n\n    def top_up(self, amount):\n        self.balance += amount\n\n    def ride(self, fare):\n        self.balance -= fare\n',
      // changes a local variable, not the attribute
      'class Card:\n    def __init__(self, owner):\n        self.owner = owner\n        self.balance = 0\n        self.trips = 0\n\n    def top_up(self, amount):\n        balance = self.balance + amount\n\n    def ride(self, fare):\n        self.balance -= fare\n        self.trips += 1\n',
    ],
    intro: {
      en: "Tap in, tap out! Each fare card remembers its own balance and trips. Let's code the card.",
      th: "แตะเข้า แตะออก! บัตรโดยสารแต่ละใบจำยอดเงินและจำนวนเที่ยวของตัวเอง มาเขียนโค้ดบัตรกัน",
    },
    win: { en: "Every card keeps its own balance. Ride on!", th: "บัตรทุกใบเก็บยอดเงินของตัวเองแล้ว ขึ้นรถได้เลย!" },
    lesson: {
      en: "Methods use self to read and update the object's own attributes, so each object keeps its own state.",
      th: "เมธอดใช้ self อ่านและแก้แอตทริบิวต์ของออบเจกต์ตัวเอง แต่ละออบเจกต์จึงเก็บสถานะของตัวเองได้",
    },
    hints: [
      { en: "Add self.trips = 0 in __init__, and write the ride method.", th: "เพิ่ม self.trips = 0 ใน __init__ และเขียนเมธอด ride" },
      { en: "Use += and -= on self.balance, so you change what is already there.", th: "ใช้ += และ -= กับ self.balance เพื่อแก้จากค่าเดิม" },
      { en: CARD_REF.trimEnd(), th: CARD_REF.trimEnd() },
    ],
  },
  {
    id: "g11-classes-03-train",
    title: { en: "Printable Train", th: "รถไฟที่พิมพ์ได้" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "__str__ decides how an object prints", th: "__str__ กำหนดว่าออบเจกต์จะพิมพ์ออกมาอย่างไร" },
      points: [
        {
          en: "Without __str__, print(obj) shows something like <__main__.Train object at 0x...>.",
          th: "ถ้าไม่มี __str__ คำสั่ง print(obj) จะแสดงประมาณ <__main__.Train object at 0x...>",
        },
        { en: "__str__ must return a string. Do not print inside it.", th: "__str__ ต้องคืนค่าเป็นสตริง อย่า print ข้างใน" },
        { en: "A method can call another method: self.capacity().", th: "เมธอดเรียกเมธอดอื่นได้: self.capacity()" },
        {
          en: "Work values out when asked, not once in __init__, so they stay right after changes.",
          th: "คำนวณค่าตอนที่ถูกถาม ไม่ใช่ครั้งเดียวใน __init__ ค่าจะได้ถูกต้องแม้มีการเปลี่ยนแปลง",
        },
      ],
      example:
        'class Box:\n    def __init__(self, w, h):\n        self.w = w\n        self.h = h\n\n    def area(self):\n        return self.w * self.h\n\n    def __str__(self):\n        return f"Box {self.w}x{self.h}, area {self.area()}"\n\nprint(Box(3, 4))',
    },
    task: {
      en: "Write a class Train.\n__init__(self, number, carriages, seats): seats is seats per carriage.\nadd_carriage() adds one carriage.\ncapacity() returns carriages × seats.\n__str__ returns text like \"Train 7: 4 carriages, 160 seats\".",
      th: "เขียนคลาส Train\n__init__(self, number, carriages, seats): seats คือที่นั่งต่อตู้\nadd_carriage() เพิ่มตู้ 1 ตู้\ncapacity() คืนค่า carriages × seats\n__str__ คืนข้อความแบบ \"Train 7: 4 carriages, 160 seats\"",
    },
    starter:
      'class Train:\n    def __init__(self, number, carriages, seats):\n        self.number = number\n        self.carriages = carriages\n        self.seats = seats\n\n    def capacity(self):\n        return self.carriages * self.seats\n',
    tests: [
      {
        kind: "assert",
        label: { en: "Train(7, 4, 40) has capacity 160", th: "Train(7, 4, 40) จุได้ 160 ที่" },
        code: 't = Train(7, 4, 40)\nassert t.capacity() == 160, f"capacity() is {t.capacity()}"',
      },
      {
        kind: "assert",
        label: { en: "str(Train(7, 4, 40)) is \"Train 7: 4 carriages, 160 seats\"", th: "str(Train(7, 4, 40)) คือ \"Train 7: 4 carriages, 160 seats\"" },
        code: 'got = str(Train(7, 4, 40))\nassert got == "Train 7: 4 carriages, 160 seats", f"str() gave {got!r}"',
      },
      {
        kind: "assert",
        label: { en: "After add_carriage(), the text and capacity update", th: "หลัง add_carriage() ข้อความและความจุอัปเดต" },
        code: 't = Train(12, 3, 50)\nt.add_carriage()\nt.add_carriage()\nassert t.capacity() == 250, f"capacity() is {t.capacity()}, expected 250"\nassert str(t) == "Train 12: 5 carriages, 250 seats", f"str() gave {str(t)!r}"',
        hidden: true,
      },
      {
        kind: "assert",
        label: { en: "print(train) shows the text", th: "print(train) แสดงข้อความ" },
        code: 'import io, contextlib\nbuf = io.StringIO()\nwith contextlib.redirect_stdout(buf):\n    print(Train(3, 6, 42))\nassert buf.getvalue() == "Train 3: 6 carriages, 252 seats\\n", f"print showed {buf.getvalue()!r}"',
        hidden: true,
      },
    ],
    mustUse: [CLASS_REQ],
    optimalLines: 11,
    reference: TRAIN_REF,
    wrongs: [
      // prints inside __str__ instead of returning
      'class Train:\n    def __init__(self, number, carriages, seats):\n        self.number = number\n        self.carriages = carriages\n        self.seats = seats\n\n    def add_carriage(self):\n        self.carriages += 1\n\n    def capacity(self):\n        return self.carriages * self.seats\n\n    def __str__(self):\n        print(f"Train {self.number}: {self.carriages} carriages, {self.capacity()} seats")\n',
      // works the capacity out once in __init__, so it goes stale
      'class Train:\n    def __init__(self, number, carriages, seats):\n        self.number = number\n        self.carriages = carriages\n        self.seats = seats\n        self.total = carriages * seats\n\n    def add_carriage(self):\n        self.carriages += 1\n\n    def capacity(self):\n        return self.total\n\n    def __str__(self):\n        return f"Train {self.number}: {self.carriages} carriages, {self.total} seats"\n',
      // names the method str instead of __str__
      'class Train:\n    def __init__(self, number, carriages, seats):\n        self.number = number\n        self.carriages = carriages\n        self.seats = seats\n\n    def add_carriage(self):\n        self.carriages += 1\n\n    def capacity(self):\n        return self.carriages * self.seats\n\n    def str(self):\n        return f"Train {self.number}: {self.carriages} carriages, {self.capacity()} seats"\n',
    ],
    intro: {
      en: "The station screen prints every train. Teach the Train class how to describe itself!",
      th: "จอในสถานีแสดงข้อมูลรถไฟทุกขบวน มาสอนคลาส Train ให้อธิบายตัวเองกัน!",
    },
    win: { en: "Trains print themselves, even after new carriages join!", th: "รถไฟพิมพ์ข้อมูลตัวเองได้ แม้จะต่อตู้เพิ่มแล้ว!" },
    lesson: {
      en: "__str__ returns the text for print() and str(). Compute values from attributes when asked, so they never go stale.",
      th: "__str__ คืนข้อความให้ print() และ str() คำนวณค่าจากแอตทริบิวต์ตอนที่ถูกถาม ค่าจะไม่ล้าสมัย",
    },
    hints: [
      { en: "You still need add_carriage() and __str__. Two underscores on each side of str.", th: "ยังขาด add_carriage() และ __str__ ขีดล่างสองตัวทั้งหน้าและหลัง str" },
      { en: "__str__ should return an f-string that calls self.capacity().", th: "__str__ ควรคืน f-string ที่เรียก self.capacity()" },
      { en: TRAIN_REF.trimEnd(), th: TRAIN_REF.trimEnd() },
    ],
  },
  {
    id: "g11-classes-04-savings",
    title: { en: "School Savings", th: "ออมทรัพย์โรงเรียน" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Encapsulation: guard the data", th: "การห่อหุ้ม: ปกป้องข้อมูล" },
      points: [
        {
          en: "Encapsulation means outside code changes an object only through its methods.",
          th: "การห่อหุ้ม (encapsulation) คือโค้ดภายนอกเปลี่ยนออบเจกต์ได้ผ่านเมธอดเท่านั้น",
        },
        {
          en: "Two underscores make an attribute private: self.__stock. Python hides it from outside code.",
          th: "ขีดล่างสองตัวทำให้แอตทริบิวต์เป็นส่วนตัว: self.__stock ไพทอนซ่อนไว้จากโค้ดภายนอก",
        },
        { en: "A getter like get_stock() lets others read the value without changing it.", th: "เมธอด getter เช่น get_stock() ให้คนอื่นอ่านค่าได้โดยแก้ไม่ได้" },
        { en: "Methods check every request and refuse bad ones by returning False.", th: "เมธอดตรวจทุกคำขอ และปฏิเสธคำขอที่ไม่ถูกต้องโดยคืนค่า False" },
      ],
      example:
        'class Fridge:\n    def __init__(self):\n        self.__eggs = 0\n\n    def add(self, n):\n        if n <= 0:\n            return False\n        self.__eggs += n\n        return True\n\n    def get_eggs(self):\n        return self.__eggs',
    },
    task: {
      en: "Write a class SavingsAccount.\n__init__(self, owner): keep the balance private in self.__balance, starting at 0.\ndeposit(amount): refuse amounts of 0 or less (return False), otherwise add and return True.\nwithdraw(amount): refuse 0 or less, or more than the balance. Otherwise take it out and return True.\nget_balance() returns the balance.",
      th: "เขียนคลาส SavingsAccount\n__init__(self, owner): เก็บยอดเงินแบบส่วนตัวใน self.__balance เริ่มที่ 0\ndeposit(amount): ปฏิเสธจำนวน 0 หรือน้อยกว่า (คืน False) ไม่งั้นบวกเพิ่มแล้วคืน True\nwithdraw(amount): ปฏิเสธจำนวน 0 หรือน้อยกว่า หรือมากกว่ายอดเงิน ไม่งั้นหักออกแล้วคืน True\nget_balance() คืนยอดเงิน",
    },
    starter:
      'class SavingsAccount:\n    def __init__(self, owner):\n        self.owner = owner\n        self.__balance = 0\n\n    def deposit(self, amount):\n        self.__balance += amount\n        return True\n\n    def get_balance(self):\n        return self.__balance\n',
    tests: [
      {
        kind: "assert",
        label: { en: "Deposit 500, withdraw 200: balance 300", th: "ฝาก 500 ถอน 200: เหลือ 300" },
        code: 'a = SavingsAccount("Mali")\nassert a.deposit(500) is True, "deposit(500) should return True"\nassert a.withdraw(200) is True, "withdraw(200) should return True"\nassert a.get_balance() == 300, f"balance is {a.get_balance()}"',
      },
      {
        kind: "assert",
        label: { en: "No overdraft: withdrawing too much is refused", th: "ห้ามถอนเกิน: ถอนเกินยอดถูกปฏิเสธ" },
        code: 'a = SavingsAccount("Ton")\na.deposit(100)\nassert a.withdraw(150) is False, "withdraw(150) with 100 baht should return False"\nassert a.get_balance() == 100, f"balance changed to {a.get_balance()}"',
      },
      {
        kind: "assert",
        label: { en: "Zero and negative amounts are refused", th: "จำนวน 0 และติดลบถูกปฏิเสธ" },
        code: 'a = SavingsAccount("Ploy")\na.deposit(80)\nassert a.deposit(-50) is False, "deposit(-50) should return False"\nassert a.deposit(0) is False, "deposit(0) should return False"\nassert a.withdraw(-20) is False, "withdraw(-20) should return False"\nassert a.withdraw(0) is False, "withdraw(0) should return False"\nassert a.get_balance() == 80, f"balance is {a.get_balance()}, expected 80"',
        hidden: true,
      },
      {
        kind: "assert",
        label: { en: "You can withdraw the whole balance", th: "ถอนเงินออกหมดบัญชีได้" },
        code: 'a = SavingsAccount("Nok")\na.deposit(250)\nassert a.withdraw(250) is True, "withdrawing exactly the balance should be allowed"\nassert a.get_balance() == 0, f"balance is {a.get_balance()}"',
        hidden: true,
      },
      {
        kind: "assert",
        label: { en: "The balance is private (self.__balance)", th: "ยอดเงินเป็นแบบส่วนตัว (self.__balance)" },
        code: 'a = SavingsAccount("Beam")\na.deposit(40)\nassert "_SavingsAccount__balance" in vars(a), "store the balance in self.__balance"\nassert not hasattr(a, "balance"), "there should be no public balance attribute"',
      },
    ],
    mustUse: [CLASS_REQ, { key: "If", label: { en: "if checks", th: "การตรวจด้วย if" } }],
    optimalLines: 16,
    reference: SAVINGS_REF,
    wrongs: [
      // >= instead of >: refuses to empty the account
      'class SavingsAccount:\n    def __init__(self, owner):\n        self.owner = owner\n        self.__balance = 0\n\n    def deposit(self, amount):\n        if amount <= 0:\n            return False\n        self.__balance += amount\n        return True\n\n    def withdraw(self, amount):\n        if amount <= 0 or amount >= self.__balance:\n            return False\n        self.__balance -= amount\n        return True\n\n    def get_balance(self):\n        return self.__balance\n',
      // public balance: anyone can change it
      'class SavingsAccount:\n    def __init__(self, owner):\n        self.owner = owner\n        self.balance = 0\n\n    def deposit(self, amount):\n        if amount <= 0:\n            return False\n        self.balance += amount\n        return True\n\n    def withdraw(self, amount):\n        if amount <= 0 or amount > self.balance:\n            return False\n        self.balance -= amount\n        return True\n\n    def get_balance(self):\n        return self.balance\n',
      // no check on negative amounts: withdraw(-20) adds money
      'class SavingsAccount:\n    def __init__(self, owner):\n        self.owner = owner\n        self.__balance = 0\n\n    def deposit(self, amount):\n        self.__balance += amount\n        return True\n\n    def withdraw(self, amount):\n        if amount > self.__balance:\n            return False\n        self.__balance -= amount\n        return True\n\n    def get_balance(self):\n        return self.__balance\n',
    ],
    intro: {
      en: "The school savings scheme needs accounts that can never go below zero. Guard that balance!",
      th: "โครงการออมทรัพย์โรงเรียนต้องการบัญชีที่ยอดเงินไม่มีทางติดลบ มาปกป้องยอดเงินกัน!",
    },
    win: { en: "No overdrafts, no tricks. The balance is safe!", th: "ถอนเกินไม่ได้ โกงไม่ได้ ยอดเงินปลอดภัยแล้ว!" },
    lesson: {
      en: "Keep data private and change it only through methods that check each request. That is encapsulation.",
      th: "เก็บข้อมูลเป็นส่วนตัว และแก้ได้ผ่านเมธอดที่ตรวจทุกคำขอเท่านั้น นี่คือการห่อหุ้ม",
    },
    hints: [
      { en: "deposit needs an if check first, and you still need a withdraw method.", th: "deposit ต้องมี if ตรวจก่อน และยังต้องเขียนเมธอด withdraw" },
      {
        en: "Refuse with: if amount <= 0 or amount > self.__balance: return False. Taking out exactly the balance is fine.",
        th: "ปฏิเสธด้วย: if amount <= 0 or amount > self.__balance: return False ถอนเท่ายอดเงินพอดีได้",
      },
      { en: SAVINGS_REF.trimEnd(), th: SAVINGS_REF.trimEnd() },
    ],
  },
  {
    id: "g11-classes-05-boarding",
    title: { en: "All Aboard!", th: "ขึ้นรถไฟได้!" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Objects that hold other objects", th: "ออบเจกต์ที่เก็บออบเจกต์อื่น" },
      points: [
        { en: "An attribute can be a list of objects: self.passengers = [] in __init__.", th: "แอตทริบิวต์เป็นลิสต์ของออบเจกต์ได้: self.passengers = [] ใน __init__" },
        { en: "Loop over the list and use each object's attributes: p.name, p.destination.", th: "วนลูปในลิสต์แล้วใช้แอตทริบิวต์ของแต่ละออบเจกต์: p.name, p.destination" },
        {
          en: "Never remove items from a list while looping over it. Build a new list of the ones to keep.",
          th: "อย่าลบสมาชิกออกจากลิสต์ขณะวนลูปลิสต์นั้น ให้สร้างลิสต์ใหม่ของตัวที่จะเก็บไว้",
        },
        { en: "Make the list in __init__, so every object gets its own list.", th: "สร้างลิสต์ใน __init__ ออบเจกต์แต่ละตัวจะได้มีลิสต์ของตัวเอง" },
      ],
      example:
        'class Song:\n    def __init__(self, title, mins):\n        self.title = title\n        self.mins = mins\n\nclass Playlist:\n    def __init__(self):\n        self.songs = []\n\n    def add(self, song):\n        self.songs.append(song)\n\n    def short_ones(self):\n        return [s.title for s in self.songs if s.mins < 4]',
    },
    task: {
      en: "Write two classes.\nPassenger(name, destination) stores both.\nTrain(seats) holds a list self.passengers of Passenger objects.\nboard(passenger): if every seat is taken return False, else add them and return True.\narrive(station): everyone going to that station gets off. Return how many got off.\nnames() returns the passengers' names in boarding order.\n__str__ returns text like \"Train: 3/4 seats taken\".",
      th: "เขียนสองคลาส\nPassenger(name, destination) เก็บทั้งสองค่า\nTrain(seats) มีลิสต์ self.passengers ที่เก็บออบเจกต์ Passenger\nboard(passenger): ถ้าที่นั่งเต็มคืน False ไม่งั้นรับขึ้นรถแล้วคืน True\narrive(station): ทุกคนที่จะไปสถานีนั้นลงจากรถ คืนจำนวนคนที่ลง\nnames() คืนชื่อผู้โดยสารตามลำดับที่ขึ้นรถ\n__str__ คืนข้อความแบบ \"Train: 3/4 seats taken\"",
    },
    starter:
      'class Passenger:\n    def __init__(self, name, destination):\n        self.name = name\n        self.destination = destination\n\nclass Train:\n    def __init__(self, seats):\n        self.seats = seats\n        self.passengers = []\n\n    def board(self, passenger):\n        self.passengers.append(passenger)\n        return True\n',
    tests: [
      {
        kind: "assert",
        label: { en: "Boarding fills seats, then refuses", th: "ขึ้นรถจนที่นั่งเต็ม แล้วปฏิเสธ" },
        code: 't = Train(2)\nassert t.board(Passenger("Mali", "Siam")) is True\nassert t.board(Passenger("Ton", "Asok")) is True\nassert t.board(Passenger("Ploy", "Siam")) is False, "a full train should return False"\nassert len(t.passengers) == 2, f"{len(t.passengers)} passengers on a 2-seat train"',
      },
      {
        kind: "assert",
        label: { en: "names() and str() report the train", th: "names() และ str() รายงานข้อมูลรถไฟ" },
        code: 't = Train(4)\nfor n, d in [("Mali", "Siam"), ("Ton", "Asok"), ("Ploy", "Siam")]:\n    t.board(Passenger(n, d))\nassert t.names() == ["Mali", "Ton", "Ploy"], f"names() is {t.names()}"\nassert str(t) == "Train: 3/4 seats taken", f"str() is {str(t)!r}"',
      },
      {
        kind: "assert",
        label: { en: "arrive(\"Siam\"): everyone for Siam gets off", th: "arrive(\"Siam\"): ทุกคนที่ไปสยามลงจากรถ" },
        code: 't = Train(6)\nfor n, d in [("Mali", "Siam"), ("Fah", "Siam"), ("Ton", "Asok"), ("Ploy", "Siam"), ("Nok", "Siam")]:\n    t.board(Passenger(n, d))\nleft = t.arrive("Siam")\nassert left == 4, f"arrive returned {left}, expected 4"\nassert t.names() == ["Ton"], f"still on board: {t.names()}"\nassert str(t) == "Train: 1/6 seats taken", f"str() is {str(t)!r}"',
      },
      {
        kind: "assert",
        label: { en: "Seats free up after people get off", th: "ลงรถแล้วมีที่นั่งว่าง" },
        code: 't = Train(1)\nt.board(Passenger("Beam", "Ari"))\nassert t.board(Passenger("Fah", "Ari")) is False\nassert t.arrive("Mo Chit") == 0, "nobody is going to Mo Chit"\nassert t.arrive("Ari") == 1\nassert t.board(Passenger("Fah", "Ari")) is True, "the seat should be free now"\nassert isinstance(t.passengers[0], Passenger), "self.passengers should hold Passenger objects"',
        hidden: true,
      },
      {
        kind: "assert",
        label: { en: "Each train has its own passenger list", th: "รถไฟแต่ละขบวนมีลิสต์ผู้โดยสารของตัวเอง" },
        code: 'a = Train(3)\nb = Train(3)\na.board(Passenger("Mali", "Siam"))\nassert b.names() == [], f"train b has {b.names()}"\nassert str(b) == "Train: 0/3 seats taken"',
        hidden: true,
      },
    ],
    mustUse: [CLASS_REQ, { key: "For", label: { en: "a for loop", th: "ลูป for" } }],
    optimalLines: 25,
    reference: BOARD_REF,
    wrongs: [
      // removes while looping: skips the passenger right after each one removed
      'class Passenger:\n    def __init__(self, name, destination):\n        self.name = name\n        self.destination = destination\n\nclass Train:\n    def __init__(self, seats):\n        self.seats = seats\n        self.passengers = []\n\n    def board(self, passenger):\n        if len(self.passengers) >= self.seats:\n            return False\n        self.passengers.append(passenger)\n        return True\n\n    def arrive(self, station):\n        left = 0\n        for p in self.passengers:\n            if p.destination == station:\n                self.passengers.remove(p)\n                left += 1\n        return left\n\n    def names(self):\n        return [p.name for p in self.passengers]\n\n    def __str__(self):\n        return f"Train: {len(self.passengers)}/{self.seats} seats taken"\n',
      // > instead of >=: lets one extra passenger on
      'class Passenger:\n    def __init__(self, name, destination):\n        self.name = name\n        self.destination = destination\n\nclass Train:\n    def __init__(self, seats):\n        self.seats = seats\n        self.passengers = []\n\n    def board(self, passenger):\n        if len(self.passengers) > self.seats:\n            return False\n        self.passengers.append(passenger)\n        return True\n\n    def arrive(self, station):\n        staying = []\n        for p in self.passengers:\n            if p.destination != station:\n                staying.append(p)\n        left = len(self.passengers) - len(staying)\n        self.passengers = staying\n        return left\n\n    def names(self):\n        return [p.name for p in self.passengers]\n\n    def __str__(self):\n        return f"Train: {len(self.passengers)}/{self.seats} seats taken"\n',
      // one list shared by every train (class attribute)
      'class Passenger:\n    def __init__(self, name, destination):\n        self.name = name\n        self.destination = destination\n\nclass Train:\n    passengers = []\n\n    def __init__(self, seats):\n        self.seats = seats\n\n    def board(self, passenger):\n        if len(self.passengers) >= self.seats:\n            return False\n        self.passengers.append(passenger)\n        return True\n\n    def arrive(self, station):\n        staying = []\n        for p in self.passengers:\n            if p.destination != station:\n                staying.append(p)\n        left = len(self.passengers) - len(staying)\n        self.passengers[:] = staying\n        return left\n\n    def names(self):\n        return [p.name for p in self.passengers]\n\n    def __str__(self):\n        return f"Train: {len(self.passengers)}/{self.seats} seats taken"\n',
    ],
    intro: {
      en: "Boss time! A train full of passenger objects. Board them, drop them off, and never lose count.",
      th: "ด่านบอส! รถไฟที่เต็มไปด้วยออบเจกต์ผู้โดยสาร รับขึ้น ส่งลง และห้ามนับพลาด",
    },
    win: { en: "Every passenger got off at the right stop!", th: "ผู้โดยสารทุกคนลงถูกสถานีแล้ว!" },
    lesson: {
      en: "A class can manage a list of other objects. Build a new list to remove items, and create lists in __init__.",
      th: "คลาสจัดการลิสต์ของออบเจกต์อื่นได้ จะลบสมาชิกให้สร้างลิสต์ใหม่ และสร้างลิสต์ใน __init__",
    },
    hints: [
      { en: "board() must check len(self.passengers) against self.seats before adding.", th: "board() ต้องเทียบ len(self.passengers) กับ self.seats ก่อนเพิ่ม" },
      {
        en: "In arrive(), loop and keep the passengers whose destination is not the station. Then replace the list.",
        th: "ใน arrive() วนลูปเก็บผู้โดยสารที่ปลายทางไม่ใช่สถานีนั้น แล้วแทนที่ลิสต์เดิม",
      },
      { en: BOARD_REF.trimEnd(), th: BOARD_REF.trimEnd() },
    ],
  },
];
