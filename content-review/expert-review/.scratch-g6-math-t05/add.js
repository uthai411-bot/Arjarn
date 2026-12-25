const fs=require('fs');const dir='D:/AI/Code/ajarn-demo/content-review/expert-review/g6-math/';
const t=JSON.parse(fs.readFileSync(dir+'t15.json','utf8'));const f=JSON.parse(fs.readFileSync(dir+'t15.fix.json','utf8'));
const i=t.lecture.findIndex(b=>b.ask&&b.ask.startsWith('Eleven twelfths'));
f.edits.push({path:'lecture/'+i+'/ask',old:t.lecture[i].ask,new:'Eleven twelfths of a litre is poured into glasses that each hold one third of a litre. How many glasses does it fill?',kind:'clarity',why:'"Poured equally" suggests sharing between a given number of glasses; the question is how many one-third-litre glasses the juice fills (two and three quarters)'});
fs.writeFileSync(dir+'t15.fix.json',JSON.stringify(f,null,1),'utf8');
const c=x=>{const g=JSON.parse(fs.readFileSync(dir+x+'.fix.json','utf8'));const k={};g.edits.forEach(e=>k[e.kind]=(k[e.kind]||0)+1);console.log(x,g.edits.length,k)};c('t05');c('t15');
