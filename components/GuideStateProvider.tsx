'use client';

import { createContext, useContext, useMemo, useReducer } from 'react';
import type { GuideContent, GuideRequest, GuideState, Product } from '@/lib/types';

interface GuideActionBase {
  type: string;
}

type GuideAction =
  | (GuideActionBase & { type: 'reset' })
  | (GuideActionBase & { type: 'set-request'; payload: GuideRequest })
  | (GuideActionBase & { type: 'set-products'; payload: Product[] })
  | (GuideActionBase & { type: 'set-loading'; payload: { loading: boolean; step: GuideState['step'] } })
  | (GuideActionBase & { type: 'set-content'; payload: GuideContent })
  | (GuideActionBase & { type: 'set-error'; payload?: string });

const initialState: GuideState = {
  products: [],
  loading: false,
  step: 'idle',
};

function reducer(state: GuideState, action: GuideAction): GuideState {
  switch (action.type) {
    case 'reset':
      return { ...initialState };
    case 'set-request':
      return { ...state, request: action.payload };
    case 'set-products':
      return { ...state, products: action.payload };
    case 'set-loading':
      return { ...state, loading: action.payload.loading, step: action.payload.step };
    case 'set-content':
      return { ...state, content: action.payload };
    case 'set-error':
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

const GuideStateContext = createContext<GuideState | undefined>(undefined);
const GuideDispatchContext = createContext<React.Dispatch<GuideAction> | undefined>(undefined);

export function GuideStateProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const stateValue = useMemo(() => state, [state]);
  return (
    <GuideStateContext.Provider value={stateValue}>
      <GuideDispatchContext.Provider value={dispatch}>{children}</GuideDispatchContext.Provider>
    </GuideStateContext.Provider>
  );
}

export function useGuideState() {
  const ctx = useContext(GuideStateContext);
  if (!ctx) throw new Error('useGuideState must be used within GuideStateProvider');
  return ctx;
}

export function useGuideDispatch() {
  const ctx = useContext(GuideDispatchContext);
  if (!ctx) throw new Error('useGuideDispatch must be used within GuideStateProvider');
  return ctx;
}
