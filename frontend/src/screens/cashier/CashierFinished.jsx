import { Link, useLocation } from 'react-router-dom';
import './CashierFinished.css';
import { useCart } from '../../hooks/CartContext.jsx';
export default function Finished() {
  const {clearCart} = useCart();
  const { state } = useLocation();
  const timeCreated = state ? new Date(state.timeCreated).toLocaleString() : '';
  return (
    <div className="finished-screen" role="main">
      <p className="finished-title">Finished Screen</p>

      <div className="finished-message">
        <p>Payment Completed!</p>
        <p>Thank you for your purchase</p>
      </div>

      <div className="finished-fields">
        <p className="finished-label">Ticket ID</p>
        <div className="finished-field"><p>{state?.ticketId}</p></div>

        <p className="finished-label">Time Created</p>
        <div className="finished-field"><p>{timeCreated}</p></div>
      </div>

      <Link to="/cashier" className="finished-ok" onClick={() => clearCart()}>OK</Link>
    </div>
  );
}