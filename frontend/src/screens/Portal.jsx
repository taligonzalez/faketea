import { Link, useNavigate } from 'react-router-dom';
import './Portal.css';
import {useGoogleLogin} from '@react-oauth/google';

const links = [
  { label: 'Cashier Interface', to: '/cashier', target: '_blank' },
  { label: 'Manager Interface', to: '/manager', requiresLogin: true },
  { label: 'Customer Kiosk',    to: '/kiosk',   target: '_blank' },
  { label: 'Kitchen Display',   to: '/kitchen', target: '_blank' },
  // { label: 'Rewards Display',   to: '/rewards/rewards-manager', target: '_blank' },
];

export default function Portal() {
  const navigate = useNavigate();

  const managers = (import.meta.env.VITE_MANAGERS || '').split(',').map((email) => email.trim().toLowerCase());

  const managerLogin = useGoogleLogin({
    prompt: 'select_account',
    onSuccess: async ({access_token}) => {
      const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: {Authorization: `Bearer ${access_token}`}
      });
      const {email} = await res.json();

      if(!managers.includes(email?.toLowerCase())){
        localStorage.removeItem('manager');
        alert('Google Account Does Not Have Permission To Access.');
        return;
      }
      localStorage.setItem('manager', 'true');
      navigate('/manager');
    },
    onError: ()=> alert('Google Login Failed')
  });

  

  return (
    <div className="portal" role="main">
      <h1 className="portal-title">FakeTea Software Portal</h1>
      <div className="portal-grid">
        {links.map((l) => 
          l.requiresLogin ? (
            <button key={l.label} type="button" onClick={() => managerLogin()} className="portal-link">
            <span className="portal-link-text">{l.label}</span>
          </button> ) : 
          (<Link key={l.label} to={l.to} target={l.target} className="portal-link">
            <span className="portal-link-text">{l.label}</span>
          </Link>)
        )}
      </div>
    </div>
  );
}