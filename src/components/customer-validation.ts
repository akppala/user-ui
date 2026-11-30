export function validateCustomerField(name: string, value: string): string {
  const trimmedValue = value.trim();
  const labels: Record<string, string> = {
    name: 'Name',
    email: 'Email',
    phone: 'Phone number',
    company: 'Company',
    accountManager: 'Manager',
    status: 'Status',
    lastContacted: 'Last contacted date',
  };
  const label = labels[name] ?? name;
  if (!trimmedValue) return `${label} is required.`;
  if (['name', 'email', 'company', 'accountManager'].includes(name) && trimmedValue.length > 255) {
    return `${label} must be 255 characters or fewer.`;
  }
  if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValue)) {
    return 'Enter a valid email address.';
  }
  if (name === 'phone') {
    if (trimmedValue.length > 50) return 'Phone number must be 50 characters or fewer.';
    if (!/^\+?[0-9][0-9\s().-]*$/.test(trimmedValue)) {
      return 'Use digits with optional +, spaces, parentheses, periods, or hyphens.';
    }
    const digitCount = trimmedValue.replace(/\D/g, '').length;
    if (digitCount < 7 || digitCount > 15) return 'Phone number must contain 7 to 15 digits.';
  }
  if (name === 'status' && !['active', 'prospect', 'churned'].includes(value)) {
    return 'Choose a valid customer status.';
  }
  if (name === 'lastContacted') {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) return 'Choose a valid date.';
    const [, year, month, day] = match;
    const parsedDate = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
    if (parsedDate.getUTCFullYear() !== Number(year)
      || parsedDate.getUTCMonth() !== Number(month) - 1
      || parsedDate.getUTCDate() !== Number(day)) {
      return 'Choose a valid calendar date.';
    }
    if (value > new Date().toISOString().slice(0, 10)) return 'Date cannot be in the future.';
  }
  return '';
}
