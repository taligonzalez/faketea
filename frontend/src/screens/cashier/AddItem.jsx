// import { useEffect, useMemo, useState } from 'react';
// import { useNavigate, useLocation } from 'react-router-dom';
// import Dropdown from '../../components/Dropdown.jsx';
// import { getDrinks, getToppings } from '../../api.js';
// import { useCart } from '../../hooks/CartContext.jsx';
// import './AddItem.css';

// const iceOptions = ['No Ice', 'Light Ice', 'Regular Ice'];
// const sugars = ['0% Sugar', '25% Sugar', '50% Sugar', '75% Sugar', '100% Sugar'];

// export default function AddItem() {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const { addItem, removeItem } = useCart();
//   const editItem = location.state?.editItem ?? null;

//   const [drinks, setDrinks] = useState([]);
//   const [toppings, setToppings] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [loadError, setLoadError] = useState('');

//   // CURRENT SELECTIONS
//   const [drink, setDrink] = useState(null);
//   const [selectedToppings, setSelectedToppings] = useState([]);
//   const [temp, setTemp] = useState(null);
//   const [sugar, setSugar] = useState(0);
//   const [formError, setFormError] = useState('');

//   useEffect(() => {
//     let cancelled = false;
//     async function load() {
//       try {
//         const [d, t] = await Promise.all([getDrinks(), getToppings()]);
//         if (cancelled) return;
//         setDrinks(d);
//         setToppings(t);

//         // SHOWS PREVIOUS SELECTIONS WHEN EDITING ITEM
//         if (editItem) {
//           setDrink(d.find((x) => x.id_drink === editItem.drinkId) ?? null);
//           const ids = (editItem.toppings ?? []).map((x) => x.id);
//           setSelectedToppings(t.filter((x) => ids.includes(x.id_topping)));
//           setTemp(editItem.temp ?? null);
//           const s = sugars.indexOf(editItem.sugar);
//           setSugar(s === -1 ? null : s);
//         }
//       } 
//       catch (err) {
//         console.error(err);
//         if (!cancelled) setLoadError('Could not load the menu. Is the backend running?');
//       } 
//       finally {
//         if (!cancelled) setLoading(false);
//       }
//     }
//     load();
//     return () => { cancelled = true; };
//   }, []);


//   const categories = useMemo(() => {
//     const map = new Map();
//     drinks.forEach((d) => {
//       const key = d.category || 'Drinks';
//       if (!map.has(key)) map.set(key, []);
//       map.get(key).push(d);
//     });
//     return [...map.entries()].map(([name, list]) => ({ name, list }));
//   }, [drinks]);

//   const toggleTopping = (t) =>
//     setSelectedToppings((prev) =>
//       prev.some((p) => p.id_topping === t.id_topping)
//         ? prev.filter((p) => p.id_topping !== t.id_topping)
//         : [...prev, t]
//     );

//   const chooseDrink = (d) => {
//     setDrink(d);
//     setFormError('');
    
//     // HOT OPTION
//     if (temp === 'Make Hot' && !d.hot_available) setTemp(null);
//   };


//   const temps = drink?.hot_available ? [...iceOptions, 'Make Hot'] : iceOptions;


//   const price = (row) => Number(row.price) || 0;
//   const itemPrice = drink ? price(drink) + selectedToppings.reduce((sum, t) => sum + price(t), 0) : 0;

//   const resetForm = () => {
//     setDrink(null);
//     setSelectedToppings([]);
//     setTemp(null);
//     setSugar(0);
//     setFormError('');
//   };

//   const handleAdd = () => {
//     if (!drink) {
//       setFormError('Please choose a base drink.');
//       return;
//     }

//     // EDIT ITEM
//     if (editItem) removeItem(editItem.cartId);

//     addItem({
//       drinkId: drink.id_drink,
//       name: drink.name,
//       price: itemPrice,
//       toppings: selectedToppings.map((t) => ({ id: t.id_topping, name: t.name, price: price(t) })),
//       temp,
//       sugar: sugar === null ? null : sugars[sugar],
//     });
//     navigate('/cashier');
//   };

//   const handleCancel = () => {
//     resetForm();
//     navigate('/cashier');
//   };

//   if (loading) return <div className="additem"><p className="additem-h">Loading menu...</p></div>;
//   if (loadError) return <div className="additem"><p className="additem-h">{loadError}</p></div>;

//   return (
//     <div className="additem">
//       <section className="additem-col">
//         <p className="additem-h">Base Drink</p>
//         <div className="additem-base">
//           {categories.map(({ name, list }) => (
//             <div key={name} className="additem-dd-pos">
//               <Dropdown
//                 label={name}
//                 options={list.map((d) => d.name)}
//                 // only show a selection in the dropdown that holds the chosen drink
//                 value={drink && list.includes(drink) ? drink.name : null}
//                 onChange={(opt) => chooseDrink(list.find((d) => d.name === opt))}
//               />
//             </div>
//           ))}
//         </div>
//       </section>

