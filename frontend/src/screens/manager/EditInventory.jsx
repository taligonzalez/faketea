import { Link } from 'react-router-dom';
import ScreenFrame from '../../components/ScreenFrame.jsx';
import './EditInventory.css';
import PopUp from '../../components/PopUp.jsx';
import ChangeItem from './ChangeItem.jsx'
import AddInv from './AddInventoryItem.jsx'
import React, { useState, useEffect } from 'react';

export default function EditInventory() {
  const [showChangeItem, setShowChangeItem] = useState(false);
  const [showAddInv, setShowAddInv] = useState(false);
  
  const [selectedItem, setSelectedItem] = useState(null);
  const [isEdible, setIsEdible] = useState(false);

  const [invEdible, setInvEdible] = useState([]);
  const [invNonedible, setInvNonedible] = useState([]);
  const [loadingInvEdible, setLoadingInvEdible] = useState(true);
  const [loadingInvNonedible, setLoadingInvNonedible] = useState(true);

    async function fetchItems() {
        // Fetch data from the Express backend
        try{
            const responseInvEdible = await fetch('/api/managerEditInventory/ediblels');
            const responseInvNonedible = await fetch('/api/managerEditInventory/nonediblels');

            const dataInvEdible = await responseInvEdible.json();
            const dataInvNonedible = await responseInvNonedible.json();

            console.log(dataInvEdible);
            console.log(dataInvNonedible);

            setInvEdible(dataInvEdible);
            setInvNonedible(dataInvNonedible);
        }
        catch (error) {
            console.error('Error fetching item data:', error);
        }
        finally {
            setLoadingInvEdible(false);
            setLoadingInvNonedible(false);
        }
    }
    useEffect(() => {
        fetchItems();
    }, []); // Empty dependency array means this runs once on mount

  return (
    // <ScreenFrame width={1440} height={1024} name="Edit Inventory (Manager)">
    <div className="editinv" role="main">
        <div className="editinv-header">
            <p className="editinv-title">Edit Inventory</p>
            <div className="editinv-actions">
                {/* <button onClick ={() => setShowChangeItem(true)} className="editinv-btn" style={{ left: 607, top: 797, width: 221 }}>Change Item</button> */}
                <button onClick = {() => setShowAddInv(true)} className="editinv-btn">Add New Item</button>

                {/* <button onClick={()=>{setSelectedEmployee(null); setShowAddEmployee(true)}} className="employees-btn"> </button> */}
                <Link to="/manager" className="editinv-btn">
                Back to Manager
                </Link>
            </div>
        </div>
        
        <div className="editinv-subheaders">
            <p className="editinv-sub">Edible Items</p>
            <p className="editinv-sub">Non-Edible Items</p>
        </div>

        <div className="editinv-over-panel">
            <div className="editinv-panel">
                <table border="1" cellPadding="10" className="editinv-table">
                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Amount of Servings</th>
                    </tr>
                    </thead>
                    <tbody>
                    {invEdible.map((item) => (
                            <tr key={item.id_edible}
                                onClick ={() => { setSelectedItem(item); setIsEdible(true); setShowChangeItem(true) }}
                            >
                                <td>
                                    {loadingInvEdible ? 'Loading...' : item.id_edible}</td>
                                <td>
                                    {loadingInvEdible ? 'Loading...' : item.name}</td>
                                <td>
                                    {loadingInvEdible ? 'Loading...' : item.amount_servings}</td>
                            </tr>
                    ))}
                    </tbody>
                </table>
            </div>
            <div className="editinv-panel">
                <table border="1" cellPadding="10" className="editinv-table">
                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Quantity</th>
                    </tr>
                    </thead>
                    <tbody>
                    {invNonedible.map((item) => (
                        <tr key={item.id_nonedible}
                            onClick ={() => { setSelectedItem(item); setIsEdible(false); setShowChangeItem(true) }}
                        >
                            <td>
                                {loadingInvNonedible ? 'Loading...' : item.id_nonedible}</td>
                            <td>
                                {loadingInvNonedible ? 'Loading...' : item.name}</td>
                            <td>
                                {loadingInvNonedible ? 'Loading...' : item.amount}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
{/* 
      <p className="editinv-sub" style={{ left: 739, top: 173, width: 342 }}>Non-Edible Inventory</p>
      <div style={{ maxHeight:'562px', overflowY: 'auto', left: 739, top: 218, width: 647, height: 562 , position: 'absolute' }}>
          
      </div> */}

      

      <PopUp showPopUp={showChangeItem} closePopUp={() => setShowChangeItem(false)} width={1100} height={900} fitScreen>
              <ChangeItem item={selectedItem} isEdible={isEdible} closeChangeItem={() => {
                  setShowChangeItem(false);
                  void fetchItems();
                }}
              />
            </PopUp>

      <PopUp showPopUp={showAddInv} closePopUp={() => setShowAddInv(false)} width={1440} height={1024} fitScreen>
              <AddInv closeAddInv={() => {
                  setShowAddInv(false);
                  void fetchItems();
              }}
              />
            </PopUp>
    </div>
  );
}
