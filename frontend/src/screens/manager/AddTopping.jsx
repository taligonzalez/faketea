import { Link } from 'react-router-dom';
import ScreenFrame from '../../components/ScreenFrame.jsx';
import './AddTopping.css';
import { useState, useEffect } from 'react';
import { addTopping, updateTopping, deleteTopping, getToppingTranslations, saveToppingTranslation } from '../../api.js';
import imgX from '../../assets/customize-drink/x-square.svg';


const FIELDS = [
  { key: 'name', top: 120, label: 'Item Name', value: 'Input', support: 'Input Name for Topping' },
  // Spanish name is stored in translation_toppings, not menu_toppings. Fields are 180px apart so each helper text stays visible.
  { key: 'name_es', top: 300, label: 'Spanish Name', support: 'Input Spanish Name for Topping' },
  { key: 'price', top: 480, label: 'Item Price', value: '$$$$', support: 'Input Price of Topping' },
  { key: 'url', top: 660, label: 'Image URL', value: 'https://', support: 'Paste Image URL for Topping', type: 'url' },
];

export default function AddTopping({topping, closeAddTopping, onSaved}) {

  const isEdit = !!topping;
  const [values, setValues] = useState({ 
          name: topping?.name ?? '', 
          price: topping?.price ?? '', 
          url: topping?.image_url ?? '',
          name_es: ''});
  const [error, setError] = useState(null);
  const handleChange = (key, value) =>
      setValues((prev) => ({ ...prev, [key]: value }));

  // When editing, load the topping's current Spanish name from the translation table.
  useEffect(() => {
    if (!topping) return;
    getToppingTranslations('es')
      .then((map) => setValues((prev) => ({ ...prev, name_es: map[topping.id_topping] ?? '' })))
      .catch((err) => console.error(err));
  }, [topping]);

  const handleSubmit = () => {
  //   if (!values.name || !values.price || !values.image_url) {
  //     setError("All fields are required.");
  //     return;
  //   }
  //   if (isNaN(values.price) || Number(values.price) < 0 ) {
  //     setError("Price must a be valid, positive number.");
  //     return;
  //   }
    console.log(values);

  const payload = { 
    name: values.name,
    price: values.price,
    image_url: values.url 
  };
    
  const request = isEdit ? updateTopping(topping.id_topping, payload) : addTopping(payload);

  if (!request || typeof request.then !== 'function') {
    setError("Critical Error: addTopping did not return a valid promise.");
    return;
  }

    
  request
    .then((result) => {
      // After the topping itself is saved, save its Spanish name (blank removes it).
      const id = isEdit ? topping.id_topping : (result?.id_topping ?? result?.id);
      if (!id) {
        if (values.name_es) console.warn('Spanish name not saved: addTopping did not return the new topping id.');
        return null;
      }
      // A failed translation save must not block the topping itself, which is already saved.
      return saveToppingTranslation(id, 'es', values.name_es)
        .catch((err) => console.error('Spanish name not saved:', err));
    })
    .then(() => {
      setError(null);
      onSaved?.();
      closeAddTopping();
    })
    .catch((err) => {
      console.error("API Error caught:", err);
      setError(err.message || `An error occurred while ${isEdit ? 'updating' : 'adding'} the topping.`);
    });
      
  };

  const handleDelete = () => {
    deleteTopping(topping.id_topping)
      .then(() => {
        setError(null);
        onSaved?.();
        closeAddTopping();
      })
      .catch((err) => {
        console.error("API Error caught:", err);
        setError(err.message || "An error occurred while deleting the topping.");
      });
  }

  return (
    // <ScreenFrame width={1440} height={1024} name="Add Topping (Manager)">
    <div role="main">
      <p className="addtopping-title" style={{ left: 49, top: 44 }}>{isEdit ? 'Edit Topping' : 'Add Topping'}</p>
      <button onClick={handleSubmit} className="addtopping-btn" type="button" style={{ left: 556, top: 850, width: 328 }}>
        Submit Topping
      </button>
      <button onClick={handleDelete} type="button" className="addtopping-btn" style={{ left: 556, top: 930, width: 328, display: isEdit ? 'inline-block' : 'none' }}>
        Delete Topping
      </button>
      <button onClick={() => closeAddTopping()} type="button" className="addtopping-close" aria-label="Close">
        <img src={imgX} alt="" />
      </button>

      {FIELDS.map((field) => (
        <div key={field.label} className="addtopping-field" style={{ left: 521, top: field.top }}>
          <div className="addtopping-input-wrap">
            <p className="addtopping-label">{field.label}</p>
            <input 
              className="addtopping-input" 
              type={field.type ?? 'text'} 
              value={values[field.key]}
              onChange={(e) => handleChange(field.key, e.target.value)}
            />
          </div>
          <div className="addtopping-indicator" />
          <p className="addtopping-support">{field.support}</p>
        </div>
      ))}
    </div>
  );
}