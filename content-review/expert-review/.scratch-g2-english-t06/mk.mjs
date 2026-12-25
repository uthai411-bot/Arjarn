import fs from 'fs';
const dir='D:/AI/Code/ajarn-demo/content-review/expert-review/g2-english/';
const get=(o,p)=>p.split('/').reduce((a,k)=>a[Array.isArray(a)?+k:k],o);
const all={
t06:{edits:[
 ['lesson/1/table/rows/2/0','tells why','tells why or the result','clarity','So gives the result, not the reason; the tip below says so too','tells why'],
 ['teach/16/no','We do not know yet. Which word means maybe?','We do not know yet. Which word tells what might happen?','clarity','If does not mean maybe; the lesson says if tells what might happen','maybe'],
 ['levels/0/practice/19/options/0','after','so','answer','"after she heard thunder" is also a correct sentence, so two options were right; "so" is clearly wrong here','after'],
 ['levels/1/practice/6/stem',null,'Which conjunction joins an **opposite** idea?','clarity','A conjunction does not mean the opposite idea; it joins one','opposite'],
 ['levels/1/practice/14/stem',null,'Which sentence uses **but** to show something unexpected?','clarity','"It was sunny, but I wore a hat" is also grammatical; the stem now asks for the unexpected idea the key relies on','but'],
 ['levels/1/practice/15/options/0','after','so','answer','"I was late after the bus broke down" is also correct; "so" is clearly wrong here','after'],
 ['levels/1/practice/21/answers',null,['until','Until','till'],'answer','till is a correct word with the same meaning','until'],
 ['levels/2/practice/10/answers',null,['while','as'],'answer','"Mali sang as Ton danced" is also correct for at the same time','while'],
 ['levels/2/practice/13/answers',null,['but','yet','although','though'],'answer','yet, although and though also correctly join two ideas that do not agree','but'],
 ['levels/2/practice/17/options/2','until','because','answer','"You cannot ride until you are tall enough" is also a correct sentence, so two options were right','until'],
],notes:['levels/2/practice/18 (Wait here ___ the bell rings): "unless" is grammatical though clearly weaker than "until"; left as is.','practice/4 and levels/2/practice/15 are near-duplicate comma questions (After we ate, we played); stems differ so left.']},
t07:{edits:[
 ['lesson/12/text',null,'Go further: try to use one time word, one place word and one cause word in the same short story. First, we walked to the park. Then it rained. Therefore, we hid under a tree.','fact','The model used therefore mid-sentence after a comma, which the tip just above calls a mistake','therefore we hid'],
 ['levels/0/practice/4/stem',null,'Which word tells **where**?','clarity','A word does not mean where; it tells where','means'],
 ['levels/0/practice/5/stem',null,'The match was cancelled ___ the rain. (because of / soon)','answer','"during the rain" is also a correct sentence, so both offered words fitted','during'],
 ['levels/0/practice/7/stem',null,'Which word shows a **result**?','clarity','Therefore shows the result, not the reason; the solution already says result','why'],
 ['levels/0/practice/7/hint',null,'It means the same as so.','clarity','Hint matched to the corrected stem','reason'],
 ['levels/0/practice/10/options/2','after','soon','answer','"We got wet after the rain" is also a correct sentence; soon cannot fit','after'],
 ['levels/1/practice/4/stem',null,'Put in order. Which comes **last**?\nFinally we ate. First we washed. Next we sat.','clarity','The lesson teaches First, Then, Next, Finally, so Then before Next made the last step unclear; Finally marks it clearly','Then we ate'],
 ['levels/1/practice/4/options/2','Then we ate.','Finally we ate.','clarity','Matches the corrected stem','Then'],
 ['levels/1/practice/4/hint',null,'First is first. Which word means at the end?','solution','Old hint gave the answer away and relied on Then being last','Then'],
 ['levels/1/practice/4/solution',null,['The order is: First, Next, Finally.','Finally we ate comes last.'],'solution','Matches the corrected stem and option','Then'],
 ['levels/1/practice/10/stem',null,'The bridge was closed ___ the flood. (because of / then)','answer','"during the flood" is also a correct sentence, so both offered words fitted','during'],
],notes:['lesson think block and t08 think block say "Tell the teacher"; a child learning alone has no teacher to tell (wording left).']},
t31:{edits:[
 ['practice/7/solution/1',null,'The moon shone is simple. Dad cooked, and I helped is compound.','solution','Position words were wrong: the first option is the complex answer, not the simple one','first is simple'],
 ['check/4/options/1','stayed inside','the storm passed','answer','"stayed inside" has no doer, so it also could not stand alone; now only one option is right','stayed'],
 ['levels/0/practice/19/solution/2',null,'Kim sang while Ben played has two clauses.','solution','Said the first option; the two-clause sentence is the second','first'],
 ['levels/1/practice/1/solution/1',null,'After we ate lunch, we played starts with a subordinate clause, so it is complex.','solution','Pointed at the wrong option position','second sentence'],
 ['levels/1/practice/1/solution/2',null,'The answer is We ate lunch, and then we played.','solution','Said the first; the keyed answer is the third option','first'],
 ['levels/1/practice/4/solution/1',null,'Although it was raining, we went to the park has a main clause.','solution','Said the first one; the keyed answer is the third option','first'],
 ['levels/1/practice/16/solution/1',null,'Mali smiled, and she clapped has two main clauses.','solution','Said the third; the two-main-clause sentence is the second option','third'],
 ['levels/1/practice/16/solution/2',null,'The answer is Mali smiled because she won.','solution','Said the first; the keyed answer is the third option','first'],
 ['levels/2/practice/5/solution/1',null,'Pip was brave although he was small is complex too, but it starts with the main clause.','solution','Said the third; that describes the second option','third'],
 ['levels/2/practice/7/solution/1',null,'Until and although each start a subordinate clause.','solution','The sentence has until and although, not because','Because'],
 ['levels/2/practice/18/solution/2',null,'So the answer is Ben ran, and Mia walked because she was tired.','solution','Said the first; the keyed answer is the second option','first'],
],notes:['The lesson glosses "if" as "maybe" (lesson example, lecture table, levels/1/practice/14 stem). "If" really shows a condition (something that might happen); left as is because it is used consistently, but a human may prefer "what might happen".']},
t08:{edits:[
 ['lecture/15/yes',null,'Yes. After has, we use gone.','language','The sentence in the question uses has (Dad has gone), not have','After have'],
 ['levels/1/practice/4/hint',null,'Look for has/have + a past participle.','clarity','"a past part" is not a term the lesson teaches','past part'],
 ['levels/1/practice/18/hint',null,'Has + a past participle.','clarity','"a past part" is not a term the lesson teaches','past part'],
],notes:[]},
};
for(const [tid,f] of Object.entries(all)){
 const j=JSON.parse(fs.readFileSync(dir+tid+'.json','utf8'));
 const edits=f.edits.map(([path,old,nw,kind,why,exp])=>{
  const cur=get(j,path);
  if(cur===undefined) throw new Error(tid+' bad path '+path);
  if(old!==null && JSON.stringify(old)!==JSON.stringify(cur)) throw new Error(tid+' old mismatch '+path+' :: '+JSON.stringify(cur));
  if(!JSON.stringify(cur).includes(exp)) throw new Error(tid+' expect fail '+path+' :: '+JSON.stringify(cur));
  console.log(tid,path,'|',JSON.stringify(cur),'=>',JSON.stringify(nw));
  return {path,old:cur,new:nw,kind,why};
 });
 fs.writeFileSync(dir+tid+'.fix.json',JSON.stringify({edits,notes:f.notes},null,1),'utf8');
}
