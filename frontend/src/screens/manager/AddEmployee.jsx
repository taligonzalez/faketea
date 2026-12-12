import ScreenFrame from '../../components/ScreenFrame.jsx';
import imgX from '../../assets/customize-drink/x-square.svg';
import './AddEmployee.css';
import { useState, useEffect } from 'react';
import { addEmployee, updateEmployee, deleteEmployee } from '../../api.js';


const fields = [
  { key: 'name', label: 'Employee Name', support: 'Input Name for New Employee', left: 66, top: 208 },
  { key: 'pay', label: 'Employee Pay Rate', support: 'Input Pay Rate for New Employee', left: 681, top: 208 },
  { key: 'hours', label: 'Employee Hours', support: 'Input Hours for New Employee', left: 684, top: 430 },
  { key: 'phone', label: 'Employee Phone number', support: 'Input Phone number for New Employee', left: 69, top: 635 },
  { key: 'position', label: 'Employee Position', support: 'Input Position for New Employee', left: 66, top: 430 },
];

export default function AddEmployee({employee, closeAddEmployee}) {
  const isEdit = !!employee;
  const [values, setValues] = useState({ name: employee?.name ?? '', 
                                          position: employee?.position ?? '', 
                                          phone: employee?.phone_number ?? '', 
                                          pay: employee?.current_pay_rate ?? '', 
                                          hours: employee?.hours_worked_for_week ?? '' });
  const [error, setError] = useState(null);
  const handleChange = (key, value) =>
      setValues((prev) => ({ ...prev, [key]: value }));
  
  const handleSubmit = () => {
    if (!values.name || !values.position || !values.phone || !values.pay || values.hours.trim() === '') {
      setError("All fields are required.");
      return;
    }
    if (isNaN(values.pay) || isNaN(values.hours) || Number(values.pay) < 0 || Number(values.hours) < 0) {
      setError("Pay and Hours must be valid, positive numbers.");
      return;
    }
    const payload = { name: values.name, position: values.position, phone_number: values.phone,
                  current_pay_rate: values.pay, hours_worked_for_week: values.hours };
    const request = isEdit ? updateEmployee(employee.id_employee, payload) : addEmployee(payload);

    if (!request || typeof request.then !== 'function') {
      setError("Critical Error: request did not return a valid promise.");
      return;
    }
    request
        .then(() => {
          setError(null);
          closeAddEmployee();
        })
        .catch((err) => {
          console.error("API Error caught:", err);
          setError(err.message || `An error occurred while ${isEdit ? 'updating' : 'adding'} the employee.`);
        });
      
  };

  const handleDelete = () => {
      deleteEmployee(employee.id_employee)
        .then(() => {
          setError(null);
          closeAddEmployee();
        })
        .catch((err) => {
          console.error("API Error caught:", err);
          setError(err.message || "An error occurred while deleting the employee.");
        });
  };

  return (
    // <ScreenFrame width={1440} height={1024} name="Add New Employee">
    <div role="main">
      <p className="addemployee-title" style={{ left: 0, top: 45, width: 645 }}>{isEdit ? 'Edit Employee' : 'Add New Employee'}</p>
      {fields.map((field) => (
        <div key={field.label} className="addemployee-field" style={{ left: field.left, top: field.top, width: 436, height: 106 }}>
          <span className="addemployee-label">{field.label}</span>
          <input 
            className="addemployee-input" 
            type="text"
            value={values[field.key]}
            onChange={(e) => handleChange(field.key, e.target.value)}
          />
          {/* <img className="addemployee-line" src={activeIndicator} alt="" /> */}
          <p className="addemployee-support">{field.support}</p>
        </div>
      ))}

      <button onClick={() => closeAddEmployee()} type="button" className="addemployee-close" aria-label="Close">
        <img src={imgX} alt="" />
      </button>

      {error && (
        <p className="addemployee-error" role="alert" style={{ left: 69, top: 915, width: 940 }}>
          {error}
        </p>
      )}

      <button onClick={handleSubmit} type="button" className="addemployee-submit" style={{ left: 1039, top: 903, width: 328, height: 64 }}>
        Submit 
      </button>
      <button onClick={handleDelete} type="button" className="addemployee-submit" style={{ left: 650, top: 903, width: 328, height: 64, display: isEdit ? 'inline-block' : 'none' }}>
        Delete Employee
      </button>
    </div>
  );
}
