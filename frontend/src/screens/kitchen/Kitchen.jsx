import './Kitchen.css';
import {useState, useEffect} from 'react';
import {getOutOfStock, getRunningLow, getPendingOrders, completeOrder} from '../../api.js';
import OrderCard from '../../components/OrderCard.jsx';

//How often the kitchen display re-fetches orders and inventory (ms)
const REFRESH_MS = 5000;



function CompleteButton({ left, top }) {
  return (
    <button type="button" className="kitchen-complete" style={{ left, top }}>Complete Order</button>
  );
}

//Takes in the order data (drink rows for all pending orders) and combines the data into one order to be displayed on an order card
function showTicket(orderRows){
  const tickets = new Map();
  for (const orderR of orderRows){
    const key = `${orderR.ticket_number}-${orderR.time_created_at}`;
    if(!tickets.has(key)){
      tickets.set(key, {key, ticket: orderR.ticket_number, createdAt: orderR.time_created_at, drinks: [] });
      tickets.get(key).drinks.push(orderR);

    }
    else{
      tickets.get(key).drinks.push(orderR);
    }
    


  }
  let nTickets = [...tickets.values()];
  return nTickets;
}



export default function Kitchen() {
  const [outOfStock, setOutOfStock] = useState([]);
  const [runningLow, setRunningLow] = useState([]);
  const [error, setError] = useState(null);
  const [orders, setOrders]=useState([]);
  const [currTime, setCurrTime] = useState(Date.now()); //ms
  
  useEffect(() => {
    const mainTime = setInterval(() => setCurrTime(Date.now()),1000);
    return () => clearInterval(mainTime);
  }, []);

  //Fetch pending orders and inventory alerts from the database, then re-fetch every few seconds
  //so new orders and stock changes show up without reloading the page
  useEffect(() => {
    const load = () => {
      getPendingOrders()
        .then(setOrders)
        .catch((err) => setError(err.message));
      getOutOfStock()
        .then(setOutOfStock)
        .catch((err) => setError(err.message));
      getRunningLow()
        .then(setRunningLow)
        .catch((err) => setError(err.message));
    };
    load();
    const refresh = setInterval(load, REFRESH_MS);
    return () => clearInterval(refresh);
  }, []);

  //Takes in the order data (which has already gone through showTicket), changes status to completed, and removes from the display
  const completeTheOrder = (ord) => {
  const ids = ord.drinks.map((drink) => drink.id_order);
  completeOrder(ids)
    .then(() => setOrders((rows)=> rows.filter((row) => !ids.includes(row.id_order))))
    .catch((err) => setError(err.message));
  };

  return (
    <div className="kitchen" role="main">
      {/* Left sidebar: inventory alerts */}
      <div className="kitchen-sidebar">
        <section className="kitchen-stock">
          <h2 className="kitchen-stock-title">Out of Stock</h2>
          <div className="kitchen-box">
            {outOfStock.map((item) => (
              <p key={item.name} className="kitchen-item">{item.name}</p>
            ))}
          </div>
        </section>
        <section className="kitchen-stock">
          <h2 className="kitchen-stock-title">Running Low</h2>
          <div className="kitchen-box">
            {runningLow.map((item) => (
              <p key={item.name} className="kitchen-item">{item.name}</p>
            ))}
          </div>
        </section>
      </div>

      {/* Right: pending order cards, wrap into as many columns as fit */}
      <section className="kitchen-orders">
        {showTicket(orders).map((order) => (
          <OrderCard key={order.key} orderContent={order} currentTime={currTime} closeCard={() => completeTheOrder(order)} />
        ))}
      </section>
    </div>
  );
}
