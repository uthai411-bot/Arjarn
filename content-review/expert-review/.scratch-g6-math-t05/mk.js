const fs=require('fs');const dir='D:/AI/Code/ajarn-demo/content-review/expert-review/g6-math/';
function get(o,p){return p.split('/').reduce((a,k)=>a[k],o);}
function build(tid,list,notes){const t=JSON.parse(fs.readFileSync(dir+tid+'.json','utf8'));
 const edits=list.map(([path,nw,kind,why])=>{const old=get(t,path);if(old===undefined)throw new Error('no '+path);if(JSON.stringify(old)===JSON.stringify(nw))throw new Error('same '+path);return {path,old,new:nw,kind,why};});
 fs.writeFileSync(dir+tid+'.fix.json',JSON.stringify({edits,notes},null,1),'utf8');
 edits.forEach(e=>console.log(e.path,'|',JSON.stringify(e.old),'=>',JSON.stringify(e.new)));console.log(tid,edits.length);}
const t5=JSON.parse(fs.readFileSync(dir+'t05.json','utf8'));
const li=s=>'lecture/'+t5.lecture.findIndex(b=>b.text&&b.text.startsWith(s))+'/text';
const M=' as a mixed number).';
const dup='The same fraction was written twice.';
build('t05',[
[li('Negative fractions follow'),'Negative fractions follow the same rules as negative whole numbers. To add, first use a common denominator. Negative two quarters plus one quarter is negative one quarter.','fact','"Same signs make a positive" is only true for multiplying and dividing; here it sat beside an addition and contradicts the later question where two negatives add to a negative'],
[li('Multiplying and dividing: work out'),'To multiply or divide, find the sign first. Same signs make a positive. Different signs make a negative. Then do the fraction work as before.','clarity','States the sign rule where it applies (multiplying and dividing)'],
['levels/0/practice/0/solution/1','= [[13/15]].','clarity',dup],
['levels/0/practice/1/solution/1','= [[7/8]].','clarity',dup],
['levels/0/practice/3/solution/1','= [[1/10]].','clarity',dup],
['levels/0/practice/4/solution/1','= [[13/24]].','clarity',dup],
['levels/0/practice/8/solution/1','[[2/45]] is already in its simplest form.','clarity','Clearer than saying a fraction simplifies to itself'],
['levels/0/practice/15/solution/0','The denominators already match: [[7/8]] − [[1/8]] = [[6/8]].','clarity','No common denominator has to be found; the step now shows the subtraction result'],
['levels/0/practice/16/solution/1','= [[5/12]] litre.','clarity',dup],
['levels/0/practice/17/solution/1','= [[5/24]] litre.','clarity',dup],
['levels/0/practice/18/solution/1','= [[4/15]]. It is positive because [[9/15]] is bigger than [[5/15]].','clarity','Removed "simplifies to itself" and explained the sign'],
['levels/0/practice/19/solution/1','= [[5/12]]. It is positive because [[9/12]] is bigger than [[4/12]].','clarity','Removed "simplifies to itself" and explained the sign'],
['levels/1/practice/0/solution/2','The answer is [[11/12]].','clarity',dup],
['levels/1/practice/2/solution/2','The answer is [[17/24]].','clarity',dup],
['levels/1/practice/5/solution/1','= [[1/16]].','clarity',dup],
['levels/1/practice/9/solution/0','3 ÷ [[3/4]] = 3 × [[4/3]] = [[12/3]].','clarity','Shows the taught method (multiply by the reciprocal) instead of an unexplained 12/4'],
['levels/1/practice/10/solution/2','The correct answer is [[15/28]].','clarity','Last step repeated the line above'],
['levels/1/practice/11/solution',['Use the common denominator 6.','[[5/6]] + [[4/6]] = [[9/6]].','= [[3/2]] = [[1 1/2]].'],'clarity','The lowest common denominator of 6 and 3 is 6, as the lesson teaches; 18 made the numbers needlessly big and skipped the simplifying step'],
['levels/1/practice/12/solution/2','The correct answer is [[19/28]].','clarity','Last step repeated the line above'],
['levels/1/practice/14/solution/2','[[6/15]] simplifies to [[2/5]]. Answer: −[[2/5]].','clarity','The simplifying step from 6/15 to 2/5 was missing'],
['levels/2/practice/2/stem','Work out [[3 2/3]] ÷ [[3/4]].','clarity','The stem had no instruction'],
['levels/2/practice/3/solution/0','[[1/6]] ÷ [[2/3]] = [[1/6]] × [[3/2]] = [[3/12]] = [[1/4]].','clarity','Shows the flip step and the simplifying step that were skipped'],
['levels/2/practice/6/solution/0','6 ÷ [[3/4]] = 6 × [[4/3]] = [[24/3]].','clarity','Shows the taught method (multiply by the reciprocal) instead of an unexplained 24/4'],
['levels/2/practice/13/stem','Work out [[1 2/3]] ÷ [[1/3]].','clarity','The stem had no instruction'],
],['Level 4 (levels/2) questions 1, 6 and 12 write fractions as plain 3/4 instead of the [[3/4]] stacked form used everywhere else; correct, left as is.','Level 4 (levels/2) questions 8, 9 and 10 (ordering decimals, HCF/LCM, rounding) are off-topic revision items; keys are correct.']);
const mx=(a,b)=>' (or [['+b+']]'+M;
const why='The key is the improper fraction; the solution now shows it (and the working) before the mixed-number form';
build('t15',[
['check/2/solution/2','Cancel the 7s, and cancel 9 with 12 by 3: [[3/4]].','clarity','"Cancel 7s and 3" did not say which numbers are divided by 3'],
['check/3/solution/2','Cancel 10 with 5 (to 2 and 1) and 6 with 3 (to 2 and 1): 2 × 2 = 4.','clarity','The cancelling step was skipped'],
['levels/0/practice/5/hint','Dividing by 3 is the same as multiplying by [[1/3]].','clarity','"A whole number w is the fraction w/1" uses a letter and does not say what to do next'],
['levels/0/practice/6/hint','Write 3 as [[3/1]], then flip it and multiply.','clarity','"A whole number w is the fraction w/1" uses a letter and does not say what to do next'],
['levels/0/practice/7/hint','Dividing by 3 means multiplying by its reciprocal, [[1/3]].','clarity','"A whole number w is the fraction w/1" uses a letter and does not say what to do next'],
['levels/0/practice/8/solution/1','= [[32/5]]'+mx(0,'6 2/5'),'solution',why],
['levels/0/practice/9/solution/1','Cancel 6 with 3: [[2/7]] × [[5/1]] = [[10/7]]'+mx(0,'1 3/7'),'solution',why],
['levels/0/practice/10/solution/0','[[2/15]] × [[5/4]]: cancel 2 with 4 and 5 with 15 to get [[1/3]] × [[1/2]].','clarity','Names the factors that cancel'],
['levels/0/practice/11/solution/0','[[8/15]] × [[5/2]]: cancel 8 with 2 and 5 with 15 to get [[4/3]] × [[1/1]].','clarity','Names the factors that cancel'],
['levels/0/practice/11/solution/1','= [[4/3]]'+mx(0,'1 1/3'),'solution',why],
['levels/0/practice/12/solution/0','[[2/15]] × [[3/2]]: cancel the 2s, and 3 with 15, to get [[1/5]] × [[1/1]].','clarity','Names the factors that cancel'],
['levels/0/practice/13/solution/1','[[5/2]] ÷ [[1/8]] = [[5/2]] × 8 = 20.','clarity','Shows where the × 8 comes from'],
['levels/0/practice/14/solution/1','[[7/2]] ÷ [[1/5]] = [[7/2]] × 5 = [[35/2]]'+mx(0,'17 1/2'),'solution',why],
['levels/0/practice/15/solution/1','[[5/6]] ÷ [[1/3]] = [[5/6]] × 3 = [[5/2]]'+mx(0,'2 1/2'),'solution',why],
['levels/0/practice/16/solution/1','[[13/12]] ÷ [[1/3]] = [[13/12]] × 3 = [[13/4]]'+mx(0,'3 1/4'),'solution',why],
['levels/0/practice/17/solution/1','[[4/3]] ÷ [[1/2]] = [[4/3]] × 2 = [[8/3]]'+mx(0,'2 2/3'),'solution',why],
['levels/0/practice/18/solution/1','= [[28/9]] = [[3 1/9]].','clarity','Shows the improper fraction before the mixed number'],
['levels/0/practice/19/solution/1','= [[16/5]] = [[3 1/5]].','clarity','Shows the improper fraction before the mixed number'],
['levels/1/practice/3/solution/1','2 ÷ [[8/5]] = 2 × [[5/8]] = [[5/4]]'+mx(0,'1 1/4'),'solution',why],
['levels/1/practice/4/solution/1','5 ÷ [[4/3]] = 5 × [[3/4]] = [[15/4]]'+mx(0,'3 3/4'),'solution',why],
['levels/1/practice/5/solution/2','[[11/12]] ÷ [[1/4]] = [[11/12]] × 4 = [[11/3]]'+mx(0,'3 2/3'),'solution',why],
['levels/1/practice/6/solution/2','[[13/12]] ÷ [[1/2]] = [[13/12]] × 2 = [[13/6]]'+mx(0,'2 1/6'),'solution',why],
['levels/1/practice/10/solution/1','= [[9/8]] × [[8/3]] = 3.','clarity','The reciprocal step was skipped'],
['levels/1/practice/11/solution/1','= [[5/4]] × 4 = 5.','clarity','The reciprocal step was skipped'],
['levels/1/practice/12/solution/1','= [[21/4]] × [[8/7]] = 6.','clarity','The reciprocal step was skipped'],
['levels/1/practice/14/solution/1','[[15/4]] × [[2/5]] = [[3/2]]'+mx(0,'1 1/2'),'solution',why],
['levels/2/practice/0/solution/2','= [[46/15]]'+mx(0,'3 1/15'),'solution',why],
['levels/2/practice/2/stem','Arun works out [[3/8]] over [[5/8]] by flipping the TOP fraction. Which fraction did he flip? Type it like 1/2.','clarity','"Type it like 3/8" showed the answer itself as the typing example'],
['levels/2/practice/3/stem','A ribbon is 5 metres long. One strip is [[3 1/3]] metres long. How many strips long is the ribbon? (Give your answer as a fraction or mixed number.)','clarity','You cannot cut one and a half pieces; the question now asks how many strip-lengths fit, which has the keyed answer'],
['levels/2/practice/3/hint','Divide the ribbon length by the strip length.','clarity','Matches the reworded stem'],
['levels/2/practice/3/solution/1','= 5 × [[3/10]] = [[3/2]]'+mx(0,'1 1/2'),'solution',why],
['levels/2/practice/5/solution/2','[[11/4]] ÷ [[4/15]] = [[11/4]] × [[15/4]] = [[165/16]]'+mx(0,'10 5/16'),'solution',why],
['levels/2/practice/6/solution/1','= [[16/5]]'+mx(0,'3 1/5'),'solution',why],
['levels/2/practice/8/solution/2','= [[155/8]]'+mx(0,'19 3/8'),'solution',why],
['levels/2/practice/10/stem','Krit works out [[2/5]] over [[1/3]] by flipping the TOP fraction. Which fraction did he flip? Type it like 1/2.','clarity','"Type it like 2/5" showed the answer itself as the typing example'],
['levels/2/practice/13/solution/2','[[11/4]] ÷ [[1/6]] = [[11/4]] × 6 = [[33/2]]'+mx(0,'16 1/2'),'solution',why],
],['Level 4 (levels/2) question 8 is an algebra item (m + (m + 5) = 21), off-topic for complex fractions; its key (8) is correct.','Many Level 2-4 questions key an improper fraction (for example 32/5) while the stem says "simplest form"; the grader accepts the mixed number too, so the keys were left. A human may want the stems to say "improper fraction or mixed number".','Level 4 word questions 3 and 11 ask the child to type the flipped fraction; only the exact string (3/8, 2/5) is accepted.','check/2, check/3 and several Level 2-4 questions with brackets have no stacked figure; the stem text describes the fraction fully, so they are answerable.']);
