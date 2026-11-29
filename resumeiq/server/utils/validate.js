const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
exports.isEmail = (v) => typeof v === 'string' && v.length <= 254 && EMAIL.test(v.trim());
exports.passwordProblem = (pw) => {
  if (typeof pw !== 'string' || pw.length < 8) return 'Password must be at least 8 characters.';
  if (pw.length > 72) return 'Password must be 72 characters or fewer.';
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return 'Password must include at least one letter and one number.';
  return null;
};
exports.httpError = (status, message) => Object.assign(new Error(message), { status });
