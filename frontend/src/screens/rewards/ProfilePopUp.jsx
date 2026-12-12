import { Link, useNavigate } from 'react-router-dom';
import './ProfilePopUp.css';
import Button from '../../components/Button.jsx';
import { useLanguage } from '../../hooks/LanguageContext.jsx';
import PopUp from '../../components/PopUp.jsx';
import { useState } from 'react';
import AddProfile from './AddProfile.jsx';
import { useProfile } from '../../hooks/ProfileContext.jsx';
// import { useNavigate } from 'react-router-dom';
// const tips = [10,15,20,25];


export default function ProfilePopUp() {


    const [showAddProfile, setShowAddProfile] = useState(false);
    const [showSignInProfile, setShowSignInProfile] = useState(false);
    const [selectedProfile, setSelectedProfile] = useState(null);
    
    const { t } = useLanguage();
    const { isKiosk } = useProfile();
    const navigate = useNavigate();
    
    const handleDone = () => {
        if(isKiosk){
            navigate('/kiosk/kiosktip')
        }
        else{
            navigate('/cashier/tip')
        }
    }
    
    const handleBack = () => {
        if(isKiosk){
            navigate('/kiosk/kioskcart')
        }
        else{
            navigate('/cashier')
        }
    }


    return (
        <div className="kiosktip" role="main">
            {/* {console.log("isKiosk registers as: " + isKiosk)} */}
            <span className="kiosktip-title">{t('Do you have a Rewards Account?')}</span>
            <div className="kiosktip-row kiosktip-row-tips profile-popup-choice-row">
                <Button onClick={()=>{setSelectedProfile(null); setShowAddProfile(true); setShowSignInProfile(true)}} className="kiosktip-btn">
                    {t('Yes')}
                </Button>
                <Button onClick={()=>{setSelectedProfile(null); setShowAddProfile(true); setShowSignInProfile(false)}} className="kiosktip-btn">
                    {t('No')}
                </Button>
            </div>
            <div className="kiosktip-row kiosktip-row-finish">
                <Button
                          className="kiosktip-btn" variant = "black"
                          onClick={()=> {handleDone();}}
                        >{t('Skip')}</Button>
                {/* <Button onClick={()=> {handleDone();}} className="kiosk-btn kiosktip-btn-finish">{t('Skip')}</Button> */}
                {/* <Link to="/payment" className="kiosktip-btn kiosktip-btn-finish">{t('Skip')}</Link> */}
            </div>
            <PopUp showPopUp ={showAddProfile} closePopUp={()=> setShowAddProfile(false)} width={900} height={640} fitScreen>
                <AddProfile profile={selectedProfile} closeAddProfile={()=>{ setShowAddProfile(false);}} checker={showSignInProfile}/>
            </PopUp>
        </div>
    );
}
