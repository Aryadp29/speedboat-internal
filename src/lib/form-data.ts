export function getFormString(formData: FormData, key: string): string {
  const value = formData.get(key);

  return typeof value === 'string' ? value : '';
}

export function getFormBoolean(formData: FormData, key: string): boolean {
  const value = formData.get(key);

  return value === 'on' || value === 'true' || value === '1';
}

export function getFormStrings(formData: FormData, key: string): string[] {
  return formData.getAll(key).filter((value): value is string => typeof value === 'string');
}
