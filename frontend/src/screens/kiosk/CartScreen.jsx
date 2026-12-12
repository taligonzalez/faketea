import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './CartScreen.css';
import { useCart } from '../../hooks/CartContext.jsx';
import { useLanguage } from '../../hooks/LanguageContext.jsx';
import { useProfile } from '../../hooks/ProfileContext.jsx';
import DrinkCard from '../../components/DrinkCard.jsx';
import PopUp from '../../components/PopUp.jsx';
import CustomizeDrink from './CustomizeDrink.jsx';

export default function CartScreen() {
  const { items, total, removeItem } = useCart();
  const { t } = useLanguage();
  const { setKiosk } = useProfile();
  const navigate = useNavigate();
  // The cart item currently being edited (null when the edit popup is closed)
  const [editing, setEditing] = useState(null);

  function describeItem(item) {
    if (item.drink.category === 'Food') return '';

    return [item.cupSize && t(item.cupSize), ...item.toppings.map((topping) => t(topping.name)), item.sugar && t(item.sugar), item.ice && t(item.ice),]
    .filter(Boolean)
    .join(', ');
  }

  return (
    <div className="cart-screen" role="main">
      <p className="cart-title">{t('Current Order')}</p>

      <div className="cart-list">
        {items.map((item) => (
          <DrinkCard
            key={item.cartId}
            name={t(item.drink.name)}
            image={item.drink.image_url}
            price={item.price}
            description={describeItem(item)}
            onEdit={item.isRewardItem ? undefined : () => setEditing(item)}
            onRemove={() => removeItem(item.cartId)}
          />
        ))}
      </div>

      <div className="cart-summary">
        <p className="cart-total">{t('Total:')}<strong>{`$${total.toFixed(2)}`}</strong></p>
      </div>

      <div className="cart-actions">
        <Link to="/kiosk" className="cart-link cart-back">{t('Back')}</Link>
        {/* Links can't be disabled, so show a disabled button instead when the cart is empty */}
        {items.length === 0 ? (
          <button type="button" className="cart-link cart-checkout" disabled>{t('Checkout')}</button>
        ) : (
          <button type="button" className="cart-link cart-checkout" onClick={() => { setKiosk(true); navigate('/rewards/profile-popup'); }}>{t('Checkout')}</button>
          // <Link to="/kiosk/kiosktip" className="cart-link cart-checkout">{t('Checkout')}</Link>
        )}
      </div>

      <PopUp
        showPopUp={editing !== null}
        closePopUp={() => setEditing(null)}
        width={1192}
        height={823}
        fitScreen
        labelledBy="cd-name"
      >
        {editing && (
          <CustomizeDrink
            drink={editing.drink}
            initialItem={editing}
            closeCustomize={() => setEditing(null)}
          />
        )}
      </PopUp>
    </div>
  );
}