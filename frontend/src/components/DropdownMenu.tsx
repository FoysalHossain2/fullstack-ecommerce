import { useEffect, useRef, useState } from 'react';
import { ChevronDownIcon } from './icons';
import './DropdownMenu.css';

export interface DropdownMenuProps {
  label: string;
  items: string[];
  current: string;
  onSelect?: (item: string) => void;
}

/**
 * Small accessible dropdown used by the top bar (language / currency).
 * Closes on outside click, on Escape and after a selection.
 */
export default function DropdownMenu({ label, items, current, onSelect }: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleSelect = (item: string) => {
    onSelect?.(item);
    setOpen(false);
  };

  return (
    <div className={`dropdown${open ? ' is-open' : ''}`} ref={rootRef}>
      <button
        type="button"
        className="dropdown__trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span>{label}</span>
        <ChevronDownIcon size={13} />
      </button>

      {open && (
        <ul className="dropdown__menu" role="listbox" aria-label={label}>
          {items.map((item) => (
            <li key={item}>
              <button
                type="button"
                role="option"
                aria-selected={item === current}
                className={`dropdown__item${item === current ? ' is-active' : ''}`}
                onClick={() => handleSelect(item)}
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
