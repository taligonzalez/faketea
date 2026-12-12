import { Link } from 'react-router-dom';
import ScreenFrame from '../../components/ScreenFrame.jsx';
import './EditMenuItems.css';
import {useCallback, useState, useEffect} from 'react';
import PopUp from '../../components/PopUp.jsx';
import AddDrink from './AddDrink.jsx';
import AddTopping from './AddTopping.jsx';
import {getIngredientsByDrinkName} from '../../api.js';

export default function EditMenuItems() {
  const [showAddDrink, setShowAddDrink] = useState(false);
  const [showAddTopping, setShowAddTopping] = useState(false);

  const [selectedDrink, setSelectedDrink] = useState(null);
  const [selectedTopping, setSelectedTopping] = useState(null);

  const [drinks, setDrinks] = useState([]);
  const [toppings, setToppings] = useState([]);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [loadingTopping, setLoadingTopping] = useState(true);

  const fetchItems = useCallback(async () => {
    try {
      const [responseMenu, responseToppings] = await Promise.all([
        fetch('/api/managerEditMenu/getdrinks'),
        fetch('/api/managerEditMenu/gettoppings'),
      ]);
      if (!responseMenu.ok || !responseToppings.ok) {
        throw new Error('Could not refresh the drink and topping menus.');
      }

      const [dataMenu, dataToppings] = await Promise.all([
        responseMenu.json(),
        responseToppings.json(),
      ]);
      const drinksWithIngredients = await Promise.all(
        dataMenu.map(async (drink) => {
          try {
            const ingredientsData = await getIngredientsByDrinkName(drink.name);
            const ingredientsList = Array.isArray(ingredientsData)
              ? ingredientsData.map((ing) => ing.name || ing.ingredient || ing)
              : [];
            return { ...drink, ingredients: ingredientsList };
          } catch (err) {
            console.error(`Error fetching ingredients for ${drink.name}:`, err);
            return { ...drink, ingredients: [] };
          }
        })
      );

      setDrinks(drinksWithIngredients);
      setToppings(dataToppings);
    } catch (err) {
      console.error('Error fetching item data:', err);
    } finally {
      setLoadingMenu(false);
      setLoadingTopping(false);
    }
  }, []);

  useEffect(() => {
    void fetchItems();
  }, [fetchItems]);


  return (
    // <ScreenFrame width={1440} height={1024} name="Edit Menu Items (Manager)">
    <div className="editmenu" role="main">
        <div className="editmenu-header">

            <p className="editmenu-title">Edit Menu Items</p>
                <div className="editmenu-actions">
                    <button onClick={()=>{setSelectedDrink(null); setShowAddDrink(true)}} className="editmenu-btn"> Add Drink</button>
                    <button onClick={()=>{setSelectedTopping(null); setShowAddTopping(true)}} className="editmenu-btn"> Add Topping</button>
                    <Link to="/manager" className="editmenu-btn"> Back to Manager </Link>
                </div>
            </div>
        <div className="editmenu-subheaders">
            <p className="editmenu-sub">Drink Menu</p>
            <p className="editmenu-sub">Topping Menu</p>
        </div>
            <div className="editmenu-over-panel">
                <div className="editmenu-panel" >{/*style={{ left: 45, top: 184, width: 784, height: 562, maxHeight:'562px', overflowY: 'auto', position: 'absolute' }}> */}
                    <table className="editmenu-table" border="1" cellPadding="10" style={{ borderCollapse: 'separate', width: '100%' }}>
                        <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Price</th>
                            <th>Available Hot</th>
                            <th>Non Caffeinated</th>
                            <th>Category</th>
                            <th>Ingredients</th>
                        </tr>
                        </thead>
                        <tbody>
                            {loadingMenu ? (<tr><td colSpan="6">Loading...</td></tr>) : 
                            drinks.map((drink) => (
                            <tr key={drink.id_drink}
                                onClick={() => {setSelectedDrink(drink); setShowAddDrink(true);console.log(drink);}}
                                >
                                <td>
                                    {drink.id_drink}</td>
                                <td>
                                    {drink.name}</td>
                                <td>
                                    {drink.price}</td>
                                <td>
                                    {drink.hot_available ? "Yes" : "No"}</td>
                                <td>
                                    {drink.is_non_caffeinated ? "Yes" : "No"}</td>
                                <td>
                                    {drink.category}</td>
                                <td>
                                {drink.ingredients && Array.isArray(drink.ingredients) ? drink.ingredients.map(ing => ing.name || ing.ingredient || JSON.stringify(ing)).join(', ') : 'None'}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>  

            <div className="editmenu-panel">
                <table className="editmenu-table" border="1" cellPadding="10" style={{ borderCollapse: 'separate', width: '100%' }}>
                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Price</th>
                    </tr>
                    </thead>
                    <tbody>
                        {loadingTopping ? (<tr><td colSpan="6">Loading...</td></tr>) : 
                        toppings.map((topping) => (
                        <tr key={topping.id_topping}
                            onClick={() => {setSelectedTopping(topping); setShowAddTopping(true);}}>
                            <td>
                                {topping.id_topping}</td>
                            <td>
                                {topping.name}</td>
                            <td>
                                {topping.price}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>  
        </div>

        <PopUp showPopUp={showAddDrink} closePopUp={() => setShowAddDrink(false)} width={1440} height={1024} fitScreen>
            <AddDrink drink={selectedDrink} closeAddDrink={() => setShowAddDrink(false)} onSaved={fetchItems}/>
        </PopUp>
        <PopUp showPopUp={showAddTopping} closePopUp={() => setShowAddTopping(false)} width={1440} height={1024} fitScreen>
            <AddTopping topping={selectedTopping} closeAddTopping={() => setShowAddTopping(false)} onSaved={fetchItems}/>
        </PopUp>
    </div>
  );
}
