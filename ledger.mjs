const digits = '०१२३४५६७८९';
const small = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6,
  seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
  eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40,
  fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
  बीस: 20, तीस: 30, चालीस: 40, पचास: 50, साठ: 60, सत्तर: 70,
  अस्सी: 80, नब्बे: 90, सौ: 100, दस: 10
};
export function parseCommand(raw) {
  const text = raw.trim().toLowerCase()
    .replace(/[०-९]/g, c => String(digits.indexOf(c)))
    .replace(/[।!?.,]+$/u, '').trim();
  if (['save','confirm','जमा करो','सेव'].includes(text)) return {action:'save'};
  if (['cancel','discard','रद्द करो'].includes(text)) return {action:'discard'};
  const normalized = text.replace(/यू\s*पी\s*आई|यूपीआई|u[ .]*p[ .]*i/g,' upi ')
    .replace(/नकद|कैश/g,' cash ').replace(/₹/g,' ');
  const tokens = normalized.trim().split(/\s+/u);
  const methods = tokens.filter(t => ['upi','cash'].includes(t));
  if (methods.length !== 1) throw Error('Say one payment method, cash or UPI.');
  const parts = tokens.filter(t => t !== methods[0] && !['rupees','rupee','रुपये','रुपए','रुपया','rs'].includes(t));
  const numeric = t => /^\d+(?:\.\d{1,2})?$/.test(t) || Object.hasOwn(small,t);
  const start = parts.findIndex(numeric);
  if (start < 1) throw Error('Say the item first, followed by its price.');
  const item = parts.slice(0,start).join(' ');
  if (/\d|[+−-]/u.test(item)) throw Error('Use one item name and one positive price.');
  const tail = parts.slice(start);
  let price;
  if (tail.length === 1 && numeric(tail[0])) price = small[tail[0]] ?? Number(tail[0]);
  else if (tail.length === 2 && small[tail[0]] >= 20 && small[tail[0]] <= 90 &&
           small[tail[0]] % 10 === 0 && small[tail[1]] >= 1 && small[tail[1]] <= 9)
    price = small[tail[0]] + small[tail[1]];
  else throw Error('I heard an unclear price. Try “Tea 40 rupees cash”.');
  if (!(price > 0 && price <= 100000)) throw Error('Enter an amount above zero and up to ₹1,00,000.');
  return {action:'sale', item, paise:Math.round(price * 100), mode:methods[0]};
}
export function localDay(date = new Date()) {
  return [date.getFullYear(),date.getMonth()+1,date.getDate()].join('-');
}
export const money = paise => new Intl.NumberFormat('en-IN',{
  style:'currency', currency:'INR', minimumFractionDigits:paise % 100 ? 2 : 0
}).format(paise / 100);
