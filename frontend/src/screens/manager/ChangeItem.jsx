import { Link } from 'react-router-dom';
import ScreenFrame from '../../components/ScreenFrame.jsx';
import Dropdown from '../../components/Dropdown.jsx';
import './ChangeItem.css';
import { updateEdible, updateNonedible, deleteEdible, deleteNonEdible} from '../../api.js';
import { useState } from 'react';
import imgX from '../../assets/customize-drink/x-square.svg';

const FIELDS = [
  { key: 'name', left: 521, top: 177, label: 'Item Name', support: 'Input Name for Item' },
  { key: 'quantity', left: 521, top: 373, label: 'Item Quantity', support: 'Input Quantity of Item' },
];

export default function ChangeItem({item, isEdible, closeChangeItem }) {
    const [values, setValues] = useState({  name: item?.name ?? '', 
                                            quantity: item?.amount_servings ?? item?.amount ?? '' });
    const [type, setType] = useState(isEdible ? 'Edible (Ingredient)' : 'Non-edible Item');
    const [error, setError] = useState(null);

    // setType(item?.is_edible ? 'Edible (Ingredient)' : 'Non-edible Item');


    const handleChange = (key, value) =>
        setValues((prev) => ({ ...prev, [key]: value }));

    const handleSubmit = () => {
        if (!type) { setError('Please select a type'); return; }
        if (!values.name) { setError('Please enter an item name'); return; }

        const isEdible = type === 'Edible (Ingredient)';

        const request = isEdible
            ? updateEdible(values.name, { amount_servings: Number(values.quantity) })
            : updateNonedible(values.name, { amount: Number(values.quantity) });

        request
            .then(() => {
                setError(null);
                closeChangeItem();
            })
            .catch((err) => {setError(err.message)
            console.error("API Error caught:", err);
            });
    
    };
    
    const handleDelete = () => {
        console.log("Deleting item with ID:", item?.id_edible ?? item?.id_nonedible);
    (isEdible ? deleteEdible(item.id_edible) : deleteNonEdible(item.id_nonedible))
            .then(() => {
            setError(null);
            closeChangeItem();
            })
            .catch((err) => {
            console.error("API Error caught:", err);
            setError(err.message || "An error occurred while deleting the item.");
            });
    };

    return (
    // <ScreenFrame width={1440} height={1024} name="Change Item (Manager)">
    <div role="main">
      <button onClick={handleSubmit} className="changeitem-btn" style={{ left: 556, top: 601, width: 328 }}>Submit Changes</button>
      {FIELDS.map((f) => (
        <div key={f.label} className="changeitem-field" style={{ left: f.left, top: f.top }}>
          <div className="changeitem-input-wrap">
            <p className="changeitem-label">{f.label}</p>
            <input
                className="changeitem-input"
                type="text"
                value={values[f.key]}
                onChange={(e) => handleChange(f.key, e.target.value)}
            />
          </div>
          <div className="changeitem-indicator" />
          <p className="changeitem-support">{f.support}</p>
        </div>
      ))}
      
      <button onClick={handleDelete} type="button" className="changeitem-btn" style={{ left: 650, top: 703, width: 328, height: 64}}>
        Delete Item
      </button>
      <button onClick={() => closeChangeItem()} type="button" className="changeitem-close" aria-label="Close">
        <img src={imgX} alt="" />
      </button>


      <div style={{ position: 'absolute', left: 204, top: 402, width: 217, height: 56 }}>
          <Dropdown
              label= {type}
              options={['Edible (Ingredient)', 'Non-edible Item']}
              onChange={(v) => { setType(v); setError(null); }}
          />
      </div>

      <p className="changeitem-title" style={{ left: 38, top: 55 }}>Change Item</p>
      {error && (
          <div className="changeitem-error" style={{ left: 556, top: 680, width: 328 }}>
              {error}
          </div>
      )}
    </div>
  );
}
