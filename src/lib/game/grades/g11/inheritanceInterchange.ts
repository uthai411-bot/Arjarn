// Grade 11 · Island 2 · Inheritance Interchange: subclasses, super().__init__, method
// overriding (and extending with super()), polymorphism over a list of shapes, and an
// abstract-style base class whose method raises NotImplementedError (boss).
import type { CodeLevelData } from "../../codeLevels";

const CLASS_REQ = { key: "ClassDef", label: { en: "a class", th: "คลาส" } };
const SUPER_REQ = { key: "call:super", label: { en: "super()", th: "super()" } };
const NO_ISINSTANCE = {
  key: "call:isinstance",
  label: { en: "no isinstance() type checks — let each class answer for itself", th: "ไม่ใช้ isinstance() ตรวจชนิด ให้แต่ละคลาสตอบเอง" },
};

const VEHICLE = `class Vehicle:
    def __init__(self, name, speed):
        self.name = name
        self.speed = speed

    def describe(self):
        return f"{self.name} goes {self.speed} km/h"
`;

const ANIMAL = `class Animal:
    def __init__(self, name):
        self.name = name

    def sound(self):
        return "..."

    def describe(self):
        return f"{self.name} says {self.sound()}"
`;

const SHAPE = `class Shape:
    def __init__(self, name):
        self.name = name

    def area(self):
        return 0
`;

const TUKTUK_REF = `class Tuktuk(Vehicle):
    def horn(self):
        return "Beep beep!"
`;

const EBIKE_REF = `class ElectricBike(Vehicle):
    def __init__(self, name, speed, battery):
        super().__init__(name, speed)
        self.battery = battery

    def charge(self, amount):
        self.battery = min(100, self.battery + amount)

    def range_km(self):
        return self.battery * 2
`;

const ANIMALS_REF = `class Dog(Animal):
    def sound(self):
        return "Woof!"

class Cat(Animal):
    def sound(self):
        return "Meow!"

class Elephant(Animal):
    def sound(self):
        return "Pawoo!"

    def describe(self):
        return super().describe() + " and waves its trunk"
`;

const SHAPES_REF = `class Rectangle(Shape):
    def __init__(self, width, height):
        super().__init__("rectangle")
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height

class Square(Rectangle):
    def __init__(self, side):
        super().__init__(side, side)
        self.name = "square"

class Triangle(Shape):
    def __init__(self, base, height):
        super().__init__("triangle")
        self.base = base
        self.height = height

    def area(self):
        return self.base * self.height / 2

def total_area(shapes):
    total = 0
    for s in shapes:
        total += s.area()
    return total
`;

const TICKETS_REF = `class Ticket:
    def __init__(self, passenger):
        self.passenger = passenger

    def fare(self):
        raise NotImplementedError("each ticket type sets its own fare")

    def __str__(self):
        return f"{self.passenger}: {self.fare()} baht"

class Single(Ticket):
    def __init__(self, passenger, stops):
        super().__init__(passenger)
        self.stops = stops

    def fare(self):
        return min(15 + 5 * self.stops, 60)

class Student(Single):
    def fare(self):
        return super().fare() // 2

class DayPass(Ticket):
    def fare(self):
        return 150

def total_fares(tickets):
    total = 0
    for t in tickets:
        total += t.fare()
    return total
`;

/** Swap one piece of a reference to make a wrong sample. */
const swap = (src: string, from: string, to: string) => {
  if (!src.includes(from)) throw new Error(`wrong sample: ${from} not found`);
  return src.replace(from, to);
};