//       <section className="additem-col">
//         <p className="additem-h">Toppings</p>
//         <div className="additem-scroll">
//           {toppings.map((t) => {
//             const on = selectedToppings.some((p) => p.id_topping === t.id_topping);
//             return (
//               <button
//                 key={t.id_topping}
//                 type="button"
//                 className={`additem-btn additem-topping${on ? ' is-selected' : ''}`}
//                 aria-pressed={on}
//                 onClick={() => toggleTopping(t)}
//               >
//                 {t.name}
//               </button>
//             );
//           })}
//         </div>
//       </section>

//       <section className="additem-col">
//         <p className="additem-h">Temperature</p>
//         <div className="additem-temps">
//           {temps.map((t) => (
//             <button
//               key={t}
//               type="button"
//               className={`additem-btn additem-temp${temp === t ? ' is-selected' : ''}`}
//               aria-pressed={temp === t}
//               onClick={() => setTemp(temp === t ? null : t)}
//             >
//               {t}
//             </button>
//           ))}
//         </div>

//         <p className="additem-h additem-h-sugar">Sugar Level</p>
//         <div className="additem-sugars">
//           {sugars.map((s, i) => (
//             <div key={s} className="additem-check">
//               <input
//                 type="checkbox"
//                 id={`additem-sugar-${i}`}
//                 checked={sugar === i}
//                 onChange={() => setSugar(sugar === i ? null : i)}
//               />
//               <label htmlFor={`additem-sugar-${i}`}>{s}</label>
//             </div>
//           ))}
//         </div>

//         {formError && <p role="alert">{formError}</p>}

//         <div className="additem-actions">
//           <button type="button" className="additem-btn additem-big additem-add" onClick={handleAdd}>
//             {editItem ? 'Save Changes' : 'Add to Order'}
//           </button>
//           <button type="button" className="additem-btn additem-big additem-cancel" onClick={handleCancel}>
//             Cancel Item
//           </button>
//         </div>
//       </section>

//       <div className="additem-total-bar">
//         <p className="additem-h additem-total">
//           {drink ? `${drink.name}: ` : 'Total: '}${itemPrice.toFixed(2)}
//         </p>
//       </div>
//     </div>
//   );
// }

import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Dropdown from '../../components/Dropdown.jsx';
import { getDrinks, getToppings } from '../../api.js';
import { useCart } from '../../hooks/CartContext.jsx';
import './AddItem.css';

const iceOptions = ['No Ice', 'Light Ice', 'Regular Ice'];
const sugars = ['0% Sugar', '25% Sugar', '50% Sugar', '75% Sugar', '100% Sugar', '125% Sugar'];
const cupSizes = ['Small', 'Medium', 'Large'];

