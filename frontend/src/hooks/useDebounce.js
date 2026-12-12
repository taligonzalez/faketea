import { useState, useEffect } from 'react';

// Returns a copy of `value` that only updates after `delay` ms of no changes.
export function useDebounce(value, delay = 300) {
    const [debounced, setDebounced] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delay);
        // Cancel if value changes before delay elapses.
        return () => clearTimeout(timer);
    }, [value, delay]);

    return debounced;
}