import ScreenFrame from '../../components/ScreenFrame.jsx';
import imgX from '../../assets/customize-drink/x-square.svg';
import './AddProfile.css';
import { useState, useEffect } from 'react';
import { addNewProfile, updateProfile, deleteProfile, getProfileByPhone} from '../../api.js';
import { useNavigate } from 'react-router-dom';
import { useProfile } from '../../hooks/ProfileContext.jsx';
import { useLanguage } from '../../hooks/LanguageContext.jsx';

// import { use}
// id_profile | phone_number | reward_points
const fields = [
    { key: 'phone_number', label: 'Profile Phone Number', support: 'Input Phone Number for Profile'},
    { key: 'reward_points', label: 'Profile Point Total', support: 'Input Point Total for Profile'},
]

export default function AddProfile({profile, closeAddProfile, checker=false, manager=false}) {
    const isEdit = !!profile;
    const isChecker = checker;
    const isManager = manager;
    const navigate = useNavigate();

    const { t} = useLanguage();
    const { user, signIn, isKiosk } = useProfile();
    
    const [values, setValues] = useState({ phone_number: profile?.phone_number ?? '', 
                                            reward_points: profile?.reward_points ?? '' });

    const [error, setError] = useState(null);
    const handleChange = (key, value) =>
        setValues((prev) => ({ ...prev, [key]: value }));

    
    const handleSubmit = async () => {
        // if (!values.phone_number) {
        //     setError("Phone number is required.");
        //     return;
        // }
        // if (isEdit && !values.reward_points) {
        //     setError("Number of points is required.");
        //     return;
        // }
      const cleanPhone = String(values.phone_number).replace(/[-()\s]/g, '');
        if (isEdit) {
          if (!cleanPhone || isNaN(cleanPhone) || values.reward_points === '' || isNaN(values.reward_points) || Number(values.reward_points) < 0) {
            setError("Phone Number must be present, and Reward Points amount must be a non-negative number.");
            return;
          }
        }

        if (!cleanPhone || isNaN(cleanPhone)) {
          setError("Phone Number must use valid integers.");
          return;
        }

        if (cleanPhone.length < 10 || cleanPhone.length > 15) {
          setError("Phone Number must be valid length.");
          return;
        }
        
        if (isChecker) {
          try {
            const matches = await getProfileByPhone(cleanPhone);
            const curr_user = matches[0];
            if (curr_user) {
              signIn(curr_user);
              navigate('/rewards/rewards-menu');
              return;
            }
            setError("Phone Number is not attached to an account");
          } catch (err) {
            setError(err.message || "An error occurred while signing in.");
          }
          return;
        }

        if (!isEdit) {
          try {
            const matchingProfiles = await getProfileByPhone(cleanPhone);
            if (matchingProfiles.length > 0) {
              setError("An account with this phone number already exists");
              return;
            }
          } catch (err) {
            console.error("Error checking profile phone number:", err);
            setError(err.message || "An error occurred while checking the profile phone number.");
            return;
          }
        }

        // const payload = { name: values.name, position: values.position, phone_number: values.phone,
        //             current_pay_rate: values.pay, hours_worked_for_week: values.hours };

        const payload = { phone_number: cleanPhone, reward_points: values.reward_points };

        try {
            if (isEdit) {
              await updateProfile(profile.id_profile, payload);
              closeAddProfile();
              return;
            } else {
              await addNewProfile(cleanPhone);
            }

            
            if (!isManager) {
              const matches = await getProfileByPhone(cleanPhone);
              const curr_user = matches[0];
              
              if (curr_user) {
                  signIn(curr_user);
                  closeAddProfile();
                  if (isKiosk) {
                    navigate('/kiosk/kiosktip');
                  } else {
                    navigate('/cashier/tip');
                  }
                  return; // <-- Prevents falling through to setError!
              }
              setError("New user not found in database new account.");
              } else {
                  closeAddProfile();
              }
          } catch (err) {
              console.error("API Error caught:", err);
              setError(err.message || `An error occurred while ${isEdit ? 'updating' : 'adding'} the profile.`);
          }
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
    <div className="rewards-profile-dialog" role="main">
      <button onClick={() => closeAddProfile()} type="button" className="rewards-profile-close" aria-label={t("Close")}>
        <img src={imgX} alt="" />
      </button>

      <span className="rewards-profile-title">{isChecker ? t('Sign In') : isEdit ? t('Edit Profile') : t('Add New Profile')}</span>
      <div className="rewards-profile-fields">
        {fields.map((field) => (
          <label key={field.label} className="rewards-profile-field" style={{ display: (!isEdit && field.key === 'reward_points') ? 'none' : undefined }}>
            <span aria-hidden="true" className="rewards-profile-label">{t(field.label)}</span>
            <input
              className="rewards-profile-input"
              type="text"
              value={values[field.key]}
              onChange={(e) => handleChange(field.key, e.target.value)}
            />
            <span className="rewards-profile-support">{t(field.support)}</span>
          </label>
        ))}
      </div>

      {error && (
        <p className="rewards-profile-error" role="alert">
          {t(error)}
        </p>
      )}

      <div className="rewards-profile-actions">
        <button onClick={handleDelete} type="button" className="rewards-profile-submit rewards-profile-delete" style={{ display: isEdit ? undefined : 'none' }}>
          {t('Delete Profile')}
        </button>
        <button onClick={handleSubmit} type="button" className="rewards-profile-submit">
          {t('Submit')}
        </button>
      </div>
    </div>
  );
}
