# 🛡️ Data Validator

A lightweight, zero-dependency JavaScript validation library that validates objects against schemas. Supports `string`, `number`, `email`, `url`, and `date` types with custom error messages.

---

## 📦 Installation

```bash
# Clone the repo
git clone https://github.com/HardikRawatHub/Data-Validator.git
cd Data-Validator

# No dependencies needed — just Node.js (v14+)
```

---

## 🚀 Quick Start

```javascript
const { validate } = require('./src/validator');

const schema = {
  name:    { type: 'string', required: true, min: 2, max: 50 },
  email:   { type: 'email',  required: true },
  age:     { type: 'number', min: 18, max: 120 },
  website: { type: 'url',    required: false },
  dob:     { type: 'date',   required: false },
};

const data = {
  name:    'Hardik Rawat',
  email:   'hardik@example.com',
  age:     25,
  website: 'https://hardik.dev',
  dob:     '1999-08-14',
};

const result = validate(data, schema);
console.log(result);
// { valid: true, errors: [] }
```

---

## 📖 API

### `validate(data, schema)`

| Parameter | Type     | Description                    |
|-----------|----------|--------------------------------|
| `data`    | `Object` | The object to validate         |
| `schema`  | `Object` | Schema definition (see below)  |

**Returns:** `{ valid: boolean, errors: string[] }`

---

## 🗂️ Schema Definition

Each key in the schema maps to a field in `data`. Supported rule properties:

| Rule       | Applies To        | Description                              |
|------------|-------------------|------------------------------------------|
| `type`     | all               | **Required.** One of `string`, `number`, `email`, `url`, `date` |
| `required` | all               | `true` → field must be present & non-empty |
| `min`      | string, number, date | Min length / min value / min date       |
| `max`      | string, number, date | Max length / max value / max date       |
| `integer`  | number            | Must be a whole number                   |
| `pattern`  | string            | RegExp the value must match              |
| `message`  | all               | Custom error message (overrides default) |

---

## 🔤 Type Reference

### `string`

```javascript
{ type: 'string', required: true, min: 2, max: 100 }
```

- `min` — minimum character length  
- `max` — maximum character length  
- `pattern` — a RegExp the string must satisfy

---

### `number`

```javascript
{ type: 'number', min: 0, max: 999, integer: true }
```

- `min` — minimum numeric value  
- `max` — maximum numeric value  
- `integer` — if `true`, rejects floats

---

### `email`

```javascript
{ type: 'email', required: true }
```

Validates the format `local@domain.tld`. Rejects missing `@`, missing TLD, spaces, etc.

---

### `url`

```javascript
{ type: 'url', required: false }
```

Requires `http://` or `https://` protocol. Rejects bare domains (`example.com`) or other protocols (`ftp://`).

---

### `date`

```javascript
{ type: 'date', min: '2000-01-01', max: '2025-12-31' }
```

Accepts ISO 8601 strings (`YYYY-MM-DD`, `YYYY-MM-DDTHH:MM:SSZ`) or native `Date` objects.

- `min` — earliest allowed date (ISO string)  
- `max` — latest allowed date (ISO string)

---

## 💬 Custom Error Messages

Override any field's error with `message`:

```javascript
const schema = {
  age: { type: 'number', min: 18, message: 'You must be 18 or older to register.' }
};

validate({ age: 16 }, schema);
// { valid: false, errors: ['You must be 18 or older to register.'] }
```

---

## 🧪 Running Tests

```bash
npm test
# or
node tests/validator.test.js
```

Expected output:

```
📝  STRING TESTS
  ✅  valid string within min/max
  ...

🔢  NUMBER TESTS
  ✅  valid number within range
  ...

📧  EMAIL TESTS
  ...

🌐  URL TESTS
  ...

📅  DATE TESTS
  ...

🧩  MIXED / INTEGRATION TESTS
  ...

──────────────────────────────────────────────────
Results: 57/57 tests passed

🎉  All tests passed!
```

---

## 📁 Project Structure

```
data-validator/
├── src/
│   └── validator.js      # Core validation library
├── tests/
│   └── validator.test.js # 57 test cases (10+ per type)
├── package.json
└── README.md
```

---

## 📄 License

MIT
