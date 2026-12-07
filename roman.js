// 로마숫자 변환 — 확인일 2026-12-08. 표기 규칙은 해마다 바뀌지 않는다.
// 표준형: 1~3999, 뺄셈은 IV·IX·XL·XC·CD·CM 여섯 쌍만, 같은 글자는 최대 3번(I·X·C·M), V·L·D는 반복 안 함.
var VALS = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
var ONE = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
var STD = /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/;
// 유니코드 한 글자 로마숫자(Number Forms, U+2160~U+217F)
var GLYPH = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'L', 'C', 'D', 'M'];

function toRoman(n) {
  if (!(Number.isInteger(n) && n >= 1 && n <= 3999)) return null;
  var s = '';
  VALS.forEach(function (p) { while (n >= p[0]) { s += p[1]; n -= p[0]; } });
  return s;
}
// 1~12는 한 글자 유니코드(Ⅰ~Ⅻ), 그 밖은 null. small이면 소문자형(ⅰ~ⅻ)
function toGlyph(n, small) { return Number.isInteger(n) && n >= 1 && n <= 12 ? String.fromCharCode((small ? 0x2170 : 0x2160) + n - 1) : null; }
// 입력 글을 대문자 라틴 글자로: 유니코드 한 글자 로마숫자도 풀어 쓴다
function normalize(s) {
  return String(s).replace(/[Ⅰ-ⅿ]/g, function (c) { return GLYPH[(c.charCodeAt(0) - 0x2160) % 16]; }).replace(/[\s.]/g, '').toUpperCase();
}
// 로마숫자 → 숫자. 표준형이 아니어도(IIII, IC 등) 큰 글자 앞의 작은 글자는 빼는 관례로 읽고 standard=false로 알린다
function fromRoman(s) {
  var r = normalize(s);
  if (!r || !/^[IVXLCDM]+$/.test(r)) return null;
  var v = 0;
  for (var i = 0; i < r.length; i++) { var a = ONE[r[i]], b = ONE[r[i + 1]] || 0; v += a < b ? -a : a; }
  if (v < 1) return null;
  return { value: v, text: r, standard: STD.test(r), fix: toRoman(v) };
}
// 풀이: 2027 → [["M",1000],["M",1000],["XX",20]...] 자리별 조각
function explain(n) {
  var out = [];
  VALS.forEach(function (p) { while (n >= p[0]) { out.push(p); n -= p[0]; } });
  return out;
}
if (typeof module !== 'undefined') module.exports = { toRoman: toRoman, fromRoman: fromRoman, toGlyph: toGlyph, normalize: normalize, explain: explain };

if (typeof require !== 'undefined' && require.main === module) {
  var a = require('assert');
  // 대표 예시(본문 표와 같은 값)
  [[1, 'I'], [4, 'IV'], [9, 'IX'], [14, 'XIV'], [40, 'XL'], [49, 'XLIX'], [90, 'XC'], [99, 'XCIX'], [400, 'CD'], [444, 'CDXLIV'],
   [1994, 'MCMXCIV'], [2026, 'MMXXVI'], [2027, 'MMXXVII'], [3888, 'MMMDCCCLXXXVIII'], [3999, 'MMMCMXCIX']].forEach(function (p) {
    a.strictEqual(toRoman(p[0]), p[1]); a.strictEqual(fromRoman(p[1]).value, p[0]); a.ok(fromRoman(p[1]).standard);
  });
  [0, -1, 4000, 1.5, NaN].forEach(function (n) { a.strictEqual(toRoman(n), null); });
  // 왕복 1~3999 전부, 그리고 표준형 정규식이 toRoman 결과와 정확히 일치
  for (var n = 1; n <= 3999; n++) { var r = toRoman(n); a.ok(STD.test(r), r); a.strictEqual(fromRoman(r).value, n); a.strictEqual(fromRoman(r.toLowerCase()).value, n); }
  // 비표준 표기는 값을 읽되 표준형을 알려 준다 (시계 문자판 IIII 등)
  var x = fromRoman('IIII'); a.strictEqual(x.value, 4); a.strictEqual(x.standard, false); a.strictEqual(x.fix, 'IV');
  x = fromRoman('IC'); a.strictEqual(x.value, 99); a.strictEqual(x.standard, false); a.strictEqual(x.fix, 'XCIX');
  x = fromRoman('MDCCCCX'); a.strictEqual(x.value, 1910); a.strictEqual(x.fix, 'MCMX');
  a.strictEqual(fromRoman('ABC'), null); a.strictEqual(fromRoman(''), null);
  // 유니코드 한 글자: Ⅻ=U+216B, ⅳ=U+2173, Ⅿ=U+216F
  a.strictEqual(toGlyph(12), 'Ⅻ'); a.strictEqual(toGlyph(4, true), 'ⅳ'); a.strictEqual(toGlyph(13), null);
  a.strictEqual(fromRoman('Ⅻ').value, 12); a.strictEqual(fromRoman('ⅯⅯⅩⅩⅦ').value, 2027);
  a.strictEqual(normalize('m.cm xc iv'), 'MCMXCIV');
  a.deepStrictEqual(explain(1994).map(function (p) { return p[1]; }), ['M', 'CM', 'XC', 'IV']);
  console.log('ok 로마숫자 변환 검증 통과');
}
