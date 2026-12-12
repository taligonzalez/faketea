import { Link } from 'react-router-dom';
import ScreenFrame from '../../components/ScreenFrame.jsx';
import './CancelOrder.css';
import { useCart } from '../../hooks/CartContext.jsx';


export default function CancelOrder({closeCancelOrder, closeCancelComplete}) {
  const { clearCart } = useCart();

  return (
    <div className="cancelOrder" role="main">
      <div className="cancelorder-text"><p>Are you sure this order should be canceled?</p></div>
      <button onClick={() => { clearCart(); closeCancelOrder(); closeCancelComplete(); }} className="cancelorder-btn">Yes</button>
<button onClick={() => closeCancelOrder()} className="cancelorder-btn">No</button>

      
    </div>
  );
}