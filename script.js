const KEY = 'ledger.v1';
let rows = load();

const $in = document.getElementById('in');
const $out = document.getElementById('out');
const $net = document.getElementById('net');
const $list = document.getElementById('list');

function load(){ try{ return JSON.parse(localStorage.getItem(KEY)) || []; }catch{ return []; } }
function save(){ localStorage.setItem(KEY, JSON.stringify(rows)); }
function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,6); }
function fmt(n){ return n.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2}); }

function render(){
  let i=0,o=0;
  rows.forEach(r => r.kind==='in' ? i+=r.amount : o+=r.amount);
  $in.textContent = fmt(i);
  $out.textContent = fmt(o);
  $net.textContent = fmt(i-o);
  $list.innerHTML = '';
  rows.slice().reverse().forEach(r => {
    const li = document.createElement('li');
    li.innerHTML = `
      <div class="note">${escape(r.note)}</div>
      <div class="amt ${r.kind}">${r.kind==='in'?'+':'−'}${fmt(r.amount)}</div>
      <button class="x" data-id="${r.id}">×</button>`;
    $list.appendChild(li);
  });
}
function escape(s){return s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));}

document.getElementById('add').onsubmit = e => {
  e.preventDefault();
  const f = new FormData(e.target);
  rows.push({
    id: uid(),
    note: f.get('note').trim(),
    amount: parseFloat(f.get('amount')),
    kind: f.get('kind'),
    at: Date.now()
  });
  save(); render(); e.target.reset();
};
$list.onclick = e => {
  const id = e.target.dataset.id; if(!id) return;
  rows = rows.filter(r=>r.id!==id); save(); render();
};
document.getElementById('clear').onclick = () => {
  if(!confirm('Delete all entries?')) return;
  rows = []; save(); render();
};
document.getElementById('export').onclick = () => {
  const csv = 'date,note,kind,amount\n' +
    rows.map(r => [new Date(r.at).toISOString(), r.note, r.kind, r.amount]
      .map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], {type:'text/csv'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'ledger.csv'; a.click();
};
render();