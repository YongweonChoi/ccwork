import { createContext, useContext, useEffect, ReactNode } from 'react';
import { NotesStore } from '../stores/NotesStore';

const NotesStoreContext = createContext<NotesStore | null>(null);

interface NotesStoreProviderProps {
  store: NotesStore;
  children: ReactNode;
}

// 스토어 인스턴스는 교체하지 않고 내부 observable만 변경한다. 마운트 시 노트 목록을 1회 불러온다.
export function NotesStoreProvider({ store, children }: NotesStoreProviderProps) {
  useEffect(() => {
    store.fetchNotes();
  }, [store]);

  return <NotesStoreContext.Provider value={store}>{children}</NotesStoreContext.Provider>;
}

export function useNotesStore() {
  const store = useContext(NotesStoreContext);
  if (!store) throw new Error('useNotesStore must be used within NotesStoreProvider');
  return store;
}
