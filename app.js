import {parseCommand, localDay, money} from './ledger.mjs';
const el = id => document.getElementById(id);
const prefix = 'bolibahi.sale.';
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let draft = null;
let listening = false;
const status = message => { el('status').textContent = message; };
function daybook() {
  const rows = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key?.startsWith(prefix)) continue;
    try {
      const row = JSON.parse(localStorage.getItem(key));
      if (row.day === localDay() && Number.isSafeInteger(row.paise) &&
          row.paise > 0 && ['cash','upi'].includes(row.mode)) rows.push(row);
    } catch { /* Ignore a damaged entry while keeping the rest readable. */ }
  }
  return rows.sort((a,b) => b.time - a.time);
}
function refresh() {
  const rows = daybook();
  const sum = method => rows.filter(r => r.mode === method).reduce((n,r) => n+r.paise,0);
  const cash = sum('cash');
  const upi = sum('upi');
  el('date').textContent = new Date().toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'});
  el('total').textContent = money(cash + upi);
  el('count').textContent = rows.length + (rows.length === 1 ? ' entry' : ' entries');
  el('split').textContent = 'Cash ' + money(cash) + '  ·  UPI ' + money(upi);
  el('list').replaceChildren();
  for (const row of rows) {
    const li = document.createElement('li');
    const item = document.createElement('strong');
    item.textContent = row.item;
    const value = document.createElement('span');
    value.textContent = row.mode.toUpperCase() + ' · ' + money(row.paise);
    li.append(item,value);
    el('list').append(li);
  }
  el('hint').textContent = rows.length ? 'Saved in this browser on this device.' : 'No sales recorded on this device today.';
}
function review(sale) {
  draft = sale;
  el('draft').hidden = !sale;
  el('empty').hidden = Boolean(sale);
  if (sale) {
    el('item').textContent = sale.item;
    el('amount').textContent = money(sale.paise);
    el('mode').textContent = sale.mode.toUpperCase();
  }
}
function run(text) {
  try {
    const cmd = parseCommand(text);
    if (cmd.action === 'discard') {
      review(null);
      status('Slip discarded.');
    } else if (cmd.action === 'save') {
      if (!draft) return status('Record a sale first.');
      const now = new Date();
      const row = {...draft, time:now.getTime(), day:localDay(now)};
      localStorage.setItem(prefix + crypto.randomUUID(), JSON.stringify(row));
      review(null);
      refresh();
      status('Saved. You can speak the next sale.');
    } else {
      review(cmd);
      status('Check the slip. Say “save” to record it, or repeat the sale to change it.');
    }
    el('words').value = '';
  } catch (error) {
    if (error instanceof Error && error.name === 'Error') review(null);
    status(error.message);
  }
}
el('command').addEventListener('submit', event => {
  event.preventDefault();
  run(el('words').value);
});
el('save').onclick = () => run('save');
el('discard').onclick = () => run('cancel');
let voice;
el('listen').onclick = () => {
  if (!Recognition) {
    status('Voice recognition is unavailable here. Dictate with Wispr Flow in the transcript field or type a command.');
    el('words').focus();
    return;
  }
  if (listening) { voice.stop(); return; }
  voice = new Recognition();
  voice.lang = el('language').value;
  voice.continuous = true;
  voice.interimResults = false;
  voice.onstart = () => {
    listening = true;
    el('listen').textContent = '■  Stop listening';
    status('Listening. Speak one sale, pause, then say “save” after checking the slip.');
  };
  voice.onresult = event => {
    for (let i = event.resultIndex; i < event.results.length; i++) {
      if (event.results[i].isFinal) run(event.results[i][0].transcript);
    }
  };
  voice.onerror = event => status('Microphone: ' + event.error + '. You can retry or use the transcript field.');
  voice.onend = () => {
    listening = false;
    el('listen').textContent = '●  Speak a sale';
  };
  try { voice.start(); } catch { status('Could not start the microphone. Retry or enter a transcript.'); }
};
window.addEventListener('storage', refresh);
window.addEventListener('focus', refresh);
try { refresh(); } catch { status('Browser storage is unavailable. Enable local storage to save sales.'); }

function exportDaybook() {
  const rows = daybook();
  if (rows.length === 0) {
    status('Record a sale before downloading the daybook.');
    return;
  }
  // Keep user-provided names as literal text when opened in a spreadsheet.
  function cell(value) {
    const text = String(value);
    const safe = /^\s*[=+@-]/.test(text) ? "'" + text : text;
    return '"' + safe.replaceAll('"','""') + '"';
  }
  const columns = ['Local time','Item','Payment','Rupees'];
  const records = rows.map(row => [
    new Date(row.time).toLocaleTimeString('en-IN'),
    row.item,
    row.mode,
    (row.paise / 100).toFixed(2)
  ]);
  const csv = [columns, ...records].map(row => row.map(cell).join(',')).join('\r\n');
  const file = new Blob(['\ufeff',csv], {type:'text/csv;charset=utf-8'});
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'boli-bahi-' + localDay() + '.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
el('export').addEventListener('click', exportDaybook);
