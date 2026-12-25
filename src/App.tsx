import { useState } from 'react';
import { NotesStore } from './stores/NotesStore';
import { NotesStoreProvider } from './context/NotesStoreContext';
import { Layout } from './components/Layout';
import { NoteList } from './components/NoteList';
import { NoteEditor } from './components/NoteEditor';

function App() {
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [notesStore] = useState(() => new NotesStore());

  const handleSelectNote = (id: string) => {
    setSelectedNoteId(id);
    setIsCreating(false);
  };

  const handleNewNote = () => {
    setSelectedNoteId(null);
    setIsCreating(true);
  };

  // 선택된 노트가 삭제되면 선택 해제 (존재하지 않는 노트를 편집하지 않도록)
  const handleNoteDeleted = (id: string) => {
    if (id === selectedNoteId) setSelectedNoteId(null);
  };

  const handleDone = () => {
    setIsCreating(false);
    // 저장 후 선택 상태는 유지
  };

  return (
    <NotesStoreProvider store={notesStore}>
      <Layout
        onNewNote={handleNewNote}
        sidebar={
          <NoteList
            selectedNoteId={selectedNoteId}
            onSelect={handleSelectNote}
            onDeleted={handleNoteDeleted}
          />
        }
        main={
          <NoteEditor
            selectedNoteId={selectedNoteId}
            isCreating={isCreating}
            onDone={handleDone}
          />
        }
      />
    </NotesStoreProvider>
  );
}

export default App;
