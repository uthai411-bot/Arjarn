import fs from 'fs';
const dir='D:/AI/Code/ajarn-demo/content-review/expert-review/g9-math/';
const t13=JSON.parse(fs.readFileSync(dir+'t13.json','utf8'));
const t14=JSON.parse(fs.readFileSync(dir+'t14.json','utf8'));
const li=t13.lecture.findIndex(b=>b.ask&&b.ask.startsWith('A, B, C lie on a circle'));
const e13=[
 {path:'practice/9/solution/0',old:t13.practice[9].solution[0],new:'AB is a diameter, so it cuts the circle into two semicircles.',kind:'solution',why:'The stem already says AB is a diameter; the old step argued backwards (through the centre, so a diameter).'},
 {path:`lecture/${li}/ask`,old:t13.lecture[li].ask,new:'A, B, C lie on a circle with centre O. Angle AOC is 76 degrees. B is on the major arc. What is angle ABC, and why?',kind:'clarity',why:'It is the point B that lies on the major arc, not the angle; this matches the worked example wording.'}
];
const n13=['practice/8 (t13-p9), practice/10 (t13-p11) and practice/11 (t13-p12) have no "unit": "°" field although the other angle questions do; a human may want to add it (the fix format cannot add fields).','The lecture recap says "all six theorems" while the lesson table lists eight facts (it also has two tangents and the chord bisector). Not wrong, the lecture teaches six, but the two extra ones are only met in the lesson and practice.'];
const si=t14.story.ending.findIndex(b=>b.text.includes('41.7%')&&b.text.includes('[[5/12]]'));
const e14=[
 {path:`story/ending/${si}/text`,old:t14.story.ending[si].text,new:'5 of those 12 also have ice. So P(ice | metal) = [[5/12]], which is about 41.7%.',kind:'fact',why:'5/12 = 0.41666..., so 41.7% is a rounded value, not an exact equal.'}
];
const n14=['check/3 and check/4 solutions write fractions as plain 15/27, 5/8 × 3/7 etc. while the rest of the topic uses the [[a/b]] fraction markup; correct but styled differently.'];
fs.writeFileSync(dir+'t13.fix.json',JSON.stringify({edits:e13,notes:n13},null,1),'utf8');
fs.writeFileSync(dir+'t14.fix.json',JSON.stringify({edits:e14,notes:n14},null,1),'utf8');
console.log(li,si);
