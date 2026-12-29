import { createContext, useContext, type ReactNode } from 'react';
import { useClassMateStore } from '@/hooks/use-classmate-store';

type Store = ReturnType<typeof useClassMateStore>;
const Context = createContext<Store | null>(null);

export function ClassMateProvider({ children }: { children: ReactNode }) {
  const store = useClassMateStore();
  return <Context.Provider value={store}>{children}</Context.Provider>;
}

export function useClassMate() {
  const store = useContext(Context);
  if (!store) throw new Error('ClassMateProvider is required');
  return store;
}
