import { Link, useNavigate } from 'react-router-dom';
import './Cashier.css';
import {useState} from 'react';
import PopUp from '../../components/PopUp.jsx';
import CancelOrder from './CancelOrder.jsx'
import CancelComplete from './CancelComplete.jsx'
import { useCart } from '../../hooks/CartContext.jsx';
import { useProfile } from '../../hooks/ProfileContext.jsx'

// DISPLAYS ORDER
const getDetails = (item) => [
  item.cupSize ?? 'Medium',
  item.sugar,
  ...(item.toppings ?? []).map((t) => t.name),
  item.temp,
].filter(Boolean);

export default function Cashier() {
  const { items, total, removeItem } = useCart();
  const { setKiosk } = useProfile();
  const navigate = useNavigate();
  const [showCancelOrder, setShowCancelOrder] = useState(false);
  const [showCancelComplete, setShowCancelComplete] = useState(false);

  return (
    <div className="cashier" role="main">
      <p className="cashier-title">Current Order</p>
      <div className="cashier-list">
        {items.length === 0 && <p className="cashier-text">No items yet</p>}
        {items.map((item) => (
          <div key={item.cartId} className="cashier-item">
            <div>
              <p className="cashier-text cashier-text-head">{item.name}</p>
              {getDetails(item).map((d, i) => (
                <p key={i} className="cashier-text">{d}</p>
              ))}
            </div>
            <div className="cashier-item-right">
              <p className="cashier-text">${item.price.toFixed(2)}</p>
              <div className="cashier-item-actions">
                <button
                  type="button"
                  className="cashier-item-btn"
                  aria-label={`Edit ${item.name}`}
                  onClick={() => navigate('/cashier/add-item', { state: { editItem: item } })}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="cashier-item-btn cashier-item-remove"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => removeItem(item.cartId)}
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="cashier-title cashier-total">Total: ${total.toFixed(2)}</p>
      <div className="cashier-actions">
        <Link to="/cashier/add-item" className="cashier-btn">Add Item</Link>
        <button onClick={()=>setShowCancelOrder(true)} className="cashier-btn">Clear Order</button>
        <button onClick={() => {setKiosk(false); navigate('/rewards/profile-popup'); }} className="cashier-btn">Finish Order</button>
      </div>
      <PopUp showPopUp={showCancelOrder} closePopUp={() => setShowCancelOrder(false)} width={1100} height={700} fitScreen>
              <CancelOrder closeCancelOrder={() => setShowCancelOrder(false)} closeCancelComplete={() => setShowCancelComplete(true)}/>
            </PopUp>

      <PopUp showPopUp={showCancelComplete} closePopUp={() => setShowCancelComplete(false)} width={1100} height={700} fitScreen>
              <CancelComplete closeCancelComplete={() => setShowCancelComplete(false)}/>
            </PopUp>
    </div>
  );
}