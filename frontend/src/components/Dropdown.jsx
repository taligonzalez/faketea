import { useEffect, useId, useRef, useState } from 'react';

/**
 * Real dropdown menu replacing the static Figma "Dropdown" component.
 * Works with no parent state: it remembers its own selection.
 *
 * label:   text on the closed button until something is chosen (e.g. "Sort By")
 * options: array of strings (the Figma "Variant2" list)
 * value / onChange: optional, only if a parent wants to control it
 */
export default function Dropdown({ label, options, value, onChange, className = '' }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [inner, setInner] = useState(null);
  const rootRef = useRef(null);
  const listRef = useRef(null);
  const listId = useId();
  const optionId = (i) => `${listId}-opt-${i}`;

  const current = value !== undefined ? value : inner;
  const selectedIndex = options.indexOf(current);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  // Keep the highlighted option scrolled into view while arrowing.
  useEffect(() => {
    if (!open || active < 0) return;
    const el = listRef.current?.querySelector(`#${CSS.escape(optionId(active))}`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const openMenu = () => {
    setActive(Math.max(0, selectedIndex));
    setOpen(true);
  };

  const closeMenu = () => {
    setOpen(false);
    setActive(-1);
  }

  const select = (opt) => {
    setInner(opt);
    onChange?.(opt);
    closeMenu();
  };

  const move = (delta) => {
    setActive((i) => (i + delta + options.length) % options.length);
  }

  const onKeyDown = (e) => {
    switch (e.key) {
      case 'Escape':
        if (open) {
          e.preventDefault();
          closeMenu();
        }
        break;
      case 'ArrowDown':
        e.preventDefault();
        open ? move(1) : openMenu();
        break;
      case 'ArrowUp':
        e.preventDefault();
        open ? move(-1) : openMenu();
        break;
      case 'Home':
        if (open) {
          e.preventDefault();
          setActive(0);
        }
        break;
      case 'End':
        if (open) {
          e.preventDefault();
          setActive(options.length - 1);
        }
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (open && active >= 0) select(options[active]);
        else openMenu();
        break;
      case 'Tab':
        // Let focus leave naturally, but close the menu.
        if (open) closeMenu();
        break;
      default:
        break;
    }
  };

  return (
    <div className={`dd ${open ? 'dd--open' : ''} ${className}`.trim()} ref={rootRef}>
      <button
        type="button"
        className="dd__trigger"
        aria-label={current ? `${label}: ${current}` : label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
        onKeyDown={onKeyDown}
        onClick={() => (open ? closeMenu() : openMenu())}
      >
        <span className="dd__value">{current ?? label}</span>
        <svg className="dd__chevron" width="20" height="12" viewBox="0 0 20 12" aria-hidden="true">
          <path d="M2 2l8 8 8-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <ul className="dd__menu" id={listId} ref={listRef} role="listbox" aria-label={label}>
          {options.map((opt, idx) => (
            <li
              key={opt}
              id={optionId(idx)}
              role="option"
              aria-selected={opt === current}
              className={`dd__option ${idx === active ? 'dd__option--active' : ''} ${
                  opt === current ? 'dd__option--selected' : ''
              }`.trim()}
              onMouseEnter={() => setActive(idx)}
              // onMouseDown prevents the button from losing focus before the click fires
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => select(opt)}
            >
              {opt}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
