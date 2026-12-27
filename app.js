const get = id => document.getElementById(id);
const query=get('query'), state=get('state'), statusFilter=get('status');
const list=get('list'), index=prepare(companies);
const pageSize=12;
let page=1, matches=[];

for (const filter of [state,statusFilter]) {
  const values=new Set(companies.map(row=>row[filter.id]));
  for (const value of [...values].sort()) filter.add(new Option(value,value));
  filter.onchange=refresh;
}

function element(tag, text, className='') {
  const el=document.createElement(tag);
  el.textContent=text;
  el.className=className;
  return el;
}

function result({row,score,source}) {
  const details=document.createElement('details');
  const summary=element('summary','','grid');
  const info=element('span','','identity');
  const initials=row.name.split(' ').slice(0,2).map(w=>w[0]).join('');
  const icon=element('span',initials,'icon tone'+(Number(row.company_number.slice(-3))%4));
  icon.setAttribute('aria-hidden','true');
  const title=element('span','');
  title.append(element('b',row.name),element('code',row.company_number));
  if (source==='former') title.append(element('small','Formerly '+row.old_name));
  if (score>=10) title.append(element('small',source==='number'?'Similar CIN · verify digits':'Similar spelling','approx'));
  info.append(icon,title);
  const date=new Date(row.incorporated+'T00:00:00Z').toLocaleDateString('en-GB',
    {day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'});
  summary.append(info,element('span',row.state,'location'),element('time',date),
    element('span',row.status,'badge '+row.status.split(' ')[0]));
  const extra=element('div','','extra');
  const amount=Number(row.paid_up_capital_inr).toLocaleString('en-IN');
  for (const [label,value] of [['Former name',row.old_name||'None listed'],['Paid-up capital','₹'+amount]]) {
    const field=element('div',label);
    field.append(element('b',value));
    extra.append(field);
  }
  const copy=element('button','Copy CIN');
  copy.onclick=async()=>{
    try {
      await navigator.clipboard.writeText(row.company_number);
      copy.textContent='Copied';
      setTimeout(()=>copy.textContent='Copy CIN',1800);
    } catch {
      const range=document.createRange();
      range.selectNodeContents(title.querySelector('code'));
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      copy.textContent='CIN selected · copy manually';
    }
  };
  extra.append(copy);
  details.append(summary,extra);
  return details;
}

function render() {
  list.replaceChildren();
  const total=matches.length;
  get('count').textContent=total.toLocaleString('en-IN')+(total===1?' company':' companies');
  document.querySelector('.headings').hidden=!total;
  document.querySelector('nav').hidden=total<=pageSize;
  if (!total) {
    const empty=element('div','','empty');
    const filtered=state.value||statusFilter.value;
    const long=query.value.length>120;
    empty.append(element('h3',long?'Search is too long':'No matching companies'),
      element('p',long?'Use 120 characters or fewer. Try the most distinctive words.':
        'Check the spelling or try part of a name or CIN.'+(filtered?' You can also remove the filters.':'')));
    const retry=element('button',filtered&&!long?'Clear filters':'Clear search');
    retry.onclick=filtered&&!long?()=>{state.value=statusFilter.value='';refresh();}:clearQuery;
    empty.append(retry);
    list.append(empty);
    return;
  }
  const start=(page-1)*pageSize;
  for (const match of matches.slice(start,start+pageSize)) list.append(result(match));
  get('page').textContent='Page '+page+' of '+Math.ceil(total/pageSize);
  get('prev').disabled=page===1;
  get('next').disabled=start+pageSize>=total;
}

function refresh() {
  page=1;
  get('clear').hidden=!query.value;
  get('reset').hidden=!(query.value||state.value||statusFilter.value);
  matches=search(index,query.value,state.value,statusFilter.value);
  render();
}
function clearQuery() {
  query.value='';
  refresh();
  query.focus();
}
get('clear').onclick=clearQuery;
get('reset').onclick=()=>{state.value=statusFilter.value='';clearQuery();};
query.oninput=refresh;
query.onkeydown=e=>{if(e.key==='Escape') clearQuery();};
document.querySelector('form').onsubmit=e=>{
  e.preventDefault();
  refresh();
  get('count').scrollIntoView({block:'nearest'});
};
for (const btn of document.querySelectorAll('.examples button')) {
  btn.onclick=()=>{query.value=btn.textContent;state.value=statusFilter.value='';refresh();};
}
for (const step of [-1,1]) {
  get(step===1?'next':'prev').onclick=()=>{
    page+=step;
    render();
    get('count').tabIndex=-1;
    get('count').focus();
    get('count').scrollIntoView({block:'start'});
  };
}
refresh();
