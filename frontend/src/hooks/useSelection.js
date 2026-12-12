import { useState } from 'react';

// Hook for managing selection state, supporting both single and multiple selection modes. 
// Used in CustomizeDrink.jsx to enable multiple selection of toppings
export function useSelection({ multiple = false, initial } = {}) {
  const [sel, setSel] = useState(multiple ? new Set(initial ?? []) : initial ?? null);

  const toggle = (id) =>
    setSel((prev) => {
      if (!multiple) return prev === id ? null : id;   
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const isSelected = (id) => (multiple ? sel.has(id) : sel === id);
  return { selected: sel, setSelected: setSel, toggle, isSelected };
}