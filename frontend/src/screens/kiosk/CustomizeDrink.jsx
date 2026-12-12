import { useEffect, useRef, useState } from 'react';
import imgX from '../../assets/customize-drink/x-square.svg';
import './CustomizeDrink.css';
import Button from '../../components/Button.jsx';
import {useSelection} from '../../hooks/useSelection.js';
import {useCart} from '../../hooks/CartContext.jsx';
import {useLanguage} from '../../hooks/LanguageContext.jsx';
import {useSimpleView} from '../../hooks/SimpleViewContext.jsx';
import {getToppings, getIngredientsByDrinkName, getSoldOutToppingNames} from '../../api.js';

const CUP_SIZES = ['Small', 'Medium', 'Large'];
const SUGARS = [
  '0% Sugar', '25% Sugar', '50% Sugar', '75% Sugar', '100% Sugar', '125% Sugar',
];
const TEMPS = [
  'No Ice', 'Light Ice', 'Regular Ice', 'Make Hot',
];
// Simple view shows these sections one at a time, in this order
const STEPS = ['Select Size', 'Select Additional Toppings', 'Select Sugar Level', 'Temperature Options'];

function getSizeAdjustmentLabel(size) {
  if (size === 'Small') return '-$0.50';
  if (size === 'Large') return '+$0.50';
  return null;
}

function getScreenLabel(size) {
  if (size === 'Small') return '50 cents less';
  if (size === 'Large') return '50 cents more';
  return null;
}

