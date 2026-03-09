'use strict';

const { validate } = require('../src/validator');

// ─── Tiny test runner ─────────────────────────────────────────────────────────

let passed = 0;
let failed = 0;
const failures = [];

function test(description, fn) {
  try {
    fn();
    console.log(`  ✅  ${description}`);
    passed++;
  } catch (err) {
    console.log(`  ❌  ${description}`);
    console.log(`       → ${err.message}`);
    failed++;
    failures.push({ description, error: err.message });
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message || 'Assertion failed');
}

function assertValid(result) {
  assert(result.valid === true, `Expected valid but got errors: ${result.errors.join('; ')}`);
}

function assertInvalid(result, ...expectedFragments) {
  assert(result.valid === false, 'Expected invalid but got valid');
  for (const fragment of expectedFragments) {
    const found = result.errors.some(e => e.toLowerCase().includes(fragment.toLowerCase()));
    assert(found, `Expected error containing "${fragment}" but got: [${result.errors.join(' | ')}]`);
  }
}

// ─── String Tests ─────────────────────────────────────────────────────────────

console.log('\n📝  STRING TESTS');

test('valid string within min/max', () => {
  const r = validate({ name: 'Alice' }, { name: { type: 'string', min: 2, max: 50 } });
  assertValid(r);
});

test('string at exact min boundary (2 chars)', () => {
  const r = validate({ name: 'Al' }, { name: { type: 'string', min: 2, max: 50 } });
  assertValid(r);
});

test('string at exact max boundary (50 chars)', () => {
  const r = validate({ name: 'A'.repeat(50) }, { name: { type: 'string', min: 2, max: 50 } });
  assertValid(r);
});

test('string too short', () => {
  const r = validate({ name: 'A' }, { name: { type: 'string', min: 2, max: 50 } });
  assertInvalid(r, 'at least 2');
});

test('string too long', () => {
  const r = validate({ name: 'A'.repeat(51) }, { name: { type: 'string', max: 50 } });
  assertInvalid(r, 'no more than 50');
});

test('required string missing', () => {
  const r = validate({}, { name: { type: 'string', required: true } });
  assertInvalid(r, 'required');
});

test('required string empty string', () => {
  const r = validate({ name: '' }, { name: { type: 'string', required: true } });
  assertInvalid(r, 'required');
});

test('optional string absent — no error', () => {
  const r = validate({}, { name: { type: 'string', required: false } });
  assertValid(r);
});

test('string with non-string value', () => {
  const r = validate({ name: 42 }, { name: { type: 'string' } });
  assertInvalid(r, 'must be a string');
});

test('string custom error message', () => {
  const r = validate({ name: 'A' }, { name: { type: 'string', min: 5, message: 'Name too short!' } });
  assertInvalid(r, 'Name too short!');
});

test('string with no min/max constraints passes any length', () => {
  const r = validate({ bio: 'x'.repeat(1000) }, { bio: { type: 'string' } });
  assertValid(r);
});

// ─── Number Tests ─────────────────────────────────────────────────────────────

console.log('\n🔢  NUMBER TESTS');

test('valid number within range', () => {
  const r = validate({ age: 25 }, { age: { type: 'number', min: 18, max: 120 } });
  assertValid(r);
});

test('number at min boundary', () => {
  const r = validate({ age: 18 }, { age: { type: 'number', min: 18 } });
  assertValid(r);
});

test('number at max boundary', () => {
  const r = validate({ age: 120 }, { age: { type: 'number', max: 120 } });
  assertValid(r);
});

test('number below min', () => {
  const r = validate({ age: 17 }, { age: { type: 'number', min: 18 } });
  assertInvalid(r, 'at least 18');
});

test('number above max', () => {
  const r = validate({ age: 121 }, { age: { type: 'number', max: 120 } });
  assertInvalid(r, 'no more than 120');
});

test('NaN value rejected', () => {
  const r = validate({ age: NaN }, { age: { type: 'number' } });
  assertInvalid(r, 'valid number');
});

test('boolean rejected as number', () => {
  const r = validate({ age: true }, { age: { type: 'number' } });
  assertInvalid(r, 'valid number');
});

