import './RewardsManager.css';
import {useState, useEffect} from 'react';
import PopUp from '../../components/PopUp.jsx';
import AddReward from '../rewards/AddReward.jsx';
import AddProfileManager from '../manager/AddProfileManager.jsx';
import { getAllRewards, getAllProfiles } from '../../api.js';
import { Link } from 'react-router-dom';




export default function RewardsManager(){

  const [showAddReward, setShowAddReward] = useState(false);
  const [showAddProfile, setShowAddProfile] = useState(false);
  const [selectedReward, setSelectedReward] = useState(null);
  const [selectedProfile, setSelectedProfile] = useState(null);

  const [profiles, setProfiles] = useState([]);
  const [rewards, setRewards] = useState([]);
  const [loading, setLoading] = useState(true);

  async function fetchData() {
    try {
      const responseProfiles = await getAllProfiles();
      const responseRewards = await getAllRewards();
      const dataProfiles = await responseProfiles;
      const dataRewards = await responseRewards;
      setProfiles(dataProfiles);
      setRewards(dataRewards);
    }
    catch (error) {
      console.error("Error fetching profile & reward data:", error);
    }
    finally {
      setLoading(false);
    }
  }
  
  useEffect(() => {
    fetchData();
  }, []);



  return (
    <div className="rewards" role="main">
      <div className="rewards-header">
        <p className="rewards-title">Rewards View</p>
        <div className="rewards-actions">
          <button onClick={()=>{setSelectedReward(null); setShowAddReward(true)}} className="rewards-btn">
            Add New Reward
          </button>
          <button onClick={()=>{setSelectedProfile(null); setShowAddProfile(true)}} className="rewards-btn">
            Add New Profile
          </button>
          <Link to="/manager" className="rewards-btn">
            Back to Manager
          </Link>
        </div>
      </div>


    <div className ="rewards-over-panel">
    <div className ="rewards-panel">
      <table border="1" cellPadding="10" className="rewards-table">
        <thead>
          <tr>
            {/* <th>ID</th> */}
            <th>Name</th>
            <th>Description</th>
            <th>Cost</th>
            <th>Type</th>
            <th>Discount</th>
            <th>Drink IDs</th>
          </tr>
        </thead>
        <tbody>
          {/*  id_reward | name | description | cost | type | discount | drink_ids */}
           {[...rewards].sort((a, b) => Number(a.id_reward) - Number(b.id_reward))
            .map((reward) => (
            <tr key={reward.id_reward}
              onClick={() => { setSelectedReward(reward); setShowAddReward(true); }}
              style={{ cursor: 'pointer' }}
            >
              {/* <td>{loading ? 'Loading...' : reward.id_reward}</td> */}
              <td>{loading ? 'Loading...' : reward.name}</td>
              <td>{loading ? 'Loading...' : reward.description}</td>
              <td>{loading ? 'Loading...' : reward.point_cost}</td>
              <td>{loading ? 'Loading...' : reward.type}</td>
              <td>{loading ? 'Loading...' : reward.total_discount + "%"}</td>
              <td>{loading ? 'Loading...' : reward.id_drinks ? reward.id_drinks.join(',') : reward.id_drinks}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <div className ="rewards-panel">
      <table border="1" cellPadding="10" className="rewards-table">
        <thead>
          <tr>
            {/* <th>ID</th> */}
            <th>Phone Number</th>
            <th>Point Total</th>
          </tr>
        </thead>
        <tbody>
          {/* id_profile | phone_number | points */}
          {[...profiles].sort((a, b) => Number(a.id_profile) - Number(b.id_profile))
          .map((profile) => (
            <tr 
              key={profile.id_profile}
              onClick={() => { setSelectedProfile(profile); setShowAddProfile(true); }}
              style={{ cursor: 'pointer' }}
            >
              {/* <td>{loading ? 'Loading...' : profile.id_profile}</td> */}
              <td>{loading ? 'Loading...' : profile.phone_number}</td>
              <td>{loading ? 'Loading...' : profile.reward_points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    </div>
        <PopUp showPopUp ={showAddReward} closePopUp={()=> setShowAddReward(false)} width={1440} height={1024} fitScreen>
          <AddReward reward={selectedReward} closeAddReward={()=>{ setShowAddReward(false); fetchData(); }}/>
        </PopUp>
        <PopUp showPopUp ={showAddProfile} closePopUp={()=> setShowAddProfile(false)} width={1440} height={1024} fitScreen>
          <AddProfileManager profile={selectedProfile} closeAddProfile={()=>{ setShowAddProfile(false); fetchData(); }}/>
        </PopUp>
    </div>
  );
}
