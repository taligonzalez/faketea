// Contains functions to make API requests to the backend server.

// Helper function to make clean fetch requests to the backend API, handling JSON parsing and error checking.
async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  // return res.json();
  // If there is no content, return null.
  if (res.status === 204) return null;
  // Only parse a non-empty response.
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export const getDrinks = () => request('/menu/drinks');
// export const getIngredientsByDrinkName = (drinkName) => request(`/managerEditMenu/getingredientsbydrinkname/${encodeURIComponent(drinkName)}`);
export const addDrink = (item) => request(`/managerEditMenu/adddrink`, { method: 'POST', body: JSON.stringify(item) });
export const updateDrink = (id, update) => request(`/managerEditMenu/updatedrink/${id}`, { method: 'PUT', body: JSON.stringify(update) });
export const deleteDrink = (id) => request(`/managerEditMenu/deletedrink/${id}`, { method: 'DELETE' });

export const getToppings = () => request('/menu/toppings');
export const addTopping = (item) => request('/managerEditMenu/addtopping', { method: 'POST', body: JSON.stringify(item) });
export const updateTopping = (id, update) => request(`/managerEditMenu/updatetopping/${id}`, { method: 'PUT', body: JSON.stringify(update) });
export const deleteTopping = (id) => request(`/managerEditMenu/deletetopping/${id}`, { method: 'DELETE' });

export const getIngredientsByDrinkName = (drinkName) => request(`/menu/ingredients/${encodeURIComponent(drinkName)}`);
export const getIngredientIdsByDrinkId = (drinkId) => request(`/menu/drink-ingredients/${drinkId}`);
export const createOrder = (order) => request('/orders', { method: 'POST', body: JSON.stringify(order) });
export const getSoldOutDrinkNamesByCategory = (category) => request(`/menu/soldout/${encodeURIComponent(category)}`);
export const getSoldOutToppingNames = () => request('/menu/soldout-toppings');
export const getCategories = () => request('/menu/drink-category');

// Manager main API functions for sales and inventory.
export const getTotalSales = () => request('/managerMain/totalsales');
export const getTodaySales = () => request('/managerMain/todaysales');

export const getNonEdibleOut = () => request('/managerMain/nonedibleout');
export const getEdibleOut = () => request('/managerMain/edibleout');
export const getNonEdibleLow = () => request('/managerMain/nonediblelow');
export const getEdibleLow = () => request('/managerMain/ediblelow');
// End of manager main API functions for sales and inventory.

// Manager API for editing the inventory.
export const getAllInvEdible = () => request('/managerEditInventory/ediblels');
export const getAllInvNonedible = () => request('/managerEditInventory/nonediblels');
export const addEdible = (item) => request('/managerEditInventory/addEdible', { method: 'POST', body: JSON.stringify(item) });
export const addNonedible = (item) => request('/managerEditInventory/addNonedible', { method: 'POST', body: JSON.stringify(item) });
export const updateEdible = (name, update) => request(`/managerEditInventory/updateEdible/${encodeURIComponent(name)}`, { method: 'PATCH', body: JSON.stringify(update) });
export const updateNonedible = (name, update) => request(`/managerEditInventory/updateNonedible/${encodeURIComponent(name)}`, { method: 'PATCH', body: JSON.stringify(update) });
export const deleteEdible = (id) => request(`/managerEditInventory/deleteEdible/${id}`, { method: 'DELETE' });
export const deleteNonEdible = (id) => request(`/managerEditInventory/deleteNonEdible/${id}`, { method: 'DELETE' });
// End of manager API for editing the inventory.

// Manager API for the employees functionality.
export const addEmployee = (item) => request('/managerEmployees/add', { method: 'POST', body: JSON.stringify(item) });
export const updateEmployee = (id, item) => request(`/managerEmployees/update/${id}`, { method: 'PUT', body: JSON.stringify(item) });
export const deleteEmployee = (id) => request(`/managerEmployees/delete${id}`, { method: 'DELETE' });

export const getOutOfStock = () => request('/inventory/out-of-stock');
export const getRunningLow = () => request('/inventory/running-low');
export const getPendingOrders = () => request('/orders/pending-orders');
export const completeOrder = (ordIds) => request('/orders/complete-order', { method: 'PATCH', body: JSON.stringify({ordIds})});
// End of manager API for the employees functionality.

