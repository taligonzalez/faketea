import ScreenFrame from '../../components/ScreenFrame.jsx';
import imgX from '../../assets/customize-drink/x-square.svg';
import './AddReward.css';
import { useState, useEffect } from 'react';
import { addReward, updateReward, deleteReward, getDrinks } from '../../api.js';
import Dropdown from '../../components/Dropdown.jsx';


// const fields = [
//   { key: 'name', label: 'Employee Name', support: 'Input Name for New Employee', left: 66, top: 208 },
//   { key: 'pay', label: 'Employee Pay Rate', support: 'Input Pay Rate for New Employee', left: 681, top: 208 },
//   { key: 'hours', label: 'Employee Hours', support: 'Input Hours for New Employee', left: 684, top: 430 },
//   { key: 'phone', label: 'Employee Phone number', support: 'Input Phone number for New Employee', left: 69, top: 635 },
//   { key: 'position', label: 'Employee Position', support: 'Input Position for New Employee', left: 66, top: 430 },
// ];
// id_reward | name | description | point_cost | type | total_discount | id_drinks
const fields = [
    { key: 'name', label: 'Reward Name', support: 'Input Name for New Reward', left: 66, top: 208 },
    { key: 'description', label: 'Reward Description', support: 'Input Description for New Reward', left: 681, top: 208 },
    { key: 'point_cost', label: 'Reward Cost', support: 'Input Point Cost for New Reward', left: 684, top: 430 },
    { key: 'type', label: 'Reward Type', support: 'Input Type for New Reward', left: 69, top: 635 },
    { key: 'total_discount', label: 'Reward Discount', support: 'Input Discount for New Reward', left: 66, top: 430 },
    { key: 'id_drinks', label: 'Reward Drink IDs', support: 'Input Drink IDs for New Reward', left: 684, top: 635 },
]