test('string "abc" rejected as number', () => {
  const r = validate({ age: 'abc' }, { age: { type: 'number' } });
  assertInvalid(r, 'valid number');
});

test('float accepted without integer flag', () => {
  const r = validate({ price: 9.99 }, { price: { type: 'number', min: 0 } });
  assertValid(r);
});

test('integer flag rejects float', () => {
  const r = validate({ qty: 2.5 }, { qty: { type: 'number', integer: true } });
  assertInvalid(r, 'integer');
});

test('negative numbers work', () => {
  const r = validate({ temp: -10 }, { temp: { type: 'number', min: -100, max: 100 } });
  assertValid(r);
});

test('zero is valid', () => {
  const r = validate({ score: 0 }, { score: { type: 'number', min: 0, max: 100 } });
  assertValid(r);
});

// ─── Email Tests ──────────────────────────────────────────────────────────────

console.log('\n📧  EMAIL TESTS');

test('valid simple email', () => {
  const r = validate({ email: 'user@example.com' }, { email: { type: 'email' } });
  assertValid(r);
});

test('valid email with subdomain', () => {
  const r = validate({ email: 'user@mail.example.co.uk' }, { email: { type: 'email' } });
  assertValid(r);
});

test('valid email with plus alias', () => {
  const r = validate({ email: 'user+tag@example.com' }, { email: { type: 'email' } });
  assertValid(r);
});

test('valid email with dots in local part', () => {
  const r = validate({ email: 'first.last@example.com' }, { email: { type: 'email' } });
  assertValid(r);
});

test('missing @ symbol', () => {
  const r = validate({ email: 'userexample.com' }, { email: { type: 'email' } });
  assertInvalid(r, 'valid email');
});

test('missing domain', () => {
  const r = validate({ email: 'user@' }, { email: { type: 'email' } });
  assertInvalid(r, 'valid email');
});

test('missing TLD', () => {
  const r = validate({ email: 'user@example' }, { email: { type: 'email' } });
  assertInvalid(r, 'valid email');
});

test('spaces in email rejected', () => {
  const r = validate({ email: 'user @example.com' }, { email: { type: 'email' } });
  assertInvalid(r, 'valid email');
});

test('double @ rejected', () => {
  const r = validate({ email: 'user@@example.com' }, { email: { type: 'email' } });
  assertInvalid(r, 'valid email');
});

test('empty string email rejected', () => {
  const r = validate({ email: '' }, { email: { type: 'email', required: true } });
  assertInvalid(r, 'required');
});

test('non-string email rejected', () => {
  const r = validate({ email: 12345 }, { email: { type: 'email' } });
  assertInvalid(r, 'string');
});

// ─── URL Tests ────────────────────────────────────────────────────────────────

console.log('\n🌐  URL TESTS');

test('valid https URL', () => {
  const r = validate({ site: 'https://example.com' }, { site: { type: 'url' } });
  assertValid(r);
});

test('valid http URL', () => {
  const r = validate({ site: 'http://example.com' }, { site: { type: 'url' } });
  assertValid(r);
});

test('valid URL with path and query', () => {
  const r = validate({ site: 'https://example.com/path?q=1&page=2' }, { site: { type: 'url' } });
  assertValid(r);
});

test('valid URL with port', () => {
  const r = validate({ site: 'https://localhost:3000' }, { site: { type: 'url' } });
  assertValid(r);
});

test('URL missing protocol rejected', () => {
  const r = validate({ site: 'example.com' }, { site: { type: 'url' } });
  assertInvalid(r, 'valid URL');
});

test('ftp:// protocol rejected', () => {
  const r = validate({ site: 'ftp://example.com' }, { site: { type: 'url' } });
  assertInvalid(r, 'http or https');
});

test('plain string rejected as URL', () => {
  const r = validate({ site: 'not a url at all' }, { site: { type: 'url' } });
  assertInvalid(r, 'valid URL');
});

test('empty URL with required flag', () => {
  const r = validate({ site: '' }, { site: { type: 'url', required: true } });
  assertInvalid(r, 'required');
});

test('non-string URL rejected', () => {
  const r = validate({ site: 42 }, { site: { type: 'url' } });
  assertInvalid(r, 'string URL');
});

