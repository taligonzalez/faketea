import { Link, useLocation } from 'react-router-dom';
import './Finished.css';
import { useCart } from '../../hooks/CartContext.jsx';
import { useLanguage } from '../../hooks/LanguageContext.jsx';
export default function Finished() {
  // Access the clearCart function from the CartContext to reset the cart from the previous order when the user navigates back to the kiosk
  const {clearCart} = useCart();
  const { t } = useLanguage();
  // Access the state passed from the PaymentScreen to display the order number and time created
  const { state } = useLocation();
  const timeCreated = state ? new Date(state.timeCreated).toLocaleString() : '';
  return (
    <div className="finished-screen" role="main">
      <p className="finished-title">{t('Finished Screen')}</p>

      <div className="finished-message">
        <p>{t('Payment Completed!')}</p>
        <p>{t('Thank you for your purchase')}</p>
      </div>

      <div className="finished-fields">
        <p className="finished-label">{t('Order Number')}</p>
        <div className="finished-field"><p>{state?.ticketNumber}</p></div>

        <p className="finished-label">{t('Time Created')}</p>
        <div className="finished-field"><p><time dateTime={state?.timeCreated}>{timeCreated}</time></p></div>
      </div>

      <Link to="/kiosk" className="finished-ok" onClick={() => clearCart()}>{t('OK')}</Link>
    </div>
  );
}
