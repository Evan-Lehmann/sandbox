import { createContext, useContext, useState } from 'react';

// Tracks whether any full-screen modal is currently open, so components
// like Header (which can't see into GamesPage's own modal state) can react
// — e.g. suppressing the "Play" nav highlight while a modal covers the page.
const UIContext = createContext(undefined);

export function UIProvider({ children }) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <UIContext.Provider value={{ modalOpen, setModalOpen }}>
      {children}
    </UIContext.Provider>
  );
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (ctx === undefined) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return ctx;
}