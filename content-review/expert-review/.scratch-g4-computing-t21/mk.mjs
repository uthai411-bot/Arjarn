import fs from 'fs';
const dir='D:/AI/Code/ajarn-demo/content-review/expert-review/g4-computing/';
function mk(tid, edits, notes){
  const d=JSON.parse(fs.readFileSync(dir+tid+'.json','utf8'));
  const out=edits.map(([path,nw,kind,why,expect])=>{
    let o=d; for(const p of path.split('/')) o=o[p];
    if(o===undefined) throw new Error('bad path '+path);
    if(expect && !JSON.stringify(o).includes(expect)) throw new Error('unexpected old at '+path+': '+JSON.stringify(o));
    return {path,old:o,new:nw,kind,why};
  });
  fs.writeFileSync(dir+tid+'.fix.json',JSON.stringify({edits:out,notes},null,1),'utf8');
}
mk('t21',[
 ['lesson/3/steps/0','A deaf viewer cannot hear the sound of a video. Add captions.','clarity','"A video has no sound for a deaf viewer" is confusing; the video has sound, the viewer cannot hear it','no sound for a deaf'],
 ['lesson/7/steps/2','Mali wants to make the photo brighter and put it on a poster that will be sold at the school fair. CC BY allows changes and selling, as long as she gives credit.','clarity','"a poster for the school fair that will be sold" reads as if the fair is sold','school fair that will be sold'],
 ['levels/0/practice/1/options/1','Alt text on pictures','answer','A screen reader also reads text aloud, so it was a second defensible answer next to "Text read aloud"','A screen reader'],
 ['levels/0/practice/7/options/0','Written transcripts of videos','answer','A screen reader is also a correct help for someone who cannot see a picture; only alt text should be right','A screen reader'],
 ['levels/0/practice/18/solution/0','CC BY-ND allows selling, as long as the picture is not changed and the creator is credited.','solution','Solution gave no reason; ND forbids changes, not selling','allows this'],
 ['levels/1/practice/15/solution/0','CC BY-ND allows selling, as long as the picture is not changed and the creator is credited.','solution','Solution gave no reason; ND forbids changes, not selling','allows this'],
 ['levels/2/practice/6/stem','Before filming a video, Mali draws each shot in a row of boxes. This plan made of drawings is called a ___.','clarity','The stem already contained the answer word "storyboard"','video storyboard'],
 ['levels/2/practice/6/hint','Its name joins the words story and board.','solution','Old hint repeated the new stem; this one helps without stating the whole word','plan made of drawings'],
],[
 'L2-L4 yes/no licence questions treat selling a poster "to raise money" as commercial use under NC. That is the safe school answer; in real life a charity fundraiser can be a grey area.',
 'Level 4 questions p5 (bitmap), p6 (spreadsheet SUM) and p7 (storyboard) are revision of earlier topics but only p8 is labelled "(Earlier topic)".'
]);
mk('t13',[
 ['levels/2/practice/10/stem','Search: Age = 9 AND Books read > 10 gives 2 records. Emma is 9 but has read only 4 books, so that search leaves her out. If AND is changed to OR, will the result be the same, fewer or more records? Type same, fewer or more.','clarity','With no table the answer could be "same"; the stem now gives a record that only the OR search finds','gives 2 records'],
 ['levels/2/practice/10/solution',['OR needs only one test to be true.','Emma is 9, so the OR search finds her as well as the 2 records.','The answer is more.'],'solution','Old solution said "the same or more" and then "more" without a reason','same or more'],
 ['levels/1/practice/15/hint','A database is an organised collection of ___.','solution','"It is plural in some books" does not help a Grade 4 child find the word','plural'],
 ['lecture/29/text','Win and Ton are 9. Nok and Mali have red. Four records. Only Fah is left out, because she is 8 and has blue.','clarity','"she is 8 and blue" / "Nok and Mali are red" describes the children, not their Colour field','8 and blue'],
],[
 'practice p3 and levels[0] p1 have the same stem apart from bold marks ("The Reading Club database is sorted by Books read, descending. Whose name is first?") but show different tables (answers Chai and Lek). Later levels also reuse the club names with different tables. Consider renaming one club.',
 'Word answers such as "Chai" and "Emma" (practice p3, check c1) list only the capitalised form, while level questions list both cases; fine if the marker ignores case.'
]);
