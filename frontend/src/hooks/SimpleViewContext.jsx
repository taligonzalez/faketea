import { createContext, useCallback, useContext, useState } from 'react';

const SimpleViewContext = createContext(null);

// Simplified kiosk view: no food images and larger text, for customers who find the full menu hard to read.
// Like the language setting, it's shared across the kiosk pages and resets when the customer leaves the kiosk.
export function SimpleViewProvider({ children }) {
  const [simple, setSimple] = useState(false);
  const toggleSimple = useCallback(() => setSimple((prev) => !prev), []);

  return (
    <SimpleViewContext.Provider value={{ simple, toggleSimple }}>
      {/* display: contents adds no box, so layout is unchanged; the class lets CSS restyle every kiosk page
          (including popups, which render inside it) and sets --kiosk-fs, the font-size multiplier. */}
      <div className={simple ? 'kiosk-simple' : undefined} style={{ display: 'contents' }}>
        {children}
      </div>
    </SimpleViewContext.Provider>
  );
}

export function useSimpleView() {
  const ctx = useContext(SimpleViewContext);
  if (!ctx) throw new Error('useSimpleView must be used inside a SimpleViewProvider');
  return ctx;
}
