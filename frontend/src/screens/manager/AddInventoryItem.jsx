import { Link } from 'react-router-dom';
import { useState } from 'react';
import ScreenFrame from '../../components/ScreenFrame.jsx';
import Dropdown from '../../components/Dropdown.jsx';
import {addEdible, addNonedible} from '../../api.js';
import './AddInventoryItem.css';
import imgX from '../../assets/customize-drink/x-square.svg';

const FIELDS = [
    { key: 'name',     left: 250, top: 163, label: 'Item Name',     support: 'Input Name for Item' },
    { key: 'quantity', left: 792, top: 163, label: 'Item Quantity', support: 'Input Quantity of Item' },
];

export default function AddInventoryItem({closeAddInv}) {
  const [values, setValues] = useState({ name: '', quantity: ''});
  const [type, setType] = useState('');
  const [error, setError] = useState(null);

  const handleChange = (key, value) =>
      setValues((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = () => {
      if (!type) { setError('Please select a type'); return; }
      const isEdible = type === 'Edible (Ingredient)';

      const request = isEdible
          ? addEdible({ name: values.name, amount_servings: Number(values.quantity) })
          : addNonedible({ name: values.name, amount: Number(values.quantity) });

      request
          .then(() => {
              setError(null);
              closeAddInv();
          })
          .catch((err) => setError(err.message));
  };

  return (
    // <ScreenFrame width={1440} height={1024} name="Add Item (Manager)">
    <div role="main">
      <button onClick={handleSubmit} className="addinv-btn" style={{ left: 556, top: 786, width: 328 }}>
        Submit Changes
      </button>
      
      <button onClick={() => closeAddInv()} type="button" className="addinv-close" aria-label="Close">
        <img src={imgX} alt="" />
      </button>

      <p className="addinv-title" style={{ left: 39, top: 45 }}>Add Item</p>
      {FIELDS.map((f) => (
        <div key={f.label} className="addinv-field" style={{ left: f.left, top: f.top }}>
          <div className="addinv-input-wrap">
            <p className="addinv-label">{f.label}</p>
            <input
                className="addinv-input"
                type="text"
                value={values[f.key]}
                onChange={(e) => handleChange(f.key, e.target.value)}
            />
          </div>
          <div className="addinv-indicator" />
          <p className="addinv-support">{f.support}</p>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 324, top: 402, width: 217, height: 56 }}>
        <Dropdown
            label="Type"
            options={['Edible (Ingredient)', 'Non-edible Item']}
            onChange={(v) => { setType(v); setError(null); }}
        />
      </div>

      {error && (
          <div className="addinv-error" style={{ left: 556, top: 844, width: 328 }}>
              {error}
          </div>
      )}
    </div>
  );
}