export default function AddReward({reward, closeAddReward}) {
    const isEdit = !!reward;
    
    // print reward to terminal
    console.log("AddReward.jsx: reward:", reward);

    const [values, setValues] = useState({ name: reward?.name ?? '', 
                                            description: reward?.description ?? '', 
                                            point_cost: reward?.point_cost ?? '',
                                            type: reward?.type ?? '',
                                            total_discount: reward?.total_discount ?? '',
                                            id_drinks: Array.isArray(reward?.id_drinks) ? reward.id_drinks.join(', ') : reward?.id_drinks ?? '' });

    const [error, setError] = useState(null);

    const handleChange = (key, value) =>
        setValues((prev) => ({ ...prev, [key]: value }));
    
    const handleSubmit = async () => {
        if (!values.name || !values.description || !values.point_cost || !values.type || values.total_discount.trim() === '' || values.id_drinks.trim() === '') {
            setError("All fields are required.");
            return;
        }
        const pointCost = Number(values.point_cost);
        const totalDiscount = Number(values.total_discount);
        if (
            pointCost < 0 ||
            totalDiscount < 0 ||
            totalDiscount > 100
        ) {
            setError("Reward Cost must be a non-negative whole number and Reward Discount must be a number from 0 to 100.");
            return;
        }

        // const payload = { name: values.name, position: values.position, phone_number: values.phone,
        //             current_pay_rate: values.pay, hours_worked_for_week: values.hours };

        // ensure that id_drinks is an array of numbers

        const drinkIdValues = values.id_drinks.split(',').map((id) => id.trim());
        const id_drinks_array = drinkIdValues.map(Number);
        if (id_drinks_array.some((id) => !Number.isInteger(id) || id < 0)) {
            setError("Drink IDs must be non-negative whole numbers separated by commas.");
            return;
        }

        let menuDrinks;
        try {
            menuDrinks = await getDrinks();
        } catch (err) {
            console.error("Error checking reward drink IDs:", err);
            setError(err.message || "An error occurred while checking the drink menu.");
            return;
        }

        const menuDrinkIds = new Set(menuDrinks.map((drink) => Number(drink.id_drink)));
        const missingDrinkIds = id_drinks_array.filter((id) => id !== 0 && !menuDrinkIds.has(id));
        if (missingDrinkIds.length > 0) {
            setError(`Drink ID(s) ${missingDrinkIds.join(', ')} do not exist in the menu.`);
            return;
        }

        const payload = { name: values.name, description: values.description, point_cost: pointCost, type: values.type, total_discount: totalDiscount, id_drinks: id_drinks_array };

        const request = isEdit ? updateReward(reward.id_reward, payload) : addReward(payload);

        if (!request || typeof request.then !== 'function') {
            setError("Critical Error: request did not return a valid promise.");
            return;
        }
        request
            .then(() => {
            setError(null);
            closeAddReward();
            })
            .catch((err) => {
            console.error("API Error caught:", err);
            setError(err.message || `An error occurred while ${isEdit ? 'updating' : 'adding'} the reward.`);
            });
        
    };

    const handleDelete = () => {
        deleteReward(reward.id_reward)
            .then(() => {
            setError(null);
            closeAddReward();
            })
            .catch((err) => {
            console.error("API Error caught:", err);
            setError(err.message || "An error occurred while deleting the reward.");
            });
    };

    const input = (field) => {
        const isNumericField = field.key === 'point_cost' || field.key === 'total_discount';
        return(<div key={field.label} className="reward-field" style={{ left: field.left, top: field.top, width: 436, height: 106 }}>
          <span className="reward-label">{field.label}</span>
          <input 
            className="reward-input" 
            type={isNumericField ? 'number' : 'text'}
            min={isNumericField ? 0 : undefined}
            max={field.key === 'total_discount' ? 100 : undefined}
            step={field.key === 'point_cost' ? 1 : field.key === 'total_discount' ? 'any' : undefined}
            value={values[field.key]}
            onChange={(e) => handleChange(field.key, e.target.value)}
          />
          {/* <img className="addemployee-line" src={activeIndicator} alt="" /> */}
          <p className="reward-support">{field.support}</p>
        </div>)
        }

    const dropdown = (field) => {
      return(
        <div key={field.label} className="reward-field" style={{ background:'transparent', left: field.left, top: field.top, width: 436, height: 106 }}>
          <Dropdown
          label= {field.label}
          value={values[field.key]}
          options={['Physical', 'Item(s)', 'Entire Order']}
          onChange={(v) => { handleChange(field.key, v); setError(null); }}
          />
        </div>
        )
        }

  return (
    // <ScreenFrame width={1440} height={1024} name="Add New Employee">
    <div role="main">
      <p className="reward-title" style={{ left: 0, top: 80, width: 645 }}>{isEdit ? 'Edit Reward' : 'Add New Reward'}</p>
      {fields.map((field) => (
        field.key == 'type' ? dropdown(field) : input(field)
        // <div key={field.label} className="reward-field" style={{ left: field.left, top: field.top, width: 436, height: 106 }}>
          
        //   <span className="reward-label">{field.label}</span>
        //   <input 
        //     className="reward-input" 
        //     type="text"
        //     value={values[field.key]}
        //     onChange={(e) => handleChange(field.key, e.target.value)}
        //   />
        //   {/* <img className="addemployee-line" src={activeIndicator} alt="" /> */}
        //   <p className="reward-support">{field.support}</p>
        // </div>
      ))}

      {/*  FOR REWARD TYPE  */}
      {/* <Dropdown
          style={{ left: fields.type.left, top: field.top, width: 436, height: 106 }}
          label= {values.type}
          options={['Physical', 'Item(s)', 'Entire Order']}
          onChange={(v) => { handleChange('type', v.target.value); setError(null); }}
      /> */}

      <button onClick={() => closeAddReward()} type="button" className="reward-close" aria-label="Close">
        <img src={imgX} alt="" />
      </button>

      {error && (
        <p className="reward-error" role="alert" style={{ left: 69, top: 850, width: 940 }}>
          {error}
        </p>
      )}

      <button onClick={handleSubmit} type="button" className="reward-submit" style={{ left: 1039, top: 840, width: 328, height: 64 }}>
        Submit 
      </button>
      <button onClick={handleDelete} type="button" className="reward-submit" style={{ left: 650, top: 840, width: 328, height: 64, display: isEdit ? 'inline-block' : 'none' }}>
        Delete Reward
      </button>
    </div>
  );
}
