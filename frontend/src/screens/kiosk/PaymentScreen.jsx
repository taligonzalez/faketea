import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './PaymentScreen.css';
import { useCart } from '../../hooks/CartContext.jsx';
import { useLanguage } from '../../hooks/LanguageContext.jsx';
import { useProfile } from '../../hooks/ProfileContext.jsx';
import { createOrder, updateProfile } from '../../api.js';
import { Link } from 'react-router-dom';

export default function PaymentScreen() {
  // Use the useNavigate hook from react-router-dom to programmatically navigate to the Finished screen only after a successful order submission
  const navigate = useNavigate();
  // Access the items and tipPercent function from the CartContext to handle the order submission and reset the cart after a successful order
  const { items, tipPercent, appliedReward } = useCart();
  // State variables for handling the submission state and any errors that may occur during the order submission process
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const { t } = useLanguage();
  const { user, signIn, setSelectedProfileReward } = useProfile();

  // Function to handle the order submission process, which sends the order data to the backend 
  // via the api.js call and navigates to the Finished screen upon success
  
  
  
  
  
  const pay = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const order = await createOrder({
        tipPercent,
        items: items.map((item) => ({
          idDrink: item.drink.id_drink,
          idToppings: item.toppings.map((topping) => topping.id_topping),
          cupSize: item.cupSize ?? 'Medium',
          sugar: item.sugar,
          ice: item.ice,
          price: item.price,
        })),
      });

      if (user && user.id_profile !== 0) {
        const earnedPoints = items.reduce((sum, item) => {
          const toppingCount = Array.isArray(item.toppings) ? item.toppings.length : 0;
          return sum + 2 + toppingCount;
        }, 0);

        const redeemedCost = appliedReward ? Number(appliedReward.point_cost) : 0;

        const updatedUser = {
          ...user,
          reward_points: Math.max(0, Number(user.reward_points) + earnedPoints - redeemedCost),
        };

        signIn(updatedUser);
        await updateProfile(user.id_profile, updatedUser);
      }

      setSelectedProfileReward(null);

      navigate('/payment/finished', { state: order });
    } catch {
      setError('Could not place your order. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="pay-screen" role="main">
      <p className="pay-title">{t('Payment Screen')}</p>
      <div className="pay-body">
        <p className="pay-prompt">{t('Select your payment method:')}</p>
        {error && <p>{error}</p>}
        <div className="pay-options">
          <button type="button" className="pay-link" disabled={submitting || items.length === 0} onClick={pay}>{t('Cash')}</button>
          <button type="button" className="pay-link" disabled={submitting || items.length === 0} onClick={pay}>{t('Credit/Debit')}</button>
        </div>
        <Link to="/kiosk/cart"  className="kiosktip-btn kiosktip-btn-finish">Back</Link>
      </div>
    </div>
  );
}
