import { createContext, useContext, type Dispatch } from 'react';

export type UiState = { menuOpen: boolean };
export type UiAction = { type: 'toggleMenu' } | { type: 'closeMenu' };

export const UiStateContext = createContext<UiState | null>(null);
export const UiDispatchContext = createContext<Dispatch<UiAction> | null>(null);

export function useUiState() {
  const value = useContext(UiStateContext);
  if (!value) throw new Error('UiProvider is missing');
  return value;
}

export function useUiDispatch() {
  const value = useContext(UiDispatchContext);
  if (!value) throw new Error('UiProvider is missing');
  return value;
}