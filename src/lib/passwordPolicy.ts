export interface PasswordRuleResult {
  minLength: boolean;
  hasLetter: boolean;
  hasNumber: boolean;
  hasSymbol: boolean;
  valid: boolean;
}

export function evaluatePasswordRules(password: string): PasswordRuleResult {
  const value = password || '';
  const minLength = value.length >= 8;
  const hasLetter = /[A-Za-z]/.test(value);
  const hasNumber = /[0-9]/.test(value);
  const hasSymbol = /[^A-Za-z0-9\s]/.test(value);
  return {
    minLength,
    hasLetter,
    hasNumber,
    hasSymbol,
    valid: minLength && hasLetter && hasNumber && hasSymbol,
  };
}

export function getPasswordValidationError(password: string): string | null {
  if (!password) {
    return 'Kata sandi wajib diisi.';
  }
  const rules = evaluatePasswordRules(password);
  if (!rules.minLength) {
    return 'Kata sandi minimal 8 karakter.';
  }
  if (!rules.hasLetter) {
    return 'Kata sandi harus mengandung huruf (A–Z / a–z).';
  }
  if (!rules.hasNumber) {
    return 'Kata sandi harus mengandung angka (0–9).';
  }
  if (!rules.hasSymbol) {
    return 'Kata sandi harus mengandung kode/simbol khusus (contoh: ! @ # $ % _ - .).';
  }
  return null;
}
