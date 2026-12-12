import { Link } from 'react-router-dom';
import ScreenFrame from '../../components/ScreenFrame.jsx';
import Dropdown from '../../components/Dropdown.jsx';
import Button from '../../components/Button.jsx';
import { useSelection } from '../../hooks/useSelection.js';
import './AddDrink.css';
import {useEffect, useState} from 'react';
import {getAllInvEdible, getIngredientIdsByDrinkId, deleteDrink, addDrink, updateDrink, getDrinkTranslations, saveDrinkTranslation} from '../../api.js';
import imgX from '../../assets/customize-drink/x-square.svg';

const CATEGORIES = ['Milky Series', 'Fresh Brew', 'Fruity Beverage', 'Non-Caffeinated', 'Slushies', "Food", "Seasonal"];
// Two-column grid layout for ingredient buttons
const COL_X = [21.81, 282.32];
const ROW_START = 35.14;
const ROW_GAP = 145.4;

const FIELDS = [
  { key: "name", top: 140, label: 'Item Name', value: 'Input', support: 'Input Name for Drink' },
  // Spanish name is stored in translation_drinks, not menu_drinks.
  { key: "name_es", left: 421, top: 140, label: 'Spanish Name', support: 'Input Spanish Name for Drink' },
  { key: "price", top: 310, label: 'Item Price', value: '$$$$', support: 'Input Price of Drink' },
  { key: "image_url", left: 421, top: 310, label: 'Image URL', value: 'https://', support: 'Paste Image URL for Drink', type: 'url' },
];

