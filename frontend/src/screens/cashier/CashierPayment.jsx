import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createOrder, updateProfile } from '../../api.js';
import { useCart } from '../../hooks/CartContext.jsx';
import { useProfile } from '../../hooks/ProfileContext.jsx'
import {Link} from 'react-router-dom';
import '../kiosk/PaymentScreen.css';

export default function PaymentScreen() {
  const navigate = useNavigate();
  const { items, tipPercent, appliedReward } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { user, signIn, setSelectedProfileReward } = useProfile();

  const pay = async (paymentMethod) => {
    // IGNORES DOUBLE TAP, DOES NOT CREATE MORE THAN ONCE
    if (submitting) return;
    if (items.length === 0) {
      setError('The order is empty.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const order = await createOrder({
        tipPercent,
        items: items.map((item) => ({
          idDrink: item.drinkId,
          idToppings: item.toppings.map((topping) => topping.id),
          cupSize: item.cupSize ?? 'Medium',
          sugar: item.sugar,
          ice: item.temp,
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

      // GETS TICKET ID AND TIMESTAMP
      navigate('/cashier/finished', {
        state: {
          ticketId: order.ticketNumber ?? order.ticketId ?? order.ticket_id ?? order.ticket_number,
          timeCreated: order.timeCreated ?? order.time_created ?? new Date().toISOString(),
        },
      });
    } catch (err) {
      console.error(err);
      setError('Could not complete the payment. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="pay-screen" role="main">
      <p className="pay-title">Payment Screen</p>
      <div className="pay-body">
        <p className="pay-prompt">Select your payment method:</p>
        <div className="pay-options">
          <button type="button" className="pay-link" disabled={submitting} onClick={() => pay('cash')}>Cash</button>
          <button type="button" className="pay-link" disabled={submitting} onClick={() => pay('card')}>Credit/Debit</button>
        </div>
        {/* Add inline content centering for styling,  */}
        <Link to="/cashier"  className="kiosktip-btn kiosktip-btn-finish">Back</Link>
        {error && <p className ="payAlert" role="alert">{error}</p>}
      </div>
    </div>
  );
}