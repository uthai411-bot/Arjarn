import fs from 'fs';
const dir = 'D:/AI/Code/ajarn-demo/content-review/expert-review/g3-ai/';
function qpath(t, id) {
  for (const k of ['practice','check']) { const i = (t[k]||[]).findIndex(q=>q.id===id); if (i>=0) return `${k}/${i}`; }
  for (let l=0;l<t.levels.length;l++){ const i=t.levels[l].practice.findIndex(q=>q.id===id); if(i>=0) return `levels/${l}/practice/${i}`; }
  throw new Error('no id '+id);
}
function beat(t, arrPath, start) {
  const arr = arrPath.split('/').reduce((o,k)=>o[k], t);
  const idx = arr.map((b,i)=>[b,i]).filter(([b])=> (b.ask||b.text||'').startsWith(start));
  if (idx.length!==1) throw new Error('beat match '+idx.length+' for '+start);
  return `${arrPath}/${idx[0][1]}`;
}
function get(t,p){ return p.split('/').reduce((o,k)=>{ if(o===undefined||!(k in o)) throw new Error('bad path '+p); return o[k];}, t); }
export function build(tid, specs, notes) {
  const t = JSON.parse(fs.readFileSync(dir+tid+'.json','utf8'));
  const edits = specs.map(([loc, sub, nw, kind, why])=>{
    let base;
    if (loc.startsWith('#')) base = qpath(t, tid+'-'+loc.slice(1));
    else if (loc.includes('?')) { const [a,s]=loc.split('?'); base = beat(t,a,s); }
    else base = loc;
    const path = sub ? base+'/'+sub : base;
    const old = get(t,path);
    if (JSON.stringify(old)===JSON.stringify(nw)) throw new Error('no change '+path);
    if (typeof old !== typeof nw) throw new Error('type '+path);
    return {path, old, new: nw, kind, why};
  });
  const paths = edits.map(e=>e.path); if (new Set(paths).size!==paths.length) throw new Error('dup path');
  fs.writeFileSync(dir+tid+'.fix.json', JSON.stringify({edits, notes}, null, 1), 'utf8');
  const c={}; edits.forEach(e=>c[e.kind]=(c[e.kind]||0)+1); console.log(tid, edits.length, JSON.stringify(c));
}
