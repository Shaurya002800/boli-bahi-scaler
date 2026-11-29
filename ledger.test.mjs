import test from 'node:test';
import assert from 'node:assert/strict';
import {parseCommand} from './ledger.mjs';
for (const [text,paise,mode] of [
  ['Tea forty rupees cash',4000,'cash'],
  ['rice twenty five rupees UPI',2500,'upi'],
  ['चाय ४० रुपये नकद',4000,'cash'],
  ['दाल पचास रुपये यूपीआई',5000,'upi'],
  ['soap 12.50 cash',1250,'cash']
]) test(text, () => {
  const sale = parseCommand(text);
  assert.equal(sale.paise,paise);
  assert.equal(sale.mode, mode);
});
for (const text of ['tea 20 30 cash','tea cash','tea -5 cash','tea 10 cash upi','tea 0 cash'])
  test('Reject '+text,() => assert.throws(() => parseCommand(text)));
test('Hindi confirmation',() => assert.equal(parseCommand('जमा करो').action,'save'));
