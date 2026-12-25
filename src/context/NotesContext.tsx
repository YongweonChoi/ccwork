import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Note, NoteInput } from '../types/note';
import * as api from '../api/notes';

interface NotesContextType {
  notes: Note[];
  loading: boolean;
  error: string | null;
  createNote: (note: NoteInput) => Promise<void>;
  updateNote: (id: string, updates: Partial<NoteInput>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
}

const NotesContext = createContext<NotesContextType | null>(null);

interface NotesProviderProps {
  children: ReactNode;
}

export function NotesProvider({ children }: NotesProviderProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadNotes = async () => {
      try {
        setNotes(await api.fetchNotes());
      } catch (e) {
        console.error(e);
        setError(e instanceof Error ? e.message : '노트를 불러오지 못했습니다');
      } finally {
        setLoading(false);
      }
    };
    loadNotes();
  }, []);

  const createNote = async (note: NoteInput) => {
    const newNote = await api.createNote(note);
    setNotes((prev) => [...prev, newNote]);
  };

  const updateNote = async (id: string, updates: Partial<NoteInput>) => {
    const updated = await api.updateNote(id, updates);
    setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)));
  };

  const deleteNote = async (id: string) => {
    await api.deleteNote(id);
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <NotesContext.Provider value={{ notes, loading, error, createNote, updateNote, deleteNote }}>
      {children}
    </NotesContext.Provider>
  );
}

export function useNotes() {
  const ctx = useContext(NotesContext);
  if (!ctx) throw new Error('useNotes must be used within NotesProvider');
  return ctx;
}
