import { Link } from 'react-router-dom';
import {useEffect, useState} from 'react';

import imgCart from '../../assets/kiosk/shopping-cart.svg';
import imgChat from '../../assets/kiosk/chat-bubble.svg';
import imgCircle from '../../assets/kiosk/circle.svg';
import './Kiosk.css';
import PopUp from '../../components/PopUp.jsx';
import ChatPopup from './ChatPopup.jsx';
import CustomizeDrink from './CustomizeDrink.jsx';
import Button from '../../components/Button.jsx';
import { useCart } from '../../hooks/CartContext.jsx';
import { useLanguage } from '../../hooks/LanguageContext.jsx';
import { useSimpleView } from '../../hooks/SimpleViewContext.jsx';
import Dropdown from '../../components/Dropdown.jsx';
import {getDrinks, getSoldOutDrinkNamesByCategory} from '../../api.js';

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

// Drinks are cached at module level so returning to the kiosk (e.g. from the cart) renders instantly.
// The request starts as soon as this module is imported instead of waiting for the component to mount.
let drinksCache = null;
let drinksPromise = null;
function loadDrinks() {
  drinksPromise ??= getDrinks()
    .then((data) => (drinksCache = data))
    .finally(() => { drinksPromise = null; });
  return drinksPromise;
}
loadDrinks().catch(() => {}); // errors are surfaced when the component calls loadDrinks() again

// Warm the browser cache for a list of drink images.
function preloadImages(list) {
  list.forEach((drink) => { new Image().src = drink.image_url; });
}

export default function Kiosk() {
  // State variables for drinks, error handling, active category, and customization popup
  const [drinks, setDrinks] = useState(() => drinksCache ?? []);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(() => drinksCache === null);
  const [active, setActive] = useState(null);
  const [showCustomize, setShowCustomize] = useState(null);
  const [showChat, setShowChat] = useState(false);
  const [soldOut, setSoldOut] = useState(new Set());

  // Shared language state (persists across kiosk pages): lang is a language code like 'en' or 'es', setLang changes it, t() translates text
  const { lang, setLang, t } = useLanguage();
  // Simplified view: text-only menu with larger fonts
  const { simple, toggleSimple } = useSimpleView();

  // Use the in-flight/cached drinks request, refreshing in the background so menu edits still show up.
  // The visible category renders (and loads its images) first; other categories' images are
  // preloaded afterwards so they don't compete for bandwidth with what's on screen.
  useEffect(() => {
    let cancelled = false;
    (drinksPromise ?? loadDrinks())
      .then((data) => {
        if (cancelled) return;
        setDrinks(data);
        const first = data[0]?.category;
        setTimeout(() => preloadImages(data.filter((d) => d.category !== first)), 300);
      })
      .catch((err) => { if (!cancelled && !drinksCache) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  // Access the count of items in the cart from the CartContext to display in the cart icon
  const {count, addItem} = useCart();

  // Determine the unique categories of drinks and filter the visible drinks based on the active category
  const categories = [...new Set(drinks.map((drink) => drink.category))];
  const activeCategory = active ?? categories[0];
  const visibleDrinks = drinks.filter((drink) => drink.category === activeCategory);

  function selectDrink(drink) {
    if (drink.category === 'Food' || drink.name === 'Water') {
      addItem({
        drink,
        toppings: [],
        ...(drink.name === 'Water' && {
          cupSize: 'Medium',
          sugar: '0% Sugar',
          ice: 'Regular Ice',
        }),
        price: Number(drink.price),
      });
      return;
    }

    setShowCustomize(drink);
  }

  // Fetch which drinks in the active category are sold out whenever the category changes
  useEffect(() => {
    if (!activeCategory) return;
    getSoldOutDrinkNamesByCategory(activeCategory)
      .then((rows) => setSoldOut(new Set(rows.map((row) => row.name))))
      .catch((err) => setError(err.message));
  }, [activeCategory]);

  return (
    <div className="kiosk-screen" role="main">
      <header className="kiosk-header">
        {/* Language picker: shows each language by its own name so people can find theirs */}
        <div className="kiosk-lang">
          <Dropdown
            label="Language / Idioma"
            options={LANGUAGES.map((l) => l.name)}
            value={languageByCode(lang).name}
            onChange={(name) => setLang(languageByName(name).code)}
          />
        </div>
        <h1 className="kiosk-title">{t('FakeTea Kiosk')}</h1>
        <div className="kiosk-cartwrap" >
          <Link to="/kiosk/cart" className="kiosk-cart" role="link" aria-label={t("View Cart")}>
            <img src={imgCart} alt="" aria-hidden="true"/>
            {count > 0 && <span aria-hidden="true" className="kiosk-cart-count">{count}</span>}
            <p className="kiosk-viewcart" aria-hidden="true">{t('View Cart')}</p>
          </Link>
        </div>
      </header>

      <div className="kiosk-categories">
        {loading && Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="kiosk-category kiosk-skeleton" aria-hidden="true" />
        ))}
        {categories.map((category) => (
          <Button key={category} variant="blue" className="kiosk-category"
                  selected={category === activeCategory} onClick={() => setActive(category)}>
            {t(category)}
          </Button>
        ))}
      </div>


      <div className="kiosk-subheader">
        <div className="kiosk-chatwrap">
          <img className="kiosk-circle" src={imgCircle} alt="" />
          <button type="button" className="kiosk-chat" aria-label={t("Chatbot Assistant")} onClick={() => setShowChat(true)}><img src={imgChat} alt="" /></button>
        </div>
        <p className="kiosk-catname">{activeCategory ? t(activeCategory) : '\u00A0'}</p>
        <button type="button" className="kiosk-btn kiosk-simple-toggle" onClick={toggleSimple}>
          {simple ? t('Show Pictures') : t('Simple View')}
        </button>
      </div>

      <div className="kiosk-menu" aria-busy={loading}>
        {loading && <span className="kiosk-sr-only" role="status">{t('Loading menu...')}</span>}
        {loading && Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="kiosk-item kiosk-item-skeleton" aria-hidden="true">
            {!simple && <div className="kiosk-item-img kiosk-skeleton" />}
            <div className="kiosk-skeleton kiosk-skeleton-line" />
            <div className="kiosk-skeleton kiosk-skeleton-line is-short" />
          </div>
        ))}
        {error && <p>{t('Could not load drinks.')}</p>}
        {visibleDrinks.map((drink) => {
          const isSoldOut = soldOut.has(drink.name);
          return (
            <button
              key={drink.id_drink}
              
              type="button"
              className={`kiosk-item${isSoldOut ? ' is-sold-out' : ''}`}
              disabled={isSoldOut}
              onClick={() => selectDrink(drink)}
            >
              {!simple && <img className="kiosk-item-img" src={drink.image_url} alt={drink.name} aria-hidden="true" />}
              <span className="kiosk-item-name">{t(drink.name)}{isSoldOut && ` ${t('(Sold Out)')}`}</span>
              <span className="kiosk-item-price">${Number(drink.price).toFixed(2)}</span>
            </button>
          );
        })}
      </div>
      <PopUp
        showPopUp={showCustomize !== null}
        closePopUp={() => setShowCustomize(null)}
        width={1192}
        height={823}
        fitScreen
        labelledBy="cd-name"
      >
        <CustomizeDrink drink={showCustomize} closeCustomize={() => setShowCustomize(null)} />
      </PopUp>
      <PopUp showPopUp={showChat} closePopUp={() => setShowChat(false)} width={900} height={700} fitScreen labelledBy="chat-title">
        <ChatPopup closeChat={() => setShowChat(false)} />
      </PopUp>
    </div>
  );
}