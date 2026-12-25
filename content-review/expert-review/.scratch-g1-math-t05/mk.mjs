import fs from 'fs';
const dir='D:/AI/Code/ajarn-demo/content-review/expert-review/g1-math/';
const get=(o,p)=>p.split('/').reduce((a,k)=>a[k],o);
function find(arr,pred){const i=arr.findIndex(pred); if(i<0) throw new Error('nf'); return i;}
function run(tid,build,notes=[]){
  const d=JSON.parse(fs.readFileSync(dir+tid+'.json','utf8'));
  const edits=build(d).map(([path,nw,kind,why,expectOld])=>{const old=get(d,path); if(old===undefined) throw new Error('undef '+path); if(expectOld!==undefined && JSON.stringify(old)!==JSON.stringify(expectOld)) throw new Error('old mismatch '+path+': '+JSON.stringify(old)); return {path,old,new:nw,kind,why};});
  fs.writeFileSync(dir+tid+'.fix.json',JSON.stringify({edits,notes},null,1),'utf8');
  console.log(tid,edits.length); edits.forEach(e=>console.log('  ',e.path,'|',JSON.stringify(e.old)));
}
run('t05',d=>{
  const L=d.lecture;
  const a=find(L,b=>b.text&&b.text.startsWith('Some words tell us to add.'));
  const b=find(L,b=>b.text&&b.text.startsWith('Fourteen take away a box is nine.'));
  return [
   [`lecture/${a}/text`,'Some words tell us to add. Altogether, in total, got more, and joined.','clarity','The table on screen says "got more"; bare "more" clashes with "how many more", which the same table lists under take away'],
   [`lecture/${b}/text`,'Fourteen take away a box is nine. Take nine from fourteen. The box is five.','clarity','The worked example never said what is in the box (14 − 9 = 5)'],
  ];
});
run('t17',d=>[
  ['levels/2/practice/5/hint','10 + ___ = 16','solution','Hint showed 13 (copied from the question before); Leo now has 16','10 + ___ = 13'],
  ['levels/1/practice/19/hint','Ana added 9 and 3. Can the number taken away be bigger than 9?','clarity','Old hint was not understandable for a Grade 1 child',"Is 'take away' working with a larger number?"],
  ['levels/1/practice/20/hint','Mia added 11 and 4. Can the number taken away be bigger than 11?','clarity','Old hint was not understandable for a Grade 1 child',"Is 'take away' working with a larger number?"],
]);
run('t06',d=>{
  const tip=find(d.lesson,b=>b.type==='tip'&&b.text.startsWith('Common mistake'));
  const rc=find(d.lecture,b=>b.show&&b.show.table&&b.show.table.header[0]==='Idea');
  const P=d.levels[0].practice, Q=d.levels[1].practice;
  const out=[
   [`lesson/${tip}/text`,'Common mistake: adding when you should multiply. 5 × 4 is not 9. It means 5 groups of 4: 4 + 4 + 4 + 4 + 4 = 20.','fact','The lesson reads 3 × 5 as 3 groups of 5, so 5 × 4 is 5 groups of 4, not 4 groups of 5'],
   [`lecture/${rc}/show/table/rows/3/1`,'put a zero on the end','clarity','"Add a zero" reads as + 0, which does not change a number; the lecture itself says "put a zero on the end"','add a zero'],
   ['levels/0/practice/4/hint','Count in 10s 10 times.','clarity','Swapping does not help with 10 × 10','You can swap the numbers.'],
   ['levels/0/practice/4/solution/0','10 tens make 100.','solution','"10 × 10 = 10 × 10" explained nothing'],
   ['levels/0/practice/13/hint','Count in 5s 5 times.','clarity','Swapping does not help with 5 × 5','You can swap the numbers.'],
   ['levels/0/practice/13/solution/0','5, 10, 15, 20, 25.','solution','"5 × 5 = 5 × 5" explained nothing'],
   ['levels/0/practice/9/hint','One group of 10.','language','"Count in 10s 1 times" is not correct English','Count in 10s 1 times.'],
   ['levels/0/practice/9/solution/0','1 jump of 10.','language','"1 jumps" is wrong grammar','1 jumps of 10.'],
  ];
  // division sign not yet taught in this topic: show the times fact instead
  for(const [i,txt] of [[2,'8 × 5 = 40, so the missing number is 8.'],[7,'7 × 2 = 14, so the missing number is 7.'],[9,'9 × 2 = 18, so the missing number is 9.'],[13,'3 × 5 = 15, so the missing number is 3.'],[17,'9 × 5 = 45, so the missing number is 9.']]){
    if(!Q[i].solution[0].includes('÷')) throw new Error('no div '+i);
    out.push([`levels/1/practice/${i}/solution/0`,txt,'solution','The ÷ sign is not taught in this topic; the hint says to use the times table backwards, so the solution shows the times fact']);
  }
  return out;
},['levels/2/practice/13 (Lina and Ben sweets) asks two things ("Who has more? How many more?") but takes one number (6). Left as is; a human may want to drop "Who has more?".','levels/1/practice/12 and /18 ask for double 80 and double 60 (answers 160, 120), above 100 for Grade 1. Keys are correct; left as is.']);
run('t18',d=>{
  const nw=['no','n','nope','no it is not','no he is not','no she is not','wrong','not right','false'];
  return [
   ['levels/1/practice/15/answers',nw,'answer','"not fair" is not an answer to "Is Jay right?"; removed from the accepted list'],
   ['levels/1/practice/16/answers',nw,'answer','"not fair" is not an answer to "Is Ana right?"; removed from the accepted list'],
  ];
},['levels/1/practice/15 and /16 are the same question with a different name (Jay / Ana, both about 58). Stems are unique, so left as is.']);
