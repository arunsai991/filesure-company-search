const normalize = text => text.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
  .replace(/\bpvt\b/g,'private').replace(/\bltd\b/g,'limited');
const compact = text => text.replaceAll(' ', '');

function prepare(rows) {
  return rows.map(row => ({
    row, current: normalize(row.name), former: normalize(row.old_name),
    id: compact(normalize(row.company_number))
  })).sort((a,b) => a.current.localeCompare(b.current) || a.id.localeCompare(b.id));
}

// Optimal string alignment distance, including adjacent transpositions.
function distance(a,b) {
  let prev = Array.from({length:b.length+1}, (_,i)=>i), older;
  for(let i=1;i<=a.length;i++) {
    const next=[i];
    for(let j=1;j<=b.length;j++) {
      next[j]=Math.min(prev[j]+1,next[j-1]+1,prev[j-1]+Number(a[i-1]!==b[j-1]));
      if(i>1 && j>1 && a[i-1]===b[j-2] && a[i-2]===b[j-1])
        next[j]=Math.min(next[j],older[j-2]+1);
    }
    older=prev;
    prev=next;
  }
  return prev[b.length];
}

function nameScore(name,q,key) {
  if(!name) return Infinity;
  if(compact(name)===key) return 0;
  if(compact(name).startsWith(key)) return 2;
  if(compact(name).includes(key)) return 4;
  const words=name.split(' ');
  let errors=0;
  for(const part of q.split(' ')) {
    // Consume each matched word once, even for repeated query terms.
    const exact=words.findIndex(w=>w.startsWith(part));
    if(exact>=0) {
      words.splice(exact,1);
      continue;
    }
    const limit=part.length>=7 ? 2 : part.length>=3 ? 1 : 0;
    const costs=words.map(w=>Math.abs(w.length-part.length)>limit ? Infinity : distance(part,w));
    const best=Math.min(...costs);
    if(best>limit) return Infinity;
    words.splice(costs.indexOf(best),1);
    errors+=best;
  }
  return errors ? 10+errors : 6;
}

function search(index,input,state='',status='') {
  if(input.length>120) return [];
  const q=normalize(input), key=compact(q);
  if((input.trim() && !key)) return [];
  const matches=[];
  for(const {row,current,former,id} of index) {
    if((state && row.state!==state)||(status && row.status!==status)) continue;
    let score=0, source='';
    if(key) {
      if(id.includes(key) && (/\d/.test(key)||key.length>=3)) {
        score=id===key ? -1 : 3;
      } else if(/\d/.test(key)) {
        if(Math.abs(id.length-key.length)>1 || distance(id,key)>1) continue;
        score=11;
        source='number';
      } else {
        const a=nameScore(current,q,key), b=nameScore(former,q,key);
        score=Math.min(a,b+1);
        if(!Number.isFinite(score)) continue;
        if(b<a) source='former';
      }
    }
    matches.push({row,score,source});
  }
  return matches.sort((a,b)=>a.score-b.score);
}
if(typeof module!=='undefined') module.exports={prepare,search};
