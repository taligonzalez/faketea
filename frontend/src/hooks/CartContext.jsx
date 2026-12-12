// Creates a shared context for handling orders so that information about what's in the cart can be accessed from any component in the app. 
// This is used for the kiosk and cashier systems since those handle ordering
import { createContext, useContext, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [tipPercent, setTipPercent] = useState(0)
  const [appliedReward, setAppliedReward] = useState(null);

  const applyReward = (reward) => {
    setItems((prev) => prev.filter((item) => !item.isRewardItem));
    setAppliedReward(reward);
    if (!reward) return;
    const discountPct = Number(reward.total_discount) || 0;
    const eligibleIds = Array.isArray(reward.id_drinks)
      ? reward.id_drinks.map(Number)
      : reward.id_drinks != null
      ? [Number(reward.id_drinks)]
      : [];

    if (reward.type === 'Item(s)' && discountPct === 100 && eligibleIds.length > 0) {
      const targetDrinkId = eligibleIds[0];
      
      setItems((prev) => [...prev,{
          cartId: crypto.randomUUID(),
          isRewardItem: true,
          drinkId: targetDrinkId,
          drink: { id_drink: targetDrinkId, name: reward.name },
          name: reward.name,
          toppings: [],
          cupSize: 'Medium',
          sugar: '100%',
          temp: 'Regular Ice',
          price: 0,
        },
      ]);
    }
  };
  
  const addItem = (item) =>
    setItems((prev) => [...prev, { ...item, cartId: crypto.randomUUID() }]);

  const removeItem = (cartId) =>
    setItems((prev) => prev.filter((item) => item.cartId !== cartId));

  // Merge changes (toppings, cupSize, sugar, ice, price, ...) into one existing cart entry
  const updateItem = (cartId, changes) =>
    setItems((prev) => prev.map((item) => (item.cartId === cartId ? { ...item, ...changes } : item)));

  const clearCart = () => {
    setItems([]); 
    setTipPercent(0);
    setAppliedReward(null);
  };

  const count = items.length;
  const subtotal = items.reduce((sum, item) => sum + item.price, 0);

  let discount = 0;
  if (appliedReward) {
    const discountPct = Number(appliedReward.total_discount) || 0;

    if (appliedReward.type === 'Entire Order') {
      discount = subtotal * (discountPct / 100);
    } 
    else if (appliedReward.type === 'Item(s)') {
      const eligibleIds = Array.isArray(appliedReward.id_drinks)
        ? appliedReward.id_drinks.map(Number)
        : [];

      const eligibleSubtotal = items
        .filter((item) => eligibleIds.includes(Number(item.drink?.id_drink ?? item.drink?.id)))
        .reduce((sum, item) => sum + Number(item.price), 0);

      discount = eligibleSubtotal * (discountPct / 100);
    }
  }

  const total = Math.max(0, Math.round((subtotal - discount) * 100) / 100);
  const tip = Math.round(total * tipPercent) / 100;
  const grandTotal = total + tip;

  return (
    <CartContext.Provider value={{ 
      // items, 
      // count, 
      // total, 
      // tipPercent, 
      // setTipPercent, 
      // tip, 
      // grandTotal, 
      // addItem, 
      // removeItem, 
      // clearCart,
        items,
        count,
        total,
        tipPercent,
        setTipPercent,
        tip,
        grandTotal,
        addItem,
        removeItem,
        updateItem,
        clearCart,

        subtotal,
        discount,
        appliedReward,
        setAppliedReward,
        applyReward,
      
      }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}