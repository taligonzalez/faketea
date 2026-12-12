import {useEffect, useRef, useState} from 'react';
import './PopUp.css'

// Default scale used when the popup isn't fitted to the screen (matches the old fixed scale).
const DEFAULT_SCALE = 0.9;
// Space (px) kept between a fitted popup and the edges of the window.
const FIT_MARGIN = 32;

// Largest scale (capped at DEFAULT_SCALE) at which a width x height frame fits in the window.
function computeFitScale(width, height) {
  const availW = window.innerWidth - FIT_MARGIN * 2;
  const availH = window.innerHeight - FIT_MARGIN * 2;
  return Math.max(0.1, Math.min(DEFAULT_SCALE, availW / width, availH / height));
}

// Visual component for the pop-up screens.
// Pass `fitScreen` (with numeric width/height) to scale the frame down so it always fits the window.
export default function PopUp({ showPopUp, closePopUp, children, width, height, fitScreen = false, labelledBy, describedBy }) {
  const canFit = fitScreen && typeof width === 'number' && typeof height === 'number';
  const [scale, setScale] = useState(() => (canFit ? computeFitScale(width, height) : DEFAULT_SCALE));
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!canFit || !showPopUp) return;
    const update = () => setScale(computeFitScale(width, height));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [canFit, showPopUp, width, height]);

  // Open/close the native modal dialog. showModal() makes everything behind the dialog inert.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (showPopUp && !dialog.open) dialog.showModal();
    else if (!showPopUp && dialog.open) dialog.close();
  }, [showPopUp]);

  if(!showPopUp){
    return null;
  }

  return (
      <dialog
          ref={dialogRef}
          className="popup-stage"
          onClose={closePopUp}
          aria-labelledby={labelledBy}
          aria-describedby={describedBy}
          style={canFit ? { overflow: 'hidden' } : undefined}
          tabIndex={-1}
      >
        <div
          className={"popup-frame"}
          style={{
            width,
            height,
            transform: `scale(${canFit ? scale : DEFAULT_SCALE})`,
            // A transform doesn't shrink layout size, so let the scaled frame stay centred without overflowing.
            ...(canFit && { flex: 'none' }),
          }}
        >
          {children}
        </div>
      </dialog>
  );
}
