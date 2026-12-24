import { useReducer, type ReactNode } from 'react';
import { UiDispatchContext, UiStateContext, type UiAction, type UiState } from './ui-context';

function reducer(state: UiState, action: UiAction): UiState {
  switch (action.type) {
    case 'toggleMenu':
      return { menuOpen: !state.menuOpen };
    case 'closeMenu':
      return { menuOpen: false };
  }
}

export function UiProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { menuOpen: false });
  return (
    <UiDispatchContext value={dispatch}>
      <UiStateContext value={state}>{children}</UiStateContext>
    </UiDispatchContext>
  );
}