export default function AddDrink({drink, closeAddDrink, onSaved}) {

  const [values, setValues] = useState({ 
          name: drink?.name ?? '', 
          price: drink?.price ?? '', 
          hot_available: drink?.hot_available ?? false,
          is_non_caffeinated: drink?.is_non_caffeinated ?? false,
          image_url: drink?.image_url ?? '',
          name_es: ''
        });

  const isEdit = !!drink;

  const [ingredients, setIngredients] = useState([]); // for display
  // Set of selected id_edible values
  const selectedIngredients = useSelection({ multiple: true }); // selected ingredients for drink
  const [category, setCategory] = useState(drink?.category ?? null); // selected category for drink
  const [error, setError] = useState(null);
  const [ingredientSelectionReady, setIngredientSelectionReady] = useState(!drink);


  const handleChange  = (key, value) =>
      setValues((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = () => {
    if (!ingredientSelectionReady) {
      setError("Wait for this drink's ingredients to finish loading before saving.");
      return;
    }

    console.log(values);

    // {name, price, hot_available, is_non_caffeinated, category, image_url, ingredients = []}
    const payload = { 
      name: values.name,
      price: values.price,
      hot_available: values.hot_available,
      is_non_caffeinated: values.is_non_caffeinated,
      category: category,
      image_url: values.image_url,
      ingredients: [...selectedIngredients.selected]
    };
      
    const request = isEdit ? updateDrink(drink.id_drink, payload) : addDrink(payload);

    if (!request || typeof request.then !== 'function') {
      setError("Critical Error: addDrink did not return a valid promise.");
      return;
    }

      
    request
      .then((result) => {
        // After the drink itself is saved, save its Spanish name (blank removes it).
        const id = isEdit ? drink.id_drink : (result?.id_drink ?? result?.id);
        if (!id) {
          if (values.name_es) console.warn('Spanish name not saved: addDrink did not return the new drink id.');
          return null;
        }
        // A failed translation save must not block the drink itself, which is already saved.
        return saveDrinkTranslation(id, 'es', values.name_es)
          .catch((err) => console.error('Spanish name not saved:', err));
      })
      .then(() => {
        setError(null);
        onSaved?.();
        closeAddDrink();
      })
      .catch((err) => {
        console.error("API Error caught:", err);
        setError(err.message || `An error occurred while ${isEdit ? 'updating' : 'adding'} the drink.`);
      });
  }
  
  const handleDelete = () => {
    deleteDrink(drink.id_drink)
      .then(() => {
        setError(null);
        onSaved?.();
        closeAddDrink();
      })
      .catch((err) => {
        console.error("API Error caught:", err);
        setError(err.message || "An error occurred while deleting the drink.");
      });
  }

  
  useEffect(() => {
    getAllInvEdible()
      .then(setIngredients)
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    if (!drink) return;
    setIngredientSelectionReady(false);
    getIngredientIdsByDrinkId(drink.id_drink)
      .then((ids) => {
        selectedIngredients.setSelected(new Set(ids));
        setIngredientSelectionReady(true);
      })
      .catch((err) => {
        console.error(err);
        setError("Could not load this drink's ingredients.");
      });
  }, [drink]);

  // When editing, load the drink's current Spanish name from the translation table.
  useEffect(() => {
    if (!drink) return;
    getDrinkTranslations('es')
      .then((map) => setValues((prev) => ({ ...prev, name_es: map[drink.id_drink] ?? '' })))
      .catch((err) => console.error(err));
  }, [drink]);

  
  return (
    // <ScreenFrame width={1440} height={1024} name="Add Drink (Manager)">
    <div role="main">
      <p className="adddrink-title" style={{ left: 840, top: 55 }}>Select Ingredients</p>
      <p className="adddrink-title" style={{ left: 49, top: 44 }}>{isEdit ? 'Edit Drink' : 'Add Drink'}</p>

      {FIELDS.map((f) => (
        <div key={f.label} className="adddrink-field" style={{ left: f.left ?? 51, top: f.top }}>
          <div className="adddrink-input-wrap">
            <p className="adddrink-label">{f.label}</p>
            <input 
              className="adddrink-input" 
              type={f.type ?? 'text'}  
              value={values[f.key]}
              onChange={(e) => handleChange(f.key, e.target.value)}
            />
          </div>
          <div className="adddrink-indicator" />
          <p className="adddrink-support">{f.support}</p>
        </div>
      ))}

      {/* zIndex keeps the open dropdown menu above the checkboxes below it */}
      <div className="adddrink-type" style={{ left: 51, top: 480, zIndex: 10 }}>
        <Dropdown label="Type" options={CATEGORIES} value={category} onChange={setCategory} />
      </div>

      <label className="adddrink-check" style={{ left: 62, top: 650 }}>
        <input 
        type="checkbox" 
        className="adddrink-box" 
        onChange={(e) => handleChange('hot_available', e.target.checked)}
        checked={values.hot_available}
        />
        <span className="adddrink-checklabel">Hot Avaliable</span>
      </label>
      <label className="adddrink-check" style={{ left: 62, top: 733.33 }}>
        <input 
        type="checkbox" 
        className="adddrink-box" 
        onChange={(e) => handleChange('is_non_caffeinated', e.target.checked)}
        checked={values.is_non_caffeinated}
        />
        <span className="adddrink-checklabel">Non-caffeinated</span>
      </label>

      <div className="adddrink-grid" style={{ left: 797, top: 101, width: 498, height: 766.993 }}>
        {ingredients.map((item, i) => (
          <Button
            key={item.id_edible}
            className="adddrink-ingr"
            style={{ left: COL_X[i % 2], top: ROW_START + Math.floor(i / 2) * ROW_GAP }}
            selected={selectedIngredients.isSelected(item.id_edible)}
            onClick={() => selectedIngredients.toggle(item.id_edible)}
          >
            {item.name}
          </Button>
        ))}
      </div>

      {error && <p role="alert" style={{ position: 'absolute', left: 51, top: 812, color: '#b00020' }}>{error}</p>}
      <button onClick={handleSubmit} className="adddrink-btn" style={{ left: 882, top: 880, width: 328 }} disabled={!ingredientSelectionReady}>
        Submit Drink
      </button>
      <button onClick={handleDelete} type="button" className="adddrink-btn" style={{ left: 882, top: 955, width: 328, display: isEdit ? 'inline-block' : 'none' }}>
        Delete Drink
      </button>
      <button onClick={() => closeAddDrink()} type="button" className="adddrink-close" aria-label="Close">
        <img src={imgX} alt="" />
      </button>
    </div>
  );
}