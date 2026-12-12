import './RewardsMenu.css';
import {useState, useEffect} from 'react';
import { getAllRewards, updateProfile } from '../../api.js';

import { useProfile } from '../../hooks/ProfileContext.jsx';
import { useCart } from '../../hooks/CartContext.jsx';
import { useLanguage } from '../../hooks/LanguageContext.jsx';
// import { useProfile } from '../../hooks/ProfileContext.jsx';

import PopUp from '../../components/PopUp.jsx';
import ChatPopup from '../kiosk/ChatPopup.jsx';
import Button from '../../components/Button.jsx';
import Dropdown from '../../components/Dropdown.jsx';
import imgChat from '../../assets/kiosk/chat-bubble.svg';
import imgCircle from '../../assets/kiosk/circle.svg';
import { useNavigate } from 'react-router-dom';



const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'zh-CN', name: '普通话' }, // mandarin
  { code: 'vi', name: 'Tiếng Việt' },
  { code: 'hi', name: 'हिन्दी' },
  { code: 'fr', name: 'Français' },
];
const languageByCode = (code) => LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
const languageByName = (name) => LANGUAGES.find((l) => l.name === name) ?? LANGUAGES[0];


export default function RewardsMenu(){
  // Shared language state (persists across kiosk pages): lang is a language code like 'en' or 'es', setLang changes it, t() translates text
  const { lang, setLang, t } = useLanguage();
  // Shared user context

  const navigate = useNavigate();

  const { items, applyReward } = useCart();
  const { selectedProfileReward, setSelectedProfileReward, isKiosk, signIn } = useProfile();

  const profile = useProfile();
  const user = profile?.user ?? {
    id_profile: 0,
    phone_number: '0000000000',
    reward_points: 0,
  };
  // Access the count of items in the cart from the CartContext to display in the cart icon
  // const {count} = useCart();
  // const {id_profile , phone_number , reward_points} = user;
  const [selectedReward, setSelectedReward] = useState(null);
  
  const [showChat, setShowChat] = useState(false);


  const [rewards, setRewards] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const handleDone = () => {
    if (selectedProfileReward) {
      if (selectedProfileReward.type === 'Physical') {
        console.log('Physical reward redeemed:', selectedProfileReward.name);
      }
      console.log('Selected reward:', selectedProfileReward);
      applyReward(selectedProfileReward);
    } else {
      applyReward(null);
    }

    if (isKiosk) {
      navigate('/kiosk/kiosktip');
    } else {
      navigate('/cashier/tip');
    }
  };


  async function fetchRewards() {
    try {
      const responseRewards = await getAllRewards();
      const dataRewards = await responseRewards;
      setRewards(dataRewards);
    }
    catch (error) {
      console.error("Error fetching reward data:", error);
    }
    finally {
      setLoading(false);
    }
  }
  
  useEffect(() => {
    fetchRewards();
  }, []);


  const sortedRewardsByPointCost = [...rewards].sort(
    (a, b) => Number(a.point_cost) - Number(b.point_cost)
  );
  

  return (
    <div className="rewards-screen" role="main">
    {console.log('Current profile.user:', profile?.user)}
     
      <header className="reward-header">
        {/* Language picker: shows each language by its own name so people can find theirs */}
        <div className="reward-lang">
          <Dropdown
            label="Language / Idioma"
            options={LANGUAGES.map((l) => l.name)}
            value={languageByCode(lang).name}
            onChange={(name) => setLang(languageByName(name).code)}
          />
        </div>
        <h1 aria-label={t("Rewards Menu")} className="reward-title">{t('Rewards')}</h1>
      </header>

      
      <div className="reward-subheader">
        <div className="reward-chatwrap">
          {/* <img className="reward-circle" src={imgCircle} alt="" /> */}
          <button type="button" className="reward-chat" aria-label={t("Chatbot")} onClick={() => setShowChat(true)}><img src={imgChat} alt="" /></button>
        </div>
        <div className="reward-profile">
          <span className="reward-profile-item">
            <span className="reward-profile-label">{t('Logged in as:')}</span>{' '}
            <strong>{user.id_profile === 0 ? t('Guest') : user.phone_number}</strong>
          </span>
          <span className="reward-profile-divider" aria-hidden="true">|</span>
          <span className="reward-profile-item">
            <span className="reward-profile-label">{t('Total points:')}</span>{' '}
            <strong>{user.reward_points}</strong>
          </span>
          <span className="reward-profile-divider" aria-hidden="true">|</span>
          <span className="reward-profile-item">
            <span className="reward-profile-label">{t('Selected reward:')}</span>{' '}
            <strong>{selectedProfileReward ? t(selectedProfileReward.name) : t('None')}</strong>
          </span>
        </div>
      </div>

      <div className="reward-clear-row">
        <button
          type="button"
          className="reward-item-button reward-clear-button"
          onClick={() => {setSelectedProfileReward(null);}}
        >
          {t('Clear Reward')}
        </button>
      </div>

      <div className="rewards-menu">
        {sortedRewardsByPointCost.map((reward) => {
            const isNotAvailable = (reward.point_cost > user.reward_points);
            const buttonMsg = isNotAvailable ? t('Unavailable') : (selectedProfileReward ? selectedProfileReward.id_reward == reward.id_reward ? t('Selected') : t('Apply Reward') : t('Apply Reward'));
            return (
              <div className="reward-item" key={reward.id_reward}>
                <span className="reward-item-name">{t(reward.name)}</span>
                <span className="reward-item-price">{`${Number(reward.point_cost)} ${t('Points')}`}</span>
                <span className="reward-item-description">{t(reward.description)}{isNotAvailable && ` ${t('(Not Enough Points)')}`}</span>
                <button
                  aria-label={`${buttonMsg} ${t(reward.name)}`}
                  type="button"
                  className={`reward-item-button${isNotAvailable ? ' not-enough-points' : ''}`}
                  disabled={isNotAvailable || (selectedProfileReward ? selectedProfileReward.id_reward == reward.id_reward : false)}
                  onClick={() => {setSelectedProfileReward(reward); console.log("BUTTON PRESSED:", reward);}}
                >
                  {isNotAvailable ? t('Unavailable') : (selectedProfileReward ? selectedProfileReward.id_reward == reward.id_reward ? t('Selected') : t('Apply Reward') : t('Apply Reward'))}
                </button>
                
              </div>
            );
          })}
        
      </div>
      <span className="rewards-sr-only" aria-live="polite">{selectedProfileReward ? `${t(selectedProfileReward.name)} ${("selected")}` : "No reward selected"}</span>
        <button
          type="button"
          className={`reward-item-button`}
          onClick={() => {handleDone();}}
        >
          {t('Continue to Payment Screen')}
        </button>
      <div>

      </div>

      <PopUp showPopUp={showChat} closePopUp={() => setShowChat(false)} width={900} height={700} fitScreen>
        <ChatPopup closeChat={() => setShowChat(false)} />
      </PopUp>
    </div>
  );
}
