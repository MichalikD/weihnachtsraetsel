import {test} from 'node:test';
import assert from 'node:assert/strict';
import {accepts,PUZZLES,INVENTORY,BRANCHES,MORSE} from './puzzles.js';
test('Quersumme stimmt mit Inventar überein',()=>{let sum=[...INVENTORY.matchAll(/\d/g)].reduce((s,x)=>s+Number(x[0]),0);assert.equal(sum,35);assert(accepts('sum',sum));});
test('Kaprekar-Folge endet bei 6174',()=>{let n=3535;for(let i=0;i<8;i++){let d=String(n).padStart(4,'0').split('').sort();n=Number([...d].reverse().join(''))-Number(d.join(''));}assert.equal(n,6174);assert(accepts('kaprekar','17.01.1905'));});
test('Logikrätsel hat genau eine Reihenfolge',()=>{const perm=s=>s.length===0?['']:[...s].flatMap(c=>perm(s.replace(c,'')).map(p=>c+p));const valid=perm('ABCD').filter(s=>s[0]!=='A'&&s.indexOf('B')<s.indexOf('C')&&s.indexOf('D')===s.indexOf('A')+1&&s[3]!=='C');assert.deepEqual(valid,['BCAD']);assert(accepts('c',valid[0]));});
test('Morsefolge und Fragmente stimmen',()=>{assert.equal(MORSE.map(x=>({'..-.':'F','.-.':'R','---':'O','...':'S','-':'T'})[x]).join(''),'FROST');assert(accepts('d','frost'));assert(accepts('combine',BRANCHES.map(id=>PUZZLES[id].fragment.slice(-1)).join('')));});
test('Letztes Akrostichon und falsche Antworten',()=>{const pre=PUZZLES.last.text.match(/<pre>(.*?)<\/pre>/s)[1];assert(accepts('last',pre.split('\n').map(l=>l[0]).join('')));for(const id of Object.keys(PUZZLES))assert(!accepts(id,'falsch'));});
