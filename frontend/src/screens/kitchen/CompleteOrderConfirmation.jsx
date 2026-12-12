import { Link } from 'react-router-dom';
import ScreenFrame from '../../components/ScreenFrame.jsx';
import './CompleteOrderConfirmation.css';

export default function CompleteOrderConfirmation() {
  return (
    <ScreenFrame width={1085} height={685} name="Complete Order Confirmation" role="main">
      <div className="completeorderconfirmation-text"><p>Are you certain order [ID] has been completed?</p></div>
      <Link to="/kitchen" className="completeorderconfirmation-btn" style={{ top: 264 }}>Yes</Link>
      <Link to="/kitchen" className="completeorderconfirmation-btn" style={{ top: 424 }}>No</Link>
    </ScreenFrame>
  );
}
