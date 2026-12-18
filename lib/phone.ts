// Форматирование и проверка российского номера телефона в формах.
export function formatPhoneDigits(digits: string): string {
  if (!digits) return '+7';
  let result = '+7';
  if (digits.length > 1) result += ' ' + digits.slice(1, 4);
  if (digits.length > 4) result += ' ' + digits.slice(4, 7);
  if (digits.length > 7) result += ' ' + digits.slice(7, 9);
  if (digits.length > 9) result += ' ' + digits.slice(9, 11);
  return result;
}

export function normalizePhoneInput(input: string): string {
  let digits = input.replace(/\D/g, '');
  if (!digits) return '+7';
  if (digits.startsWith('8')) digits = '7' + digits.slice(1);
  else if (digits.startsWith('9')) digits = '7' + digits;
  else if (!digits.startsWith('7')) digits = '7' + digits;
  digits = digits.slice(0, 11);
  return formatPhoneDigits(digits);
}

export function isPhoneComplete(input: string): boolean {
  return input.replace(/\D/g, '').length === 11;
}
