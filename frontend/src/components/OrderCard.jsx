import { getToppings } from '../api.js';
import {useState, useEffect} from 'react';

//Outputs a list of all the toppings for a particular drink
function showToppings(toppingArr, offeredToppings){
  if(!toppingArr || toppingArr.length===0){
    return "";
  }
  else{
    let orderToppings = [];
    for(let i=0; i<toppingArr.length; i++){
      let index = offeredToppings.find((topp)=> topp.id_topping === toppingArr[i]);
      if(index){
        orderToppings[i] = index.name;
      }
      else{
        orderToppings[i] = "Unknown";
      }
    }
    return orderToppings.join(", ");
  }
}

//Display for the sugar level on the order
function showSugar(sugarLvl){
  if(sugarLvl===0){
    return "0%";
  }
  else if(sugarLvl===1){
    return "25%";
  }
  else if(sugarLvl===2){
    return "50%";
  }
  else if(sugarLvl===3){
    return "75%";
  }
  else if(sugarLvl===4){
    return "100%";
  }
  else if(sugarLvl===5){
    return "125%";
  }
  else{
    return "Unknown";
  }
}

//Display for the ice level on the order
function showIce(iceLvl,hot){
  if(hot && iceLvl==0){
    return "Hot Chosen";
  }
  if(iceLvl===0){
    return "None";
  }
  else if(iceLvl===1){
    return "Light";
  }
  else if(iceLvl===2){
    return "Regular";
  }
  else{
    return "Unknown";
  }
  
}


//Takes the current time in milliseconds and the create time of the order and returns the amount of hours and minutes since the creation of the order
function getTimer(currTime, createTime){
  const cTime = new Date(createTime).getTime();
  const minutes = Math.floor((currTime-cTime)/60000);
  const seconds =  Math.floor((currTime-cTime)/1000);

  const timerHours = Math.floor(minutes/60);
  const timerMinutes = minutes%60;
  const timerSeconds = seconds%60;

  let finalHour;
  let finalMin;
  let finalSec;
  
  if(timerSeconds==0){
    finalSec = "00";
  }
  else if(timerSeconds<10){
    finalSec ="0"+timerSeconds; 
  }
  else{
    finalSec = ""+timerSeconds;
  }
  
  if(timerHours==0){
    finalHour = "00";
  }
  else if(timerHours<10){
    finalHour ="0"+timerHours; 
  }
  else{
    finalHour = ""+timerHours;
  }

  if(timerMinutes==0){
    finalMin = "00";
  }
  else if(timerMinutes<10){
    finalMin = "0"+timerMinutes;
  }
  else{
    finalMin = ""+timerMinutes;
  }
  
  
  
  const finalTimer = finalHour+":"+finalMin+":"+finalSec;
  
  return finalTimer;
}
  
//Takes the current time in milliseconds and the create time of the order and returns amount of minutes it has been since the creation of the order
function getMinutes(currTime, createTime){
  const cTime = new Date(createTime).getTime();
  const minutes = Math.floor((currTime-cTime)/60000); 

  return minutes;
}
  


//Visual component for the Kitchen Display screen. Makes the order card that contains an order.
export default function OrderCard({orderContent, currentTime, closeCard }) {
  
    const [toppings, setToppings] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
      getToppings()
        .then(setToppings)
        .catch((err) => setError(err.message));
    }, []);

    return (
    

    <div className="kitchen-card">
      <div className={"kitchen-card-header"}>
        <span></span>
        <div className={`kitchen-card-status ${getMinutes(currentTime, orderContent.createdAt) >= 10 ? 'kitchen-card-status--red' : ''}`}>
          <div className="status-ticket-num">
            {orderContent.ticket}
          </div>
          <div className="status-time">
            {getTimer(currentTime, orderContent.createdAt)}
          </div>
          
        
        </div>
        <span></span>
      </div>
        {orderContent.drinks.map((drink) => (
        <div key={drink.id_order} className="kitchen-card-drink">
          <p className="kitchen-card-drink-name">{drink.drink_name ?? 'Unknown drink'}</p>
          <p className="kitchen-card-cup-size">Cup Size: {drink.cup_size ?? 'Medium'}</p>
          <p className="kitchen-card-toppings">Toppings: {showToppings(drink.id_toppings, toppings)}</p>
          <p className="kitchen-card-sugar">Sugar Level: {showSugar(drink.sugar_level)}</p>
          <p className="kitchen-card-ice">Ice Level: {showIce(drink.ice_level, drink.hot_chosen)}</p>
         
        </div>
      ))}
      <div className="butt">
      <button onClick={closeCard} type="button" className="kitchen-complete-butt">Complete Order</button>
      </div>
    </div>
  );
}
