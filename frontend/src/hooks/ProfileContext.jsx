// Creates shared context for setting a profile for rewards usage

import { createContext, useContext, useState } from 'react';

const ProfileContext = createContext(null);

// Simplified kiosk view: no food images and larger text, for customers who find the full menu hard to read.
// Like the language setting, it's shared across the kiosk pages and resets when the customer leaves the kiosk.
export function ProfileProvider({ children }) {
  const [user, setProfile] = useState(null);
  const [isKiosk, setKiosk] = useState(false)
  const [selectedProfileReward, setSelectedProfileReward] = useState(null)

  const setIsKioskTrue = () =>
    setKiosk(true);
  const setIsKioskFalse = () =>
    setKiosk(false);
  
  const signIn = (profile) =>
    setProfile(profile);

  return (
    <ProfileContext.Provider value={{ user, signIn, isKiosk, setKiosk, selectedProfileReward, setSelectedProfileReward, setIsKioskTrue, setIsKioskFalse }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  return useContext(ProfileContext);
}