// initialItem: when provided, the popup edits that existing cart item instead of adding a new one.
export default function CustomizeDrink({ drink, closeCustomize, initialItem }) {
  const isEdit = Boolean(initialItem);

  //Default states for sugar and ice levels, toppings, and error handling (prefilled when editing)
  const [cupSize, setCupSize] = useState(initialItem?.cupSize ?? 'Medium');
  const [sugar, setSugar] = useState(initialItem?.sugar ?? '100% Sugar');
  const [ice, setIce] = useState(initialItem?.ice ?? 'Regular Ice');
  const [quantity, setQuantity] = useState(1);
  const [menuToppings, setMenuToppings] = useState([]);
  const [error, setError] = useState(null);
  const toppings = useSelection({ multiple: true });
  const [soldOutToppings, setSoldOutToppings] = useState(new Set());
  // Access addItem/updateItem from the CartContext to add or edit items in the cart
  const { addItem, updateItem } = useCart();
  const { t } = useLanguage();
  const { simple } = useSimpleView();

  // Simple view's current section. The popup unmounts when closed, so each drink starts at the first step.
  const [step, setStep] = useState(0);
  const isLastStep = step === STEPS.length - 1;
  // Move focus to the new section's title when the step changes, so screen readers announce it.
  // Skipped on the first render so opening the popup doesn't jump focus.
  const stepTitleRef = useRef(null);
  const firstStepRender = useRef(true);
  useEffect(() => {
    if (firstStepRender.current) {
      firstStepRender.current = false;
      return;
    }
    stepTitleRef.current?.focus();

    // Upon loading, do not automatically focus on any single element.
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

  }, [step]);

  // Fetch available toppings from the backend when the component mounts
  useEffect(() => {
    getToppings()
      .then(setMenuToppings)
      .catch((err) => setError(err.message));
  }, []);

  // When editing, preselect the item's existing toppings once the menu toppings have loaded (runs once)
  const seededToppings = useRef(false);
  useEffect(() => {
    if (!isEdit || seededToppings.current || menuToppings.length === 0) return;
    seededToppings.current = true;
    initialItem.toppings.forEach((topping) => toppings.toggle(topping.id_topping));
  }, [menuToppings]);

  useEffect(() => {
  getSoldOutToppingNames()
    .then((rows) => setSoldOutToppings(new Set(rows.map((row) => row.name))))
    .catch((err) => setError(err.message));
}, []);
  // Fetch ingredients for the selected drink to be put in the description section of the CustomizeDrink screen
  const [ingredients, setIngredients] = useState([]);
  useEffect(() => {
    if (!drink) return;
    getIngredientsByDrinkName(drink.name)
      .then(setIngredients)
      .catch((err) => setError(err.message));
  }, [drink]);

  // Calculate the total price based on the selected toppings and the base price of the drink
  const selectedToppings = menuToppings.filter((topping) => toppings.isSelected(topping.id_topping));
  const basePrice = selectedToppings.reduce(
    (sum, topping) => sum + Number(topping.price),
    Number(drink.price)
  );
  const sizePriceAdjustment = cupSize === 'Small' ? -0.5 : cupSize === 'Large' ? 0.5 : 0;
  const totalPrice = Math.round((basePrice + sizePriceAdjustment) * 100) / 100;

  function addToCart() {
    if (isEdit) {
      // Replace the existing cart item's choices instead of adding a new one
      updateItem(initialItem.cartId, { toppings: selectedToppings, cupSize, sugar, ice, price: totalPrice });
    } else {
      for (let i = 0; i < quantity; i += 1) {
        addItem({ drink, toppings: selectedToppings, cupSize, sugar, ice, price: totalPrice });
      }
    }
    closeCustomize();
  }

  function checkboxKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.click();
    }
  }

  const addControls = (
    <div className="cd-add-controls">
      {/* Quantity only applies when adding; editing changes the one existing item */}
      {!isEdit && (
        <span className="cd-quantity" role="group" aria-label={t('Quantity')}>
          <button
            type="button"
            onClick={() => setQuantity((current) => Math.max(1, current - 1))}
            disabled={quantity === 1}
            aria-label={t(`Remove one ${drink.name} from order`)}
          >
            -
          </button>
          <span aria-hidden="true" >{quantity}</span>
          <span aria-live="polite" className="kiosk-sr-only">{`${quantity}, ${t(`${drink.name} in order`)}`}</span>

          <button
            type="button"
            onClick={() => setQuantity((current) => current + 1)}
            aria-label={t(`Add another ${drink.name} to order`)}
          >
            +
          </button>
        </span>
      )}
      <button type="button" className="cd-add" onClick={addToCart}>
        {isEdit ? t('Save Changes') : t('Add to Cart')}
      </button>
    </div>
  );

  return (
    <>
      <button onClick={()=> closeCustomize()} className="cd-close" aria-label={t("Close")}><img src={imgX} alt="" /></button>

      {simple ? (
        // Simple view: one section at a time on the right, with Back/Next. Next becomes Add to Cart on the last step.
        <div className="cd-simple-layout" role="main">
          <section className="cd-preview">
            <img className="cd-drink" src={drink.image_url} alt="" />
            <div className="cd-info">
              <h2 className="cd-name" id="cd-name">{t(drink.name)}</h2>
              <div className="cd-desc">
                <p>Ingredients: {ingredients.map((row) => t(row.ingredient)).join(', ')}</p>
                <p>{t(cupSize)}</p>
                <span className="cd-price">{`${t('Price')}: $${totalPrice.toFixed(2)}`}</span>
              </div>
            </div>
          </section>

          <div className="cd-step">
            <p className="cd-step-count">{`${t('Step')} ${step + 1} of ${STEPS.length}`}</p>
            <h2 className="cd-step-title" ref={stepTitleRef} tabIndex={-1}>{t(STEPS[step])}</h2>

            <div className="cd-step-body">
              {step === 0 && (
                <div className="cd-step-list">
                  {CUP_SIZES.map((size) => (
                    <Button key={size} className="cd-option" selected={cupSize === size} onClick={() => setCupSize(size)} aria-label={`${t(size)}${t(getScreenLabel(size)) ? `, ${t(getScreenLabel(size))}` : ''}`}>
                      {t(size)}
                      {getSizeAdjustmentLabel(size) && <span aria-hidden="true" className="cd-size-price">{getSizeAdjustmentLabel(size)}</span>}
                    </Button>
                  ))}
                </div>
              )}

              {step === 1 && (
                <div className="cd-step-grid">
                  {error && <p>{t('Could not load toppings.')}</p>}
                  {menuToppings.map((topping) => {
                    const id = topping.id_topping;
                    const isSoldOut = soldOutToppings.has(topping.name);
                    return (
                      <Button key={id} className="cd-option" selected={toppings.isSelected(id)}
                              disabled={isSoldOut} onClick={() => toppings.toggle(id)} aria-label={`${t(topping.name)}, $${Number(topping.price).toFixed(2)}`}>
                        {t(topping.name)}{isSoldOut && ` ${t('(Sold Out)')}`}
                        <span className="cd-topping-price" aria-hidden="true">${Number(topping.price).toFixed(2)}</span>
                      </Button>
                    );
                  })}
                </div>
              )}

              {step === 2 && (
                <div className="cd-step-list">
                  {/* Buttons instead of checkboxes: tapping the chosen level keeps it, so one is always selected */}
                  {SUGARS.map((label) => (
                    <Button key={label} className="cd-option" selected={sugar === label} onClick={() => setSugar(label)}>
                      {t(label)}
                    </Button>
                  ))}
                </div>
              )}

              {step === 3 && (
                <div className="cd-step-list">
                  {TEMPS.map((label) => (
                    <Button key={label} className="cd-option" selected={ice === label}
                            disabled={label === 'Make Hot' && !drink.hot_available} onClick={() => setIce(label)}>
                      {t(label)}
                    </Button>
                  ))}
                </div>
              )}
            </div>

            <div className="cd-step-nav">
              <Button className="cd-option" disabled={step === 0} onClick={() => setStep(step - 1)}>
                {t('Back')}
              </Button>
              {isLastStep ? (
                addControls
              ) : (
                <Button className="cd-option" onClick={() => setStep(step + 1)}>{t('Next')}</Button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="cd-layout" role="main">
          <section className="cd-preview">
            <img className="cd-drink" src={drink.image_url} alt="" />
            {/* Name and description share one container so a long name pushes the description down instead of overlapping it */}
            <div className="cd-info">
              <h2 className="cd-name" id="cd-name">{t(drink.name)}</h2>
              <div className="cd-desc">
                <p>Ingredients: {ingredients.map((row) => t(row.ingredient)).join(', ')}</p>
                <p>{t(cupSize)}</p>
                <span className="cd-price">{`${t('Price')}: $${totalPrice.toFixed(2)}`}</span>
              </div>
            </div>
          </section>

          <section className="cd-customize">
            <div className="cd-size-section">
              <h2 className="cd-h2">{t('Select Size')}</h2>
              <div className="cd-size-options" role="group" aria-label={t('Select Size')}>
                {CUP_SIZES.map((size) => (
                  <Button key={size} className="cd-option cd-size-option" selected={cupSize === size} onClick={() => setCupSize(size)} aria-label={`${t(size)}${t(getScreenLabel(size)) ? `, ${t(getScreenLabel(size))}` : ''}`}>
                    {t(size)}
                    {getSizeAdjustmentLabel(size) && <span aria-hidden="true" className="cd-size-price">{getSizeAdjustmentLabel(size)}</span>}
                  </Button>
                ))}
              </div>
            </div>

            <section className="cd-topping-section">
              <h2 className="cd-h2">{t('Select Additional Toppings')}</h2>
              <div className="cd-scroll cd-scroll-sized" tabIndex={-1}>
                {error && <p>{t('Could not load toppings.')}</p>}
                {menuToppings.map((topping) => {
                  const id = topping.id_topping;
                  const isSoldOut = soldOutToppings.has(topping.name);
                  return (
                    <div key={id} className="cd-topping-card">
                      <Button
                        variant="image"
                        className="cd-topping"
                        selected={toppings.isSelected(id)}
                        disabled={isSoldOut}
                        onClick={() => toppings.toggle(id)}
                        aria-label={`${t(topping.name)}, $${Number(topping.price).toFixed(2)}`}
                      >
                        <img src={topping.image_url} alt="" />
                      </Button>
                      <div className="cd-topping-name" aria-hidden="true">
                        {t(topping.name)}{isSoldOut && ' (Sold Out)'}
                        <span className="cd-topping-price">+${Number(topping.price).toFixed(2)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="cd-options-section">
              <h2 className="cd-h2">{t('Select Sugar Level')}</h2>
              <div className="cd-sugar-options">
                {SUGARS.map((label) => (
                  <label key={label} className="cd-check">
                    <input
                      type="checkbox"
                      checked={sugar === label}
                      onChange={() => setSugar(sugar === label ? null : label)}
                      onKeyDown={checkboxKeyDown}
                      aria-label={t(label)}
                    />
                    <span aria-hidden="true">{t(label)}</span>
                  </label>
                ))}
              </div>

              <h2 className="cd-h2 cd-temperature-title">{t('Temperature Options')}</h2>
              <div className="cd-temperature-options">
                {TEMPS.map((label) => (
                  <Button key={label} className="cd-temp"
                          selected={ice === label} disabled={(label === 'Make Hot' && !drink.hot_available) || drink.category === "Slushies" || drink.category === "Food" } onClick={() => setIce(label)}>
                    {t(label)}
                  </Button>
                ))}
              </div>
            </section>

            <div className="cd-customize-actions">{addControls}</div>
          </section>
        </div>
      )}


    </>
  );
}