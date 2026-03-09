'use strict';

/**
 * Data Validator Library
 * Validates objects against a schema definition.
 */

// ─── Type Validators ──────────────────────────────────────────────────────────

function validateString(value, rules, fieldName) {
  const errors = [];

  if (typeof value !== 'string') {
    errors.push(`"${fieldName}" must be a string.`);
    return errors;
  }

  if (rules.min !== undefined && value.length < rules.min) {
    errors.push(`"${fieldName}" must be at least ${rules.min} characters long (got ${value.length}).`);
  }

  if (rules.max !== undefined && value.length > rules.max) {
    errors.push(`"${fieldName}" must be no more than ${rules.max} characters long (got ${value.length}).`);
  }

  if (rules.pattern && !rules.pattern.test(value)) {
    errors.push(`"${fieldName}" does not match the required pattern.`);
  }

  return errors;
}

function validateNumber(value, rules, fieldName) {
  const errors = [];
  const num = Number(value);

  if (value === '' || value === null || value === undefined || isNaN(num) || typeof value === 'boolean') {
    errors.push(`"${fieldName}" must be a valid number.`);
    return errors;
  }

  if (rules.min !== undefined && num < rules.min) {
    errors.push(`"${fieldName}" must be at least ${rules.min} (got ${num}).`);
  }

  if (rules.max !== undefined && num > rules.max) {
    errors.push(`"${fieldName}" must be no more than ${rules.max} (got ${num}).`);
  }

  if (rules.integer && !Number.isInteger(num)) {
    errors.push(`"${fieldName}" must be an integer.`);
  }

  return errors;
}

function validateEmail(value, rules, fieldName) {
  const errors = [];

  if (typeof value !== 'string') {
    errors.push(`"${fieldName}" must be a string email address.`);
    return errors;
  }

  // RFC 5322 simplified but robust email regex
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;

  if (!emailRegex.test(value)) {
    errors.push(`"${fieldName}" must be a valid email address (e.g. user@example.com).`);
  }

  return errors;
}

function validateUrl(value, rules, fieldName) {
  const errors = [];

  if (typeof value !== 'string') {
    errors.push(`"${fieldName}" must be a string URL.`);
    return errors;
  }

  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) {
      errors.push(`"${fieldName}" must use http or https protocol.`);
    }
  } catch {
    errors.push(`"${fieldName}" must be a valid URL (e.g. https://example.com).`);
  }

  return errors;
}

function validateDate(value, rules, fieldName) {
  const errors = [];

  if (typeof value !== 'string' && !(value instanceof Date)) {
    errors.push(`"${fieldName}" must be a date string or Date object.`);
    return errors;
  }

  // ISO 8601 date format: YYYY-MM-DD or full ISO datetime
  const isoDateRegex = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/;

  if (typeof value === 'string' && !isoDateRegex.test(value)) {
    errors.push(`"${fieldName}" must be a valid ISO 8601 date (e.g. 2024-01-31 or 2024-01-31T12:00:00Z).`);
    return errors;
  }

  const dateObj = value instanceof Date ? value : new Date(value);

  if (isNaN(dateObj.getTime())) {
    errors.push(`"${fieldName}" is not a valid date.`);
    return errors;
  }

  if (rules.min) {
    const minDate = new Date(rules.min);
    if (dateObj < minDate) {
      errors.push(`"${fieldName}" must be on or after ${rules.min}.`);
    }
  }

  if (rules.max) {
    const maxDate = new Date(rules.max);
    if (dateObj > maxDate) {
      errors.push(`"${fieldName}" must be on or before ${rules.max}.`);
    }
  }

  return errors;
}

// ─── Type Dispatcher ──────────────────────────────────────────────────────────

const TYPE_VALIDATORS = {
  string: validateString,
  number: validateNumber,
  email: validateEmail,
  url: validateUrl,
  date: validateDate,
};

// ─── Core validate() ─────────────────────────────────────────────────────────

/**
 * Validates a data object against a schema.
 *
 * @param {Object} data   - The object to validate.
 * @param {Object} schema - Schema definition map.
 * @returns {{ valid: boolean, errors: string[] }}
 */
function validate(data, schema) {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return { valid: false, errors: ['"data" must be a non-null object.'] };
  }

  if (typeof schema !== 'object' || schema === null || Array.isArray(schema)) {
    return { valid: false, errors: ['"schema" must be a non-null object.'] };
  }

  const errors = [];

  for (const [fieldName, rules] of Object.entries(schema)) {
    const value = data[fieldName];
    const isMissing = value === undefined || value === null || value === '';

    // Required check
    if (rules.required && isMissing) {
      const msg = rules.message || `"${fieldName}" is required.`;
      errors.push(msg);
      continue; // skip further checks for this field
    }

    // Skip optional fields that are absent
    if (isMissing) continue;

    // Type check
    const typeValidator = TYPE_VALIDATORS[rules.type];
    if (!typeValidator) {
      errors.push(`"${fieldName}" has unknown type "${rules.type}".`);
      continue;
    }

    const fieldErrors = typeValidator(value, rules, fieldName);

    // Allow custom message override (replaces all type errors with one message)
    if (fieldErrors.length > 0 && rules.message) {
      errors.push(rules.message);
    } else {
      errors.push(...fieldErrors);
    }
  }

  return { valid: errors.length === 0, errors };
}

module.exports = { validate };