// Rewards API for the rewards functionality.
export const getProfileIDByPhone = (phone_number) => request(`/rewards/phoneid/${encodeURIComponent(phone_number)}`);
export const getProfilePointTotal = (phone_number) => request(`/rewards/pointtotal/${encodeURIComponent(phone_number)}`);
export const addPoints = (phone_number, drink_count, topping_count) => request(`/rewards/addpoints/${encodeURIComponent(phone_number)}`, { method: 'PUT', body: JSON.stringify({drink_count, topping_count})});
export const addNewProfile = (phone_number) => request(`/rewards/newprofile/${encodeURIComponent(phone_number)}`, { method: 'POST', body: JSON.stringify({phone_number})});
export const getAllProfiles = () => request('/rewards/allprofiles');
export const updateProfile = (id, profile) => request(`/rewards/updateprofile/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(profile)});
export const deleteProfile = (id) => request(`/rewards/deleteprofile/${encodeURIComponent(id)}`, { method: 'DELETE' });
export const getProfileByPhone = (phone_number) => request(`/rewards/profile/${encodeURIComponent(phone_number)}`);

export const addReward = (reward) => request('/rewards/addreward', { method: 'POST', body: JSON.stringify(reward)});
export const updateReward = (id, reward) => request(`/rewards/updatereward/${id}`, { method: 'PUT', body: JSON.stringify(reward)});
export const getRewardCostByID = (id) => request(`/rewards/costbyid/${id}`);
export const getRewardCostByName = (name) => request(`/rewards/costbyname/${encodeURIComponent(name)}`);
export const deleteReward = (id) => request(`/rewards/deletereward/${encodeURIComponent(id)}`, { method: 'DELETE' });
export const getAllRewards = () => request('/rewards/allrewards');
// End of rewards API for the rewards functionality.

// Manager API for the Order History page.
export const getOrderHistory = ({ sort = 'id_order_asc', time = 'all_time', cursor, limit = 25 } = {}) => {
  const params = new URLSearchParams();
  params.set('sort', sort);
  params.set('time', time);
  if (cursor) params.set('cursor', cursor);
  params.set('limit', String(limit));
  return request(`/managerOrderHistory/history?${params.toString()}`);
};
export const voidOrderStatus = (id) => request(`/managerOrderHistory/updateOrderStatus/${id}`, { method: 'PATCH', body: JSON.stringify({status: "voided"})});
// End of manager API for the Order History page.

// Manager API for the Sales Report page.
export const getDrinksAndToppingsSalesReport = ({ startDate = '', endDate = '' } = {}) => {
  const params = new URLSearchParams();
  params.set('startDate', startDate);
  params.set('endDate', endDate);
  return request(`/managerSalesReport/drinksAndToppingsSalesReport?${params.toString()}`);
};

export const getEdibleInvSalesReport = ({ startDate = '', endDate = '' } = {}) => {
  const params = new URLSearchParams();
  params.set('startDate', startDate);
  params.set('endDate', endDate);
  return request(`/managerSalesReport/edibleInvSalesReport?${params.toString()}`);
};

export const getNonedibleInvSalesReport = ({ startDate = '', endDate = '' } = {}) => {
  const params = new URLSearchParams();
  params.set('startDate', startDate);
  params.set('endDate', endDate);
  return request(`/managerSalesReport/nonedibleInvSalesReport?${params.toString()}`);
};
// End of manager API for the Sales Report page.

// Google Translate API
export async function translateTexts(texts, target) {
  const res = await fetch('/api/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texts, target }),
  });
  if (!res.ok) throw new Error('Translation failed');
  const data = await res.json();
  return data.translations;
}
// End of Google Translate API

export async function generateChatbotResponse(userQuery, lang = 'en', history = []) {
  const res = await fetch('/api/chatbot', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: userQuery, lang, history }),
    signal: AbortSignal.timeout(30000), // give up if the backend never answers
  });
  if (!res.ok) throw new Error('Chatbot generation failed');
  const data = await res.json();
  return data.generatedText;
}


// Manual database translation
export const getTranslationLookup = (lang) =>
  fetch(`/api/translations/lookup?lang=${lang}`).then((r) => r.json());

export const getDrinkTranslations = (lang) =>
  fetch(`/api/translations/drinks?lang=${lang}`).then((r) => r.json());

export const getToppingTranslations = (lang) =>
  fetch(`/api/translations/toppings?lang=${lang}`).then((r) => r.json());

const putTranslation = (kind, id, lang, name) =>
  fetch(`/api/translations/${kind}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lang, name }),
  }).then((r) => {
    if (!r.ok) throw new Error('Could not save translation');
    return r.json();
  });

export const saveDrinkTranslation = (id, lang, name) => putTranslation('drinks', id, lang, name);
export const saveToppingTranslation = (id, lang, name) => putTranslation('toppings', id, lang, name);

// End of manual database translation

export async function getWeather(lat='0.0', lon='0.0', units='standard', lang = "en") {
  const res = await fetch('/api/weather', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lat, lon, units, lang }),
    signal: AbortSignal.timeout(30000), // give up if the backend never answers
  });
  if (!res.ok) throw new Error('Failed to retrieve weather data.');
  return res;
}
