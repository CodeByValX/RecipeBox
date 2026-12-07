export const required = (label) => (v) => (!String(v ?? '').trim() ? `${label} is required` : '');
export const minLength = (label, n) => (v) =>
  String(v ?? '').trim().length < n ? `${label} must be at least ${n} characters` : '';
export const email = (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim()) ? '' : 'Enter a valid email');
export const hasDigit = (label) => (v) => (/\d/.test(v) ? '' : `${label} must contain a number`);
export const alphanumeric = (label) => (v) =>
  /^[a-zA-Z0-9_]+$/.test(v) ? '' : `${label} may contain only letters, numbers and _`;
export const minLines = (label, n) => (v) =>
  String(v).split('\n').filter((l) => l.trim()).length < n ? `${label}: add at least ${n} lines` : '';

// runs validators in order, returns first error ('' when valid)
export const validate = (value, rules) => {
  for (const rule of rules) {
    const err = rule(value);
    if (err) return err;
  }
  return '';
};
// validates a whole form: schema = { field: [rules] } -> errors object
export const validateForm = (values, schema) => {
  const errors = {};
  Object.keys(schema).forEach((k) => {
    const e = validate(values[k], schema[k]);
    if (e) errors[k] = e;
  });
  return errors;
};
