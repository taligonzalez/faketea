/**
 * Wraps a screen in a fixed-size, centred Figma frame.
 * Children are positioned absolutely using the coordinates from the Figma file.
 */
export default function ScreenFrame({ width = 1440, height = 1024, name, className = '', role = 'main', children }) {
  return (
    <div className="fig-stage" role={role}>
      <div
        className={`fig-frame ${className}`.trim()}
        style={{ width, height }}
        data-screen={name}
      >
        {children}
      </div>
    </div>
  );
}
