import ScreenFrame from '../../components/ScreenFrame.jsx';
import imgX from '../../assets/customize-drink/x-square.svg';
import './AddProfile.css';
import { useState, useEffect } from 'react';
import { addNewProfile, updateProfile, deleteProfile, getProfileByPhone, getAllProfiles } from '../../api.js';
import { useNavigate } from 'react-router-dom';
// import { useProfile } from '../../hooks/ProfileContext.jsx';
// import { useLanguage } from '../../hooks/LanguageContext.jsx';
// import { use}


const profiles = await getAllProfiles();

// id_profile | phone_number | reward_points
const fields = [
    { key: 'phone_number', label: 'Profile Phone Number', support: 'Input Phone Number for New Profile', left: 66, top: 208 },
    { key: 'reward_points', label: 'Profile Point Total', support: 'Input Point Total for New Profile', left: 681, top: 208 },
]

export default function AddProfileManager({profile, closeAddProfile}) {
    const isEdit = !!profile;
    const isManager = true;
    const navigate = useNavigate();

    // const { t} = useLanguage();
    // const { user, signIn } = useProfile();
    
    const [values, setValues] = useState({ phone_number: profile?.phone_number ?? '', 
                                            reward_points: profile?.reward_points ?? '' });

    const [error, setError] = useState(null);
    const handleChange = (key, value) =>
        setValues((prev) => ({ ...prev, [key]: value }));
    
    const handleSubmit = () => {
        // if (!values.phone_number) {
        //     setError("Phone number is required.");
        //     return;
        // }
        // if (isEdit && !values.reward_points) {
        //     setError("Number of points is required.");
        //     return;
        // }
        if(isEdit){
            if (isNaN(values.phone_number) || isNaN(values.reward_points) || Number(values.reward_points) < 0) {
                setError("Phone Number must be present, and Reward Points amount must be a non-negative number.");
                return;
            }
        }
        
        if (isNaN(values.phone_number)) {
            setError("Phone Number must use valid integers.");
            return;
        }
        if ((values.phone_number.length < 10 || values.phone_number.length > 15) || isNaN(values.phone_number)) {
            setError("Phone Number must be valid length.");
            return;
        }

        // if(isChecker){
        //   // if(profiles != null){
          
        //     const curr_user = profiles.find((p) => p.phone_number === values.phone_number);    
        //     if (curr_user) {
        //       signIn(curr_user);
        //       console.log(user);
        //       navigate('/rewards/rewards-menu');
        //       return curr_user;
        //     } 
        //     setError("Phone Number is not attached to an account");
        //     return;
        //   // }
        //   // setError("Phone Number is not attached to an account");
        //   // return;
        // }


        // const payload = { name: values.name, position: values.position, phone_number: values.phone,
        //             current_pay_rate: values.pay, hours_worked_for_week: values.hours };

        const payload = { phone_number: values.phone_number, reward_points: values.reward_points };

        const request = isEdit ? updateProfile(profile.id_profile, payload) : addNewProfile(values.phone_number);
        // const request = addNewProfile(payload.phone_number);

        if (!request || typeof request.then !== 'function') {
            setError("Critical Error: request did not return a valid promise.");
            return;
        }
        request
            .then(() => {
            setError(null);
            closeAddProfile();
            })
            .catch((err) => {
            console.error("API Error caught:", err);
            setError(err.message || `An error occurred while ${isEdit ? 'updating' : 'adding'} the profile.`);
            });
         
        // if(!isChecker & !isEdit & !isManager){
        //   navigate('/payment')
        // }
    };

    const handleDelete = () => {
        deleteProfile(profile.id_profile)
            .then(() => {
            setError(null);
            closeAddProfile();
            })
            .catch((err) => {
            console.error("API Error caught:", err);
            setError(err.message || "An error occurred while deleting the profile.");
            });
    };

  return (
    // <ScreenFrame width={1440} height={1024} name="Add New Employee">
    <div role="main">
      <p className="profile-title" style={{ left: 0, top: 80, width: 645 }}>{isEdit ? 'Edit Profile' : 'Add New Profile'}</p>
      {fields.map((field) => (
        <div key={field.label} className="profile-field" style={{ left: field.left, top: field.top, width: 436, height: 106, display: (!isEdit && field.key === 'reward_points') ? 'none' : 'inline-block'}}>
          <span className="profile-label">{field.label}</span>
          <input 
            className="profile-input" 
            type="text"
            value={values[field.key]}
            onChange={(e) => handleChange(field.key, e.target.value)}
          />
          {/* <img className="addemployee-line" src={activeIndicator} alt="" /> */}
          <p className="profile-support">{field.support}</p>
        </div>
      ))}

      <button onClick={() => closeAddProfile()} type="button" className="profile-close" aria-label="Close">
        <img src={imgX} alt="" />
      </button>

      {error && (
        <p className="profile-error" role="alert" style={{ left: 69, top: 915, width: 940 }}>
          {error}
        </p>
      )}

      <button onClick={() =>{handleSubmit();}} type="button" className="profile-submit" style={{ left: 1039, top: 840, width: 328, height: 64 }}>
        {'Submit'}
      </button>
      <button onClick={handleDelete} type="button" className="profile-submit" style={{ left: 650, top: 840, width: 328, height: 64, display: isEdit ? 'inline-block' : 'none' }}>
        {'Delete Profile'}
      </button>
    </div>
  );
}
