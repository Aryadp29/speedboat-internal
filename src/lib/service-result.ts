export type ServiceResult<T> =
  { success: true; value: T } | { success: false; message: string; field?: string };

export function serviceSuccess<T>(value: T): ServiceResult<T> {
  return { success: true, value };
}

export function serviceFailure(message: string, field?: string): ServiceResult<never> {
  return { success: false, message, field };
}
