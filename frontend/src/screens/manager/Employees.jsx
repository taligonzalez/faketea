import { Link } from 'react-router-dom';
import ScreenFrame from '../../components/ScreenFrame.jsx';
import './Employees.css';
import PopUp from '../../components/PopUp.jsx';
import AddEmployee from './AddEmployee.jsx';
import React, { useState, useEffect } from 'react';

export default function Employees() {
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch data from the Express backend. Defined outside useEffect so it can
  // also be called to refresh the table after an employee is added/edited.
  async function fetchEmployees() {
    try {
      const response = await fetch('/api/managerEmployees/all');
      const data = await response.json();
      setEmployees(data);
    }
    catch (error) {
      console.error('Error fetching item data:', error);
    }
    finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchEmployees();
  }, []); 

  return (
    // <ScreenFrame width={1440} height={1024} name="Employees">
    <div className="employees" role="main">
      <div className="employees-header">
        <p className="employees-title">Employee View</p>
        <div className="employees-actions">
          <button onClick={()=>{setSelectedEmployee(null); setShowAddEmployee(true)}} className="employees-btn">
            Add New Employee
          </button>
          <Link to="/manager" className="employees-btn">
            Back to Manager
          </Link>
        </div>
      </div>

      <div className="employees-panel">
        <table border="1" cellPadding="10" className="employees-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Position</th>
              <th>Phone</th>
              <th>Pay</th>
              <th>Hours for Week</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
            <tr><td colSpan="6">Loading...</td></tr>) : 
            (employees.map(employee => (
              <tr
                key={employee.id_employee}
                onClick={() => { setSelectedEmployee(employee); setShowAddEmployee(true); }}
                style={{ cursor: 'pointer' }}
              >
                <td>{employee.id_employee}</td>
                <td>{employee.name}</td>
                <td>{employee.position}</td>
                <td>{employee.phone_number}</td>
                <td>{employee.current_pay_rate}</td>
                <td>{employee.hours_worked_for_week}</td>
              </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <PopUp showPopUp ={showAddEmployee} closePopUp={()=> setShowAddEmployee(false)} width={1440} height={1024} fitScreen>
        <AddEmployee employee={selectedEmployee} closeAddEmployee={()=>{ setShowAddEmployee(false); fetchEmployees(); }}/>
      </PopUp>
    </div>
    
  );
}
