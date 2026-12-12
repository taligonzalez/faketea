import { Link } from 'react-router-dom';
import '../kiosk/KioskTip.css';
import Button from '../../components/Button.jsx';
import { useCart } from '../../hooks/CartContext.jsx';
const tips = [10,15,20,25];

export default function TipScreen() {
  const { tipPercent, setTipPercent, tip, grandTotal } = useCart();
  return (
    <div className="kiosktip" role="main">
      <p className="kiosktip-title">How much would you like to tip?</p>
      <div className="kiosktip-row kiosktip-row-tips">
        {tips.map((percent) => (
          <Button key = {percent} variant = "black" className="kiosktip-btn" selected = {tipPercent === percent} onClick = {() => setTipPercent(percent)}>{percent}%</Button>
        ))}
      </div>
      <p className="kiosktip-total">Tip: ${tip.toFixed(2)}</p>
      <p className="kiosktip-total">Total: ${grandTotal.toFixed(2)}</p>
      <div className="kiosktip-row kiosktip-row-finish">
        <Button
          className="kiosktip-btn" variant = "black"
          selected={tipPercent === 0}
          onClick={() => setTipPercent(0)}
        >
          No Tip
        </Button>
        <Link to="/cashier" className="kiosktip-btn kiosktip-btn-finish">Back</Link>
        <Link to="/cashier/payment" className="kiosktip-btn kiosktip-btn-finish">Finish</Link>
      </div>
    </div>
  );
}
