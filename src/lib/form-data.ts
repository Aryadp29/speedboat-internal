export function getFormString(formData: FormData, key: string): string {
  const value = formData.get(key);

  return typeof value === 'string' ? value : '';
}

export function getFormBoolean(formData: FormData, key: string): boolean {
  const value = formData.get(key);

  return value === 'on' || value === 'true' || value === '1';
}
