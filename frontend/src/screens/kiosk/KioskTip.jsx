import { Link } from 'react-router-dom';
import './KioskTip.css';
import Button from '../../components/Button.jsx';
import { useCart } from '../../hooks/CartContext.jsx';
import { useLanguage } from '../../hooks/LanguageContext.jsx';
const tips = [10,15,20,25];

export default function KioskTip() {
  // Access the tipPercent, setTipPercent, tip, and grandTotal values from the CartContext 
  // to manage the tip selection and display the calculated tip and total amounts
  const { tipPercent, setTipPercent, tip, grandTotal } = useCart();
  const { t } = useLanguage();
  return (
    <div className="kiosktip" role="main">
      <p className="kiosktip-title">{t('How much would you like to tip?')}</p>
      <div className="kiosktip-row kiosktip-row-tips">
        {tips.map((percent) => (
          <Button key = {percent} variant = "black" className="kiosktip-btn" selected = {tipPercent === percent} onClick = {() => setTipPercent(percent)}>{percent}%</Button>
        ))}
      </div>
      <Button
          className="kiosktip-btn" variant = "black"
          selected={tipPercent === 0}
          onClick={() => setTipPercent(0)}
        >
          {t('No Tip')}
        </Button>
      <p className="kiosktip-total">{`${t('Tip')}: $${tip.toFixed(2)}`}</p>
      <p className="kiosktip-total">{`${t('Total')}: $${grandTotal.toFixed(2)}`}</p>
      <div className="kiosktip-row kiosktip-row-finish">
        
        <Link to="/kiosk/cart" className="kiosktip-btn kiosktip-btn-finish">{t('Back')}</Link>
        <Link to="/payment" className="kiosktip-btn kiosktip-btn-finish">{t('Finish')}</Link>
      </div>
    </div>
  );
}
