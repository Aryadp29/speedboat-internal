export interface LoginFieldErrors {
  username?: string[];
  password?: string[];
}

export interface LoginState {
  message?: string;
  fieldErrors?: LoginFieldErrors;
}

export const INITIAL_LOGIN_STATE: LoginState = {};
