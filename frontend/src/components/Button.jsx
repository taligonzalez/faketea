// src/components/Button.jsx
// A reusable button component that supports different variants, toggle states, and accessibility features.
// Used to make sending props to the button easier and more consistent across the app, especially in the kiosk screens.
export default function Button({
  selected,                
  variant = 'dark',        
  className = '',
  style,
  children,
  ...rest                  // onClick, disabled, type, aria-*, etc.
}) {
  const isToggle = selected !== undefined;
  const cls = [
    'btn',
    `btn--${variant}`,
    selected && 'is-selected',
    className,
  ].filter(Boolean).join(' ');
  return (
    <button
      type="button"
      className={cls}
      style={style}
      aria-pressed={isToggle ? selected : undefined}
      {...rest}
    >
      {children}
    </button>
  );
}