test('URL with fragment (#) is valid', () => {
  const r = validate({ site: 'https://example.com/page#section' }, { site: { type: 'url' } });
  assertValid(r);
});

// ─── Date Tests ───────────────────────────────────────────────────────────────

console.log('\n📅  DATE TESTS');

test('valid ISO date string YYYY-MM-DD', () => {
  const r = validate({ dob: '2000-06-15' }, { dob: { type: 'date' } });
  assertValid(r);
});

test('valid ISO datetime with Z timezone', () => {
  const r = validate({ ts: '2024-01-31T12:00:00Z' }, { ts: { type: 'date' } });
  assertValid(r);
});

test('valid ISO datetime with offset', () => {
  const r = validate({ ts: '2024-01-31T12:00:00+05:30' }, { ts: { type: 'date' } });
  assertValid(r);
});

test('Date object accepted', () => {
  const r = validate({ dob: new Date('2000-01-01') }, { dob: { type: 'date' } });
  assertValid(r);
});

test('date within min/max range', () => {
  const r = validate(
    { dob: '1990-05-20' },
    { dob: { type: 'date', min: '1900-01-01', max: '2006-01-01' } }
  );
  assertValid(r);
});

test('date before min rejected', () => {
  const r = validate(
    { dob: '1800-01-01' },
    { dob: { type: 'date', min: '1900-01-01' } }
  );
  assertInvalid(r, 'on or after');
});

test('date after max rejected', () => {
  const r = validate(
    { dob: '2010-01-01' },
    { dob: { type: 'date', max: '2006-01-01' } }
  );
  assertInvalid(r, 'on or before');
});

test('non-ISO format string rejected', () => {
  const r = validate({ dob: '15/06/2000' }, { dob: { type: 'date' } });
  assertInvalid(r, 'ISO 8601');
});

test('plain string "hello" rejected', () => {
  const r = validate({ dob: 'hello' }, { dob: { type: 'date' } });
  assertInvalid(r, 'ISO 8601');
});

test('number rejected as date', () => {
  const r = validate({ dob: 20000615 }, { dob: { type: 'date' } });
  assertInvalid(r, 'date string');
});

test('required date missing', () => {
  const r = validate({}, { dob: { type: 'date', required: true } });
  assertInvalid(r, 'required');
});

// ─── Mixed Schema Tests ───────────────────────────────────────────────────────

console.log('\n🧩  MIXED / INTEGRATION TESTS');

test('full valid user object', () => {
  const schema = {
    name:    { type: 'string',  required: true, min: 2, max: 50 },
    email:   { type: 'email',   required: true },
    age:     { type: 'number',  min: 18, max: 120 },
    website: { type: 'url',     required: false },
    dob:     { type: 'date',    required: false },
  };
  const data = {
    name:    'Hardik Rawat',
    email:   'hardik@example.com',
    age:     25,
    website: 'https://hardik.dev',
    dob:     '1999-08-14',
  };
  assertValid(validate(data, schema));
});

test('multiple errors returned at once', () => {
  const schema = {
    name:  { type: 'string', required: true },
    email: { type: 'email',  required: true },
    age:   { type: 'number', min: 18 },
  };
  const r = validate({ age: 10 }, schema);
  assert(r.valid === false);
  assert(r.errors.length >= 3, `Expected ≥3 errors, got ${r.errors.length}`);
});

test('unknown type returns error', () => {
  const r = validate({ x: 'test' }, { x: { type: 'boolean' } });
  assertInvalid(r, 'unknown type');
});

test('null data returns error', () => {
  const r = validate(null, { name: { type: 'string' } });
  assertInvalid(r, 'non-null object');
});

test('null schema returns error', () => {
  const r = validate({ name: 'Test' }, null);
  assertInvalid(r, 'non-null object');
});

// ─── Summary ──────────────────────────────────────────────────────────────────

const total = passed + failed;
console.log('\n' + '─'.repeat(50));
console.log(`Results: ${passed}/${total} tests passed`);

if (failed > 0) {
  console.log(`\n💥  ${failed} test(s) failed:`);
  failures.forEach(f => console.log(`   • ${f.description}\n     ${f.error}`));
  process.exit(1);
} else {
  console.log('\n🎉  All tests passed!');
}
