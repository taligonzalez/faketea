// Visual component for the kiosk cart screen to show each drink in the cart in a consistent manner.
// Layout, left to right: thumbnail | name + modifiers | price | edit + remove buttons.
export default function DrinkCard({ name, image, description, price, onEdit, onRemove }) {
  return (
    <div className="drink-card">
      <img className="drink-card-img" src={image} alt="" />
      <div className="drink-card-info">
        <p className="drink-card-name">{name}</p>
        {description && <p className="drink-card-desc">{description}</p>}
      </div>
      <p className="drink-card-price">{`$${price.toFixed(2)}`}</p>
      <div className="drink-card-actions">
        {onEdit && (
          <button type="button" className="drink-card-edit" aria-label={`Edit ${name}`} onClick={onEdit}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
        <button type="button" className="drink-card-x" aria-label={`Remove ${name}`} onClick={onRemove}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
