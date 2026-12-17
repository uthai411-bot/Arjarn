// Botopia parks: the child picks the land next to the Plaza, like picking a track in a racing game.
// They are original lands, inspired by the kinds of places children dream of visiting (a water park,
// a fun fair, a toy-brick town, a harbour, a city of the future). New parks open as the child solves
// levels: their code builds the world, there's nothing to buy.

export type ParkId = "meadow" | "splash" | "fair" | "bricks" | "harbor" | "future";

export interface Park {
  id: ParkId;
  icon: string;
  name: string;
  nameTh: string;
  blurb: string;
  blurbTh: string;
  /** levels solved before this park opens */
  need: number;
  color: string;
}

export const PARKS: Park[] = [
  { id: "meadow", icon: "🌳", name: "Sunny Meadow", nameTh: "ทุ่งหญ้าแดดจ้า", blurb: "Trees, flowers, a pond and a big tree house.", blurbTh: "ต้นไม้ ดอกไม้ สระน้ำ และบ้านต้นไม้หลังใหญ่", need: 0, color: "#43a047" },
  { id: "splash", icon: "💦", name: "Splash Park", nameTh: "สวนน้ำสาดซ่า", blurb: "Pools, a giant water slide, fountains and palm trees.", blurbTh: "สระน้ำ สไลเดอร์น้ำยักษ์ น้ำพุ และต้นปาล์ม", need: 0, color: "#00a6d6" },
  { id: "fair", icon: "🎡", name: "Fun Fair", nameTh: "งานวัดสนุกสนาน", blurb: "A Ferris wheel, a carousel, a roller coaster and trampolines.", blurbTh: "ชิงช้าสวรรค์ ม้าหมุน รถไฟเหาะ และแทรมโพลีน", need: 3, color: "#e5383b" },
  { id: "bricks", icon: "🧱", name: "Brick Town", nameTh: "เมืองตัวต่อ", blurb: "Everything is made of giant toy bricks, even the castle.", blurbTh: "ทุกอย่างทำจากตัวต่อยักษ์ แม้แต่ปราสาท", need: 8, color: "#ffb020" },
  { id: "harbor", icon: "⚓", name: "Harbour Bay", nameTh: "อ่าวท่าเรือ", blurb: "Boats, docks, a lighthouse and seagulls.", blurbTh: "เรือ ท่าเทียบเรือ ประภาคาร และนกนางนวล", need: 15, color: "#2f6fe0" },
  { id: "future", icon: "🚀", name: "Future City", nameTh: "เมืองอนาคต", blurb: "A monorail, hover cars, glowing towers and a rocket.", blurbTh: "โมโนเรล รถลอยฟ้า ตึกเรืองแสง และจรวด", need: 25, color: "#7c4dff" },
];

export const isParkId = (v: unknown): v is ParkId => PARKS.some((p) => p.id === v);

export const parkOf = (id: ParkId | undefined): Park => PARKS.find((p) => p.id === id) ?? PARKS[0];