export default function AddItem() {
  const navigate = useNavigate();
  const location = useLocation();
  const { addItem, removeItem } = useCart();
  const editItem = location.state?.editItem ?? null;

  const [drinks, setDrinks] = useState([]);
  const [toppings, setToppings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // CURRENT SELECTIONS
  const [drink, setDrink] = useState(null);
  const [cupSize, setCupSize] = useState('Medium');
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [temp, setTemp] = useState('Regular Ice');
  const [sugar, setSugar] = useState(4);
  const [quantity, setQuantity] = useState(1);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [d, t] = await Promise.all([getDrinks(), getToppings()]);
        if (cancelled) return;
        setDrinks(d);
        setToppings(t);

        // SHOWS PREVIOUS SELECTIONS WHEN EDITING ITEM
        if (editItem) {
          setDrink(d.find((x) => x.id_drink === editItem.drinkId) ?? null);
          setCupSize(editItem.cupSize ?? 'Medium');
          const ids = (editItem.toppings ?? []).map((x) => x.id);
          setSelectedToppings(t.filter((x) => ids.includes(x.id_topping)));
          setTemp(editItem.temp ?? 'Regular Ice');
          const s = sugars.indexOf(editItem.sugar);
          setSugar(s === -1 ? 4 : s);
        }
      } 
      catch (err) {
        console.error(err);
        if (!cancelled) setLoadError('Could not load the menu. Is the backend running?');
      } 
      finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);


  const categories = useMemo(() => {
    const map = new Map();
    drinks.forEach((d) => {
      const key = d.category || 'Drinks';
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(d);
    });
    return [...map.entries()].map(([name, list]) => ({ name, list }));
  }, [drinks]);

  const toggleTopping = (t) =>
    setSelectedToppings((prev) =>
      prev.some((p) => p.id_topping === t.id_topping)
        ? prev.filter((p) => p.id_topping !== t.id_topping)
        : [...prev, t]
    );

  const chooseDrink = (d) => {
    setDrink(d);
    setFormError('');
    
    // HOT OPTION
    if (temp === 'Make Hot' && !d.hot_available) setTemp('Regular Ice');
  };


  const temps = drink?.hot_available ? [...iceOptions, 'Make Hot'] : iceOptions;


  const price = (row) => Number(row.price) || 0;
  const sizeAdjustment = cupSize === 'Small' ? -0.5 : cupSize === 'Large' ? 0.5 : 0;
  const itemPrice = drink
    ? Math.round((price(drink) + selectedToppings.reduce((sum, t) => sum + price(t), 0) + sizeAdjustment) * 100) / 100
    : 0;

  const resetForm = () => {
    setDrink(null);
    setCupSize('Medium');
    setSelectedToppings([]);
    setTemp('Regular Ice');
    setSugar(4);
    setQuantity(1);
    setFormError('');
  };

  const handleAdd = () => {
    if (!drink) {
      setFormError('Please choose a base drink.');
      return;
    }

    const item = {
      drinkId: drink.id_drink,
      name: drink.name,
      cupSize,
      price: itemPrice,
      toppings: selectedToppings.map((t) => ({ id: t.id_topping, name: t.name, price: price(t) })),
      temp,
      sugar: sugar === null ? null : sugars[sugar],
    };

    if (editItem) {
      removeItem(editItem.cartId);
      addItem(item);
    } else {
      for (let i = 0; i < quantity; i += 1) {
        addItem(item);
      }
    }
    navigate('/cashier');
  };

  const handleCancel = () => {
    resetForm();
    navigate('/cashier');
  };

  if (loading) return <div className="additem" role="main"><p className="additem-h">Loading menu...</p></div>;
  if (loadError) return <div className="additem" role="main"><p className="additem-h">{loadError}</p></div>;

  return (
    <div className="additem" role="main">
      <section className="additem-col">
        <p className="additem-h">Base Drink</p>
        <div className="additem-base">
          {categories.map(({ name, list }) => {
            const hasSelection = drink && list.includes(drink);
            return (
              <div key={name} className="additem-dd-pos">
                <Dropdown
                  label={name}
                  options={list.map((d) => d.name)}
                  // only show a selection in the dropdown that holds the chosen drink
                  value={hasSelection ? drink.name : null}
                  className={hasSelection ? 'dd--selected' : ''}
                  onChange={(opt) => chooseDrink(list.find((d) => d.name === opt))}
                />
              </div>
            );
          })}
        </div>
      </section>

      <section className="additem-col">
        <p className="additem-h">Size</p>
        <div className="additem-sizes" role="group" aria-label="Cup size">
          {cupSizes.map((size) => (
            <button
              key={size}
              type="button"
              className={`additem-btn additem-size${cupSize === size ? ' is-selected' : ''}`}
              aria-pressed={cupSize === size}
              onClick={() => setCupSize(size)}
            >
              {size}
            </button>
          ))}
        </div>
        <p className="additem-h">Toppings</p>
        <div className="additem-scroll">
          {toppings.map((t) => {
            const on = selectedToppings.some((p) => p.id_topping === t.id_topping);
            return (
              <button
                key={t.id_topping}
                type="button"
                className={`additem-btn additem-topping${on ? ' is-selected' : ''}`}
                aria-pressed={on}
                onClick={() => toggleTopping(t)}
              >
                {t.name}
              </button>
            );
          })}
        </div>
      </section>

      <section className="additem-col">
        <p className="additem-h">Temperature</p>
        <div className="additem-temps">
          {temps.map((t) => (
            <button
              key={t}
              type="button"
              className={`additem-btn additem-temp${temp === t ? ' is-selected' : ''}`}
              aria-pressed={temp === t}
              onClick={() => setTemp(temp === t ? null : t)}
            >
              {t}
            </button>
          ))}
        </div>

        <p className="additem-h additem-h-sugar">Sugar Level</p>
        <div className="additem-sugars">
          {sugars.map((s, i) => (
            <div key={s} className="additem-check">
              <input
                type="checkbox"
                id={`additem-sugar-${i}`}
                checked={sugar === i}
                onChange={() => setSugar(sugar === i ? null : i)}
              />
              <label htmlFor={`additem-sugar-${i}`}>{s}</label>
            </div>
          ))}
        </div>

        {formError && <p role="alert" className='drinkAlert'>{formError}</p>}

        <div className="additem-actions">
          <div className="additem-add-row">
            {!editItem && (
              <div className="additem-quantity" role="group" aria-label="Quantity">
                <button
                  type="button"
                  onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                  disabled={quantity === 1}
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <output aria-live="polite">{quantity}</output>
                <button
                  type="button"
                  onClick={() => setQuantity((current) => current + 1)}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            )}
            <button type="button" className="additem-btn additem-big additem-add" onClick={handleAdd}>
              {editItem ? 'Save Changes' : 'Add to Order'}
            </button>
          </div>
          <button type="button" className="additem-btn additem-big additem-cancel" onClick={handleCancel}>
            Cancel Item
          </button>
        </div>
      </section>

      <div className="additem-total-bar">
        <p className="additem-h additem-total">
          {drink ? `${drink.name}: ` : 'Total: '}${itemPrice.toFixed(2)}
        </p>
      </div>
    </div>
  );
}