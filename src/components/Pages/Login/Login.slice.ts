/**
 * Login.slice.ts  — AFTER DOP refactoring
 *
 * Principles applied:
 *   P3: All reducer mutations made explicit via spread operators (CL-08)
 *       Previously: state.user[name] = value  (direct mutation)
 *       After:      return { ...state, user: { ...state.user, [name]: value } }
 *
 * Change log entry: CL-08
 * Principle: P3 — Data is Immutable (Sharvit, 2022, Chapter 4)
 *
 * Why this matters for RF:
 * When reducers return new object references, React-Redux's useSelector
 * can correctly skip re-renders when data has not changed. Direct mutation
 * (state.user[name] = value) modifies the existing reference, forcing
 * all connected components to re-render on every keystroke.
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { GenericErrors } from '../../../types/error';

export interface LoginState {
  user: {
    readonly email: string;
    readonly password: string;
  };
  errors: GenericErrors;
  loginIn: boolean;
}

const initialState: LoginState = {
  user: {
    email: '',
    password: '',
  },
  errors: {},
  loginIn: false,
};

const slice = createSlice({
  name: 'login',
  initialState,
  reducers: {
    initializeLogin: () => initialState,

    // P3: Returns a new state object rather than mutating the existing one.
    // The spread ...state.user creates a new user object on every field change,
    // ensuring React-Redux can detect changes via reference equality.
    updateField: (
      state,
      { payload: { name, value } }: PayloadAction<{ name: keyof LoginState['user']; value: string }>
    ) => {
      return {
        ...state,
        user: { ...state.user, [name]: value },  // P3: new reference on each update
      };
    },

    // P3: Explicit return of new state — avoids direct property assignment
    updateErrors: (state, { payload: errors }: PayloadAction<GenericErrors>) => {
      return { ...state, errors, loginIn: false };  // P3
    },

    // P3: New object returned — immutable update pattern
    startLoginIn: (state) => {
      return { ...state, loginIn: true };  // P3
    },
  },
});

export const { initializeLogin, updateField, updateErrors, startLoginIn } = slice.actions;

export default slice.reducer;