export const INHERITANCE_INTERCHANGE: CodeLevelData[] = [
  {
    id: "g11-inheritance-01-tuktuk",
    title: { en: "Tuk-tuk Family", th: "ครอบครัวตุ๊กตุ๊ก" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "A subclass inherits from a parent class", th: "คลาสลูกสืบทอดจากคลาสแม่" },
      points: [
        { en: "class Boat(Vehicle): makes Boat a subclass of Vehicle.", th: "class Boat(Vehicle): ทำให้ Boat เป็นคลาสลูกของ Vehicle" },
        {
          en: "The subclass gets every attribute and method of the parent for free, even __init__.",
          th: "คลาสลูกได้แอตทริบิวต์และเมธอดทั้งหมดของคลาสแม่มาฟรี แม้แต่ __init__",
        },
        { en: "Add new methods that only the subclass has.", th: "เพิ่มเมธอดใหม่ที่มีเฉพาะในคลาสลูกได้" },
        { en: "A Boat \"is a\" Vehicle, so isinstance(boat, Vehicle) is True.", th: "Boat \"เป็น\" Vehicle ดังนั้น isinstance(boat, Vehicle) ได้ True" },
      ],
      example: 'class Boat(Vehicle):\n    def float(self):\n        return "Splash!"\n\nb = Boat("Ferry", 30)\nprint(b.describe())   # from Vehicle\nprint(b.float())      # only boats',
    },
    task: {
      en: "The Vehicle class is already made: Vehicle(name, speed) with describe().\nWrite a subclass Tuktuk of Vehicle with one new method: horn() returns \"Beep beep!\".\nDo not copy Vehicle's code. Inherit it.",
      th: "มีคลาส Vehicle ให้แล้ว: Vehicle(name, speed) พร้อมเมธอด describe()\nเขียนคลาสลูก Tuktuk ของ Vehicle ที่มีเมธอดใหม่หนึ่งตัว: horn() คืนค่า \"Beep beep!\"\nไม่ต้องลอกโค้ดของ Vehicle ให้สืบทอดมา",
    },
    setup: VEHICLE,
    starter: '# Vehicle is already made for you\nclass Tuktuk:\n    pass\n',
    tests: [
      {
        kind: "assert",
        label: { en: "Tuktuk is a Vehicle", th: "Tuktuk เป็น Vehicle" },
        code: 't = Tuktuk("Tuk", 40)\nassert isinstance(t, Vehicle), "Tuktuk should inherit from Vehicle: class Tuktuk(Vehicle):"',
      },
      {
        kind: "assert",
        label: { en: "It inherits describe()", th: "สืบทอด describe() มา" },
        code: 't = Tuktuk("Tuk", 40)\nassert t.describe() == "Tuk goes 40 km/h", f"describe() gave {t.describe()!r}"',
      },
      {
        kind: "assert",
        label: { en: "horn() says \"Beep beep!\"", th: "horn() ได้ \"Beep beep!\"" },
        code: 'got = Tuktuk("Speedy", 55).horn()\nassert got == "Beep beep!", f"horn() gave {got!r}"',
      },
      {
        kind: "assert",
        label: { en: "Plain vehicles have no horn()", th: "รถทั่วไปไม่มี horn()" },
        code: 'assert not hasattr(Vehicle("Bus", 60), "horn"), "add horn() to Tuktuk only, not to Vehicle"\nassert Vehicle("Bus", 60).describe() == "Bus goes 60 km/h"',
        hidden: true,
      },
    ],
    mustUse: [CLASS_REQ],
    optimalLines: 3,
    reference: TUKTUK_REF,
    wrongs: [
      // forgets the parent class
      'class Tuktuk:\n    def horn(self):\n        return "Beep beep!"\n',
      // writes an __init__ that drops the parent's attributes
      'class Tuktuk(Vehicle):\n    def __init__(self, name, speed):\n        pass\n\n    def horn(self):\n        return "Beep beep!"\n',
      // rewrites Vehicle with horn in it
      'class Vehicle:\n    def __init__(self, name, speed):\n        self.name = name\n        self.speed = speed\n\n    def describe(self):\n        return f"{self.name} goes {self.speed} km/h"\n\n    def horn(self):\n        return "Beep beep!"\n\nclass Tuktuk(Vehicle):\n    pass\n',
    ],
    intro: {
      en: "Welcome to Inheritance Interchange! A tuk-tuk is a vehicle with extras. Reuse what Vehicle already does.",
      th: "ยินดีต้อนรับสู่ชุมทางการสืบทอด! ตุ๊กตุ๊กคือยานพาหนะที่มีของพิเศษ มาใช้ซ้ำสิ่งที่ Vehicle ทำได้อยู่แล้ว",
    },
    win: { en: "Three lines, and the tuk-tuk can do everything a vehicle can!", th: "แค่สามบรรทัด ตุ๊กตุ๊กก็ทำได้ทุกอย่างที่ยานพาหนะทำได้!" },
    lesson: {
      en: "A subclass inherits everything from its parent and adds its own extras. No copying needed.",
      th: "คลาสลูกสืบทอดทุกอย่างจากคลาสแม่ แล้วเพิ่มของพิเศษของตัวเอง ไม่ต้องลอกโค้ด",
    },
    hints: [
      { en: "Put the parent in brackets: class Tuktuk(Vehicle):", th: "ใส่คลาสแม่ในวงเล็บ: class Tuktuk(Vehicle):" },
      { en: "You do not need __init__. Just add def horn(self): return \"Beep beep!\"", th: "ไม่ต้องมี __init__ แค่เพิ่ม def horn(self): return \"Beep beep!\"" },
      { en: TUKTUK_REF.trimEnd(), th: TUKTUK_REF.trimEnd() },
    ],
  },
  {
    id: "g11-inheritance-02-ebike",
    title: { en: "Electric Bike", th: "จักรยานไฟฟ้า" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "super().__init__ sets up the parent part", th: "super().__init__ ตั้งค่าส่วนของคลาสแม่" },
      points: [
        {
          en: "If a subclass writes its own __init__, the parent's __init__ no longer runs by itself.",
          th: "ถ้าคลาสลูกเขียน __init__ ของตัวเอง __init__ ของคลาสแม่จะไม่ทำงานเองอีกแล้ว",
        },
        { en: "Call super().__init__(...) to let the parent store its attributes.", th: "เรียก super().__init__(...) ให้คลาสแม่เก็บแอตทริบิวต์ของตัวเอง" },
        { en: "Then add the new attributes that only the subclass needs.", th: "จากนั้นเพิ่มแอตทริบิวต์ใหม่ที่คลาสลูกต้องใช้" },
        { en: "min(100, x) is a quick way to cap a value at 100.", th: "min(100, x) เป็นวิธีง่ายๆ ในการจำกัดค่าไม่ให้เกิน 100" },
      ],
      example:
        'class Boat(Vehicle):\n    def __init__(self, name, speed, cabins):\n        super().__init__(name, speed)\n        self.cabins = cabins\n\nb = Boat("Ferry", 30, 4)\nprint(b.name, b.cabins)',
    },
    task: {
      en: "Vehicle(name, speed) is made for you.\nWrite ElectricBike(Vehicle) with __init__(self, name, speed, battery).\nUse super().__init__ for name and speed, then store battery (a percentage).\ncharge(amount) adds to the battery, but never above 100.\nrange_km() returns battery × 2.",
      th: "มี Vehicle(name, speed) ให้แล้ว\nเขียน ElectricBike(Vehicle) ที่มี __init__(self, name, speed, battery)\nใช้ super().__init__ สำหรับ name และ speed แล้วเก็บ battery (เปอร์เซ็นต์)\ncharge(amount) เพิ่มแบตเตอรี่ แต่ห้ามเกิน 100\nrange_km() คืนค่า battery × 2",
    },
    setup: VEHICLE,
    starter: '# Vehicle is already made for you\nclass ElectricBike(Vehicle):\n    def __init__(self, name, speed, battery):\n        self.battery = battery\n',
    tests: [
      {
        kind: "assert",
        label: { en: "The parent part is set up (name, speed, describe)", th: "ส่วนของคลาสแม่ตั้งค่าแล้ว (name, speed, describe)" },
        code: 'b = ElectricBike("Zip", 25, 60)\nassert b.describe() == "Zip goes 25 km/h", f"describe() gave {b.describe()!r}"\nassert b.battery == 60',
      },
      {
        kind: "assert",
        label: { en: "range_km() is battery × 2", th: "range_km() คือ battery × 2" },
        code: 'b = ElectricBike("Zip", 25, 60)\nassert b.range_km() == 120, f"range_km() is {b.range_km()}"',
      },
      {
        kind: "assert",
        label: { en: "charge() adds, but stops at 100", th: "charge() เพิ่มแบต แต่หยุดที่ 100" },
        code: 'b = ElectricBike("Volt", 30, 50)\nb.charge(30)\nassert b.battery == 80, f"battery is {b.battery}, expected 80"\nb.charge(45)\nassert b.battery == 100, f"battery is {b.battery}, expected 100"\nassert b.range_km() == 200',
        hidden: true,
      },
      {
        kind: "assert",
        label: { en: "An ElectricBike is a Vehicle", th: "ElectricBike เป็น Vehicle" },
        code: 'b = ElectricBike("Spark", 20, 5)\nassert isinstance(b, Vehicle)\nassert b.name == "Spark" and b.speed == 20\nassert b.range_km() == 10',
        hidden: true,
      },
    ],
    mustUse: [CLASS_REQ, SUPER_REQ],
    optimalLines: 8,
    reference: EBIKE_REF,
    wrongs: [
      // forgets super().__init__: name and speed never stored
      swap(EBIKE_REF, "        super().__init__(name, speed)\n", ""),
      // no cap at 100
      swap(EBIKE_REF, "min(100, self.battery + amount)", "self.battery + amount"),
      // max instead of min: always jumps to 100
      swap(EBIKE_REF, "min(100, self.battery + amount)", "max(100, self.battery + amount)"),
    ],
    intro: {
      en: "Bangkok's new e-bikes are vehicles with batteries. Let the parent class handle the vehicle part.",
      th: "จักรยานไฟฟ้ารุ่นใหม่ของกรุงเทพฯ คือยานพาหนะที่มีแบตเตอรี่ ให้คลาสแม่จัดการส่วนที่เป็นยานพาหนะ",
    },
    win: { en: "Fully charged! The bike reuses Vehicle and adds its battery.", th: "ชาร์จเต็มแล้ว! จักรยานใช้ Vehicle ซ้ำแล้วเพิ่มแบตเตอรี่" },
    lesson: {
      en: "When a subclass has its own __init__, call super().__init__ first, then add the new attributes.",
      th: "เมื่อคลาสลูกมี __init__ ของตัวเอง ให้เรียก super().__init__ ก่อน แล้วค่อยเพิ่มแอตทริบิวต์ใหม่",
    },
    hints: [
      { en: "Your __init__ replaces Vehicle's, so name and speed are never stored. Call super().__init__(name, speed).", th: "__init__ ของเราแทนที่ของ Vehicle จึงไม่ได้เก็บ name และ speed ให้เรียก super().__init__(name, speed)" },
      { en: "charge: self.battery = min(100, self.battery + amount).", th: "charge: self.battery = min(100, self.battery + amount)" },
      { en: EBIKE_REF.trimEnd(), th: EBIKE_REF.trimEnd() },
    ],
  },
  {
    id: "g11-inheritance-03-animals",
    title: { en: "Zoo Voices", th: "เสียงในสวนสัตว์" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Overriding: same method, new behaviour", th: "การโอเวอร์ไรด์: เมธอดเดิม พฤติกรรมใหม่" },
      points: [
        { en: "A subclass can override a method by defining one with the same name.", th: "คลาสลูกโอเวอร์ไรด์เมธอดได้ โดยเขียนเมธอดชื่อเดียวกัน" },
        {
          en: "Parent methods call self.sound(), so they use the subclass's version automatically.",
          th: "เมธอดของคลาสแม่เรียก self.sound() จึงใช้เวอร์ชันของคลาสลูกโดยอัตโนมัติ",
        },
        { en: "To extend, not replace, call super().method() and add to its result.", th: "ถ้าจะต่อเติมแทนการแทนที่ ให้เรียก super().method() แล้วเพิ่มต่อจากผลลัพธ์" },
        { en: "Careful: self.describe() inside describe() calls itself forever.", th: "ระวัง: self.describe() ภายใน describe() จะเรียกตัวเองไม่รู้จบ" },
      ],
      example:
        'class Bird(Animal):\n    def sound(self):\n        return "Tweet!"\n\n    def describe(self):\n        return super().describe() + " and flies away"',
    },
    task: {
      en: "Animal(name) is made for you. Its describe() returns \"<name> says <sound()>\".\nWrite three subclasses that override sound():\nDog → \"Woof!\", Cat → \"Meow!\", Elephant → \"Pawoo!\".\nElephant also overrides describe(): the parent's text + \" and waves its trunk\".",
      th: "มีคลาส Animal(name) ให้แล้ว describe() ของมันคืน \"<name> says <sound()>\"\nเขียนคลาสลูก 3 คลาสที่โอเวอร์ไรด์ sound():\nDog → \"Woof!\", Cat → \"Meow!\", Elephant → \"Pawoo!\"\nElephant โอเวอร์ไรด์ describe() ด้วย: ข้อความของคลาสแม่ + \" and waves its trunk\"",
    },
    setup: ANIMAL,
    starter: '# Animal is already made for you\nclass Dog(Animal):\n    def sound(self):\n        return "Woof!"\n',
    tests: [
      {
        kind: "assert",
        label: { en: "Dog and Cat make their own sounds", th: "Dog และ Cat ส่งเสียงของตัวเอง" },
        code: 'assert Dog("Mali").sound() == "Woof!", "Dog.sound() should return \\"Woof!\\""\nassert Cat("Som").sound() == "Meow!", "Cat.sound() should return \\"Meow!\\""',
      },
      {
        kind: "assert",
        label: { en: "describe() uses the overridden sound()", th: "describe() ใช้ sound() ที่โอเวอร์ไรด์แล้ว" },
        code: 'assert Dog("Mali").describe() == "Mali says Woof!", f"got {Dog(\'Mali\').describe()!r}"\nassert Cat("Som").describe() == "Som says Meow!"',
      },
      {
        kind: "assert",
        label: { en: "Elephant extends describe()", th: "Elephant ต่อเติม describe()" },
        code: 'e = Elephant("Chang")\nassert e.sound() == "Pawoo!"\nassert e.describe() == "Chang says Pawoo! and waves its trunk", f"got {e.describe()!r}"',
      },
      {
        kind: "assert",
        label: { en: "All are Animals; Animal itself is unchanged", th: "ทุกตัวเป็น Animal และ Animal ไม่เปลี่ยน" },
        code: 'for a in [Dog("A"), Cat("B"), Elephant("C")]:\n    assert isinstance(a, Animal)\nassert Animal("Pla").describe() == "Pla says ...", "do not change Animal itself"',
        hidden: true,
      },
    ],
    mustUse: [CLASS_REQ, SUPER_REQ],
    optimalLines: 11,
    reference: ANIMALS_REF,
    wrongs: [
      // calls itself instead of the parent: infinite recursion
      swap(ANIMALS_REF, "super().describe()", "self.describe()"),
      // replaces describe instead of overriding sound
      'class Dog(Animal):\n    def describe(self):\n        return f"{self.name} says Woof!"\n\nclass Cat(Animal):\n    def describe(self):\n        return f"{self.name} says Meow!"\n\nclass Elephant(Animal):\n    def sound(self):\n        return "Pawoo!"\n\n    def describe(self):\n        return super().describe() + " and waves its trunk"\n',
      // Elephant forgets to extend describe
      'class Dog(Animal):\n    def sound(self):\n        return "Woof!"\n\nclass Cat(Animal):\n    def sound(self):\n        return "Meow!"\n\nclass Elephant(Animal):\n    def sound(self):\n        return "Pawoo! and waves its trunk"\n\n    def describe(self):\n        return super().describe()\n',
    ],
    intro: {
      en: "Every animal at the zoo talks differently. Override one method and the parent does the rest.",
      th: "สัตว์ทุกตัวในสวนสัตว์ส่งเสียงไม่เหมือนกัน โอเวอร์ไรด์เมธอดเดียว ที่เหลือคลาสแม่จัดการให้",
    },
    win: { en: "Woof, meow, pawoo! Every animal speaks for itself.", th: "โฮ่ง เหมียว แปร๋น! สัตว์ทุกตัวพูดด้วยเสียงของตัวเองแล้ว" },
    lesson: {
      en: "Override a method to change behaviour. Use super() inside it to extend the parent's version instead of replacing it.",
      th: "โอเวอร์ไรด์เมธอดเพื่อเปลี่ยนพฤติกรรม และใช้ super() ข้างในเพื่อต่อเติมเวอร์ชันของคลาสแม่แทนการแทนที่",
    },
    hints: [
      { en: "Cat and Elephant look just like Dog, with their own sounds.", th: "Cat และ Elephant เขียนเหมือน Dog แต่ใช้เสียงของตัวเอง" },
      { en: "Elephant.describe returns super().describe() + \" and waves its trunk\".", th: "Elephant.describe คืน super().describe() + \" and waves its trunk\"" },
      { en: ANIMALS_REF.trimEnd(), th: ANIMALS_REF.trimEnd() },
    ],
  },
  {
    id: "g11-inheritance-04-shapes",
    title: { en: "Tile Shop Shapes", th: "รูปทรงร้านกระเบื้อง" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Polymorphism: one call, many behaviours", th: "พหุสัณฐาน: เรียกแบบเดียว ได้หลายพฤติกรรม" },
      points: [
        { en: "Polymorphism means the same call, like s.area(), works on many classes.", th: "พหุสัณฐาน (polymorphism) คือการเรียกแบบเดียวกัน เช่น s.area() ใช้ได้กับหลายคลาส" },
        { en: "Each class gives its own answer, so the loop never checks the type.", th: "แต่ละคลาสตอบด้วยวิธีของตัวเอง ลูปจึงไม่ต้องตรวจชนิดเลย" },
        { en: "Inheritance can go deeper: a Square is a Rectangle with equal sides.", th: "การสืบทอดซ้อนได้หลายชั้น: Square คือ Rectangle ที่ด้านเท่ากัน" },
        { en: "New shape later? Add a class. The loop does not change.", th: "มีรูปทรงใหม่ทีหลัง? เพิ่มคลาสเดียว ลูปไม่ต้องแก้" },
      ],
      example:
        'class Circle(Shape):\n    def __init__(self, r):\n        super().__init__("circle")\n        self.r = r\n\n    def area(self):\n        return 3.14 * self.r * self.r',
    },
    task: {
      en: "Shape(name) with area() is made for you. Write:\nRectangle(width, height): name \"rectangle\", area width × height.\nSquare(side): a subclass of Rectangle, name \"square\".\nTriangle(base, height): name \"triangle\", area base × height ÷ 2.\ntotal_area(shapes) returns the sum of all their areas, with no type checks.",
      th: "มี Shape(name) พร้อม area() ให้แล้ว ให้เขียน:\nRectangle(width, height): ชื่อ \"rectangle\" พื้นที่ width × height\nSquare(side): คลาสลูกของ Rectangle ชื่อ \"square\"\nTriangle(base, height): ชื่อ \"triangle\" พื้นที่ base × height ÷ 2\ntotal_area(shapes) คืนผลรวมพื้นที่ทั้งหมด โดยไม่ตรวจชนิด",
    },
    setup: SHAPE,
    starter:
      '# Shape is already made for you\nclass Rectangle(Shape):\n    def __init__(self, width, height):\n        super().__init__("rectangle")\n        self.width = width\n        self.height = height\n\ndef total_area(shapes):\n    return 0\n',
    tests: [
      {
        kind: "assert",
        label: { en: "Each shape has the right name and area", th: "แต่ละรูปมีชื่อและพื้นที่ถูกต้อง" },
        code: 'r = Rectangle(4, 3)\nt = Triangle(6, 5)\nassert (r.name, r.area()) == ("rectangle", 12), f"Rectangle(4, 3): {r.name}, {r.area()}"\nassert (t.name, t.area()) == ("triangle", 15), f"Triangle(6, 5): {t.name}, {t.area()}"',
      },
      {
        kind: "assert",
        label: { en: "Square(5) is a Rectangle with area 25", th: "Square(5) เป็น Rectangle พื้นที่ 25" },
        code: 's = Square(5)\nassert isinstance(s, Rectangle), "Square should inherit from Rectangle"\nassert s.name == "square", f"name is {s.name!r}"\nassert s.area() == 25, f"area is {s.area()}"',
      },
      {
        kind: "assert",
        label: { en: "total_area of a mixed list", th: "total_area ของลิสต์รูปปนกัน" },
        code: 'shapes = [Rectangle(4, 3), Square(5), Triangle(6, 5)]\nassert total_area(shapes) == 52, f"total_area gave {total_area(shapes)}"',
      },
      {
        kind: "assert",
        label: { en: "Works for any list, even an empty one", th: "ใช้ได้กับทุกลิสต์ แม้ลิสต์ว่าง" },
        code: 'assert total_area([]) == 0\nassert total_area([Triangle(3, 3), Square(1)]) == 5.5, f"got {total_area([Triangle(3, 3), Square(1)])}"\nassert total_area([Shape("blob"), Rectangle(2, 10)]) == 20',
        hidden: true,
      },
    ],
    mustUse: [CLASS_REQ, SUPER_REQ],
    mustNotUse: [NO_ISINSTANCE, { key: "call:type", label: { en: "no type() checks", th: "ไม่ใช้ type() ตรวจชนิด" } }],
    optimalLines: 23,
    reference: SHAPES_REF,
    wrongs: [
      // forgets to halve the triangle
      swap(SHAPES_REF, "self.base * self.height / 2", "self.base * self.height"),
      // Square skips super().__init__, so width and height are never set
      swap(SHAPES_REF, "        super().__init__(side, side)\n        self.name = \"square\"", "        self.side = side\n        self.name = \"square\""),
      // checks types instead of trusting area()
      swap(
        SHAPES_REF,
        "        total += s.area()",
        "        if isinstance(s, Triangle):\n            total += s.base * s.height / 2\n        else:\n            total += s.width * s.height",
      ),
    ],
    intro: {
      en: "The tile shop sells every shape. One loop must add up the area of any mix of tiles.",
      th: "ร้านกระเบื้องขายทุกรูปทรง ลูปเดียวต้องรวมพื้นที่ของกระเบื้องผสมแบบไหนก็ได้",
    },
    win: { en: "One loop, every shape. That's polymorphism!", th: "ลูปเดียว ทุกรูปทรง นี่แหละพหุสัณฐาน!" },
    lesson: {
      en: "Give each class its own area(). Then code that calls s.area() works for every shape, even future ones.",
      th: "ให้แต่ละคลาสมี area() ของตัวเอง แล้วโค้ดที่เรียก s.area() จะใช้ได้กับทุกรูปทรง แม้รูปที่เพิ่มในอนาคต",
    },
    hints: [
      { en: "Rectangle needs area(). Square(Rectangle) calls super().__init__(side, side).", th: "Rectangle ต้องมี area() และ Square(Rectangle) เรียก super().__init__(side, side)" },
      { en: "total_area loops: total += s.area(). Never ask what type s is.", th: "total_area วนลูป: total += s.area() ไม่ต้องถามว่า s เป็นชนิดอะไร" },
      { en: SHAPES_REF.trimEnd(), th: SHAPES_REF.trimEnd() },
    ],
  },
  {
    id: "g11-inheritance-05-fares",
    title: { en: "Fare Machine", th: "ตู้คำนวณค่าโดยสาร" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Abstract base classes set the rules", th: "คลาสฐานแบบนามธรรมกำหนดกติกา" },
      points: [
        {
          en: "An abstract-style base class says what every subclass must do, but not how.",
          th: "คลาสฐานแบบนามธรรมบอกว่าคลาสลูกทุกตัวต้องทำอะไร แต่ไม่บอกว่าทำอย่างไร",
        },
        {
          en: "Its method raises NotImplementedError, so a forgotten override fails loudly.",
          th: "เมธอดของมัน raise NotImplementedError ถ้าคลาสลูกลืมโอเวอร์ไรด์ ก็จะเห็นข้อผิดพลาดชัดเจน",
        },
        { en: "Shared code, like __str__, lives once in the base and calls self.fare().", th: "โค้ดที่ใช้ร่วมกัน เช่น __str__ อยู่ในคลาสฐานที่เดียว และเรียก self.fare()" },
        { en: "A subclass of a subclass can build on super().fare().", th: "คลาสลูกของคลาสลูกต่อยอดจาก super().fare() ได้" },
      ],
      example:
        'class Meal:\n    def price(self):\n        raise NotImplementedError("set a price")\n\n    def __str__(self):\n        return f"{self.price()} baht"\n\nclass PadThai(Meal):\n    def price(self):\n        return 60',
    },
    task: {
      en: "Build a fare system.\nTicket(passenger): fare() raises NotImplementedError. __str__ returns \"<passenger>: <fare> baht\".\nSingle(passenger, stops) is a Ticket: fare = 15 + 5 × stops, but at most 60.\nStudent is a Single: half the Single fare, rounded down (use //).\nDayPass is a Ticket: fare 150.\ntotal_fares(tickets) adds up every fare.",
      th: "สร้างระบบค่าโดยสาร\nTicket(passenger): fare() raise NotImplementedError และ __str__ คืน \"<passenger>: <fare> baht\"\nSingle(passenger, stops) เป็น Ticket: ค่าโดยสาร = 15 + 5 × stops แต่ไม่เกิน 60\nStudent เป็น Single: ครึ่งหนึ่งของค่าโดยสาร Single ปัดลง (ใช้ //)\nDayPass เป็น Ticket: ค่าโดยสาร 150\ntotal_fares(tickets) รวมค่าโดยสารทุกใบ",
    },
    starter: 'class Ticket:\n    def __init__(self, passenger):\n        self.passenger = passenger\n\n    def fare(self):\n        return 0\n',
    tests: [
      {
        kind: "assert",
        label: { en: "Ticket.fare() raises NotImplementedError", th: "Ticket.fare() raise NotImplementedError" },
        code: 'try:\n    Ticket("Mali").fare()\n    raised = False\nexcept NotImplementedError:\n    raised = True\nassert raised, "Ticket.fare() should raise NotImplementedError"',
      },
      {
        kind: "assert",
        label: { en: "Single fares, capped at 60", th: "ค่าโดยสาร Single ไม่เกิน 60" },
        code: 'assert Single("Mali", 3).fare() == 30, f"Single 3 stops: {Single(\'Mali\', 3).fare()}"\nassert Single("Ton", 20).fare() == 60, f"Single 20 stops: {Single(\'Ton\', 20).fare()}"\nassert isinstance(Single("Ton", 1), Ticket)',
      },
      {
        kind: "assert",
        label: { en: "Student pays half, rounded down", th: "นักเรียนจ่ายครึ่งราคา ปัดลง" },
        code: 's = Student("Ploy", 2)\nassert isinstance(s, Single), "Student should inherit from Single"\nassert s.fare() == 12, f"Student 2 stops: {s.fare()}, expected 25 // 2 = 12"\nassert Student("Fah", 20).fare() == 30, f"Student 20 stops: {Student(\'Fah\', 20).fare()}, expected 60 // 2 = 30"',
      },
      {
        kind: "assert",
        label: { en: "str() works for every ticket type", th: "str() ใช้ได้กับตั๋วทุกแบบ" },
        code: 'assert str(DayPass("Beam")) == "Beam: 150 baht", f"got {str(DayPass(\'Beam\'))!r}"\nassert str(Student("Ploy", 3)) == "Ploy: 15 baht", f"got {str(Student(\'Ploy\', 3))!r}"\nassert str(Single("Nok", 1)) == "Nok: 20 baht"',
        hidden: true,
      },
      {
        kind: "assert",
        label: { en: "total_fares adds a mixed list", th: "total_fares รวมลิสต์ตั๋วปนกัน" },
        code: 'tickets = [Single("A", 3), Student("B", 3), DayPass("C"), Single("D", 12)]\nassert total_fares(tickets) == 255, f"total_fares gave {total_fares(tickets)}"\nassert total_fares([]) == 0',
        hidden: true,
      },
    ],
    mustUse: [CLASS_REQ, SUPER_REQ, { key: "Raise", label: { en: "raise", th: "raise" } }],
    mustNotUse: [NO_ISINSTANCE],
    optimalLines: 24,
    reference: TICKETS_REF,
    wrongs: [
      // base returns 0 instead of raising
      swap(TICKETS_REF, 'raise NotImplementedError("each ticket type sets its own fare")', "return 0"),
      // Student repeats the formula and forgets the cap
      swap(TICKETS_REF, "return super().fare() // 2", "return (15 + 5 * self.stops) // 2"),
      // max instead of min: the cap becomes a minimum
      swap(TICKETS_REF, "min(15 + 5 * self.stops, 60)", "max(15 + 5 * self.stops, 60)"),
    ],
    intro: {
      en: "Boss time! The new fare machine sells singles, student tickets and day passes. One base class sets the rules.",
      th: "ด่านบอส! ตู้ขายตั๋วใหม่มีตั๋วเที่ยวเดียว ตั๋วนักเรียน และบัตรรายวัน คลาสฐานเดียวกำหนดกติกาทั้งหมด",
    },
    win: { en: "Every ticket knows its fare. The machine is ready!", th: "ตั๋วทุกใบรู้ค่าโดยสารของตัวเอง ตู้พร้อมใช้งานแล้ว!" },
    lesson: {
      en: "An abstract base defines the interface and shared code. Subclasses fill in the details, and super() lets them build on each other.",
      th: "คลาสฐานนามธรรมกำหนดอินเทอร์เฟซและโค้ดที่ใช้ร่วมกัน คลาสลูกเติมรายละเอียด และ super() ช่วยให้ต่อยอดกันได้",
    },
    hints: [
      {
        en: "Ticket.fare raises NotImplementedError. Put __str__ in Ticket once; it calls self.fare().",
        th: "Ticket.fare ให้ raise NotImplementedError ใส่ __str__ ไว้ใน Ticket ที่เดียว และให้เรียก self.fare()",
      },
      { en: "Single uses min(15 + 5 * self.stops, 60). Student returns super().fare() // 2.", th: "Single ใช้ min(15 + 5 * self.stops, 60) ส่วน Student คืน super().fare() // 2" },
      { en: TICKETS_REF.trimEnd(), th: TICKETS_REF.trimEnd() },
    ],
  },
];
