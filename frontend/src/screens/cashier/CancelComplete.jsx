import './CancelOrder.css';

export default function CancelComplete({closeCancelComplete}) {
  return (
    <div className="cancelOrder" role="main">
      <div className="cancelorder-text"><p>Order has been cancelled.</p></div>
      <button onClick={()=>closeCancelComplete()} className="cancelorder-btn">OK</button>
    </div>
  );
}
