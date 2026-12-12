import { Link } from 'react-router-dom';
import './Manager.css';
import React, { useState, useEffect } from 'react';
import { getWeather } from '../../api.js';

// Weather data set per-restaurant.
const weatherLatitude = '30.618238';
const weatherLongitude = '-96.327863';
const weatherUnits = 'imperial';
const weatherLanguage = 'en';

export default function Manager() {

  const [salesTotal, setSalesTotal] = useState(0);
  const [loadingTotal, setLoadingTotal] = useState(true);
  const [salesToday, setSalesToday] = useState(0);
  const [loadingToday, setLoadingToday] = useState(true);

  useEffect(() => {
    async function fetchSales() {
      try {
        const responseTotal = await fetch('/api/managerMain/totalsales'); // Adjust URL/port if needed
        const dataTotal = await responseTotal.json();

        const responseToday = await fetch('/api/managerMain/todaysales'); // Adjust URL/port if needed
        const dataToday = await responseToday.json();

        setSalesTotal(dataTotal.total);
        setSalesToday(dataToday.total);
      } 
      catch (error) {
        console.error("Error fetching sales data:", error);
      } 
      finally {
        setLoadingTotal(false);
        setLoadingToday(false);
      }
    }
    fetchSales();
  }, []); // Empty dependency array ensures this runs exactly once

  // 3. Format the number as currency (e.g., $1,234.56)
  const formattedToday = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(salesToday);

  const formattedTotal = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(salesTotal);

  const [itemsLowNonEdible, setItemsLowNonEdible] = useState([]);
  const [itemsOutNonEdible, setItemsOutNonEdible] = useState([]);
  const [itemsLowEdible, setItemsLowEdible] = useState([]);
  const [itemsOutEdible, setItemsOutEdible] = useState([]);
  const [loadingItemsLow, setLoadingItemsLow] = useState(true);
  const [loadingItemsOut, setLoadingItemsOut] = useState(true);

  useEffect(() => {
    async function fetchItems() {
    // Fetch data from the Express backend
    try{
      const responseEdibleLow = await fetch('/api/managerMain/ediblelow');
      const responseNonEdibleLow = await fetch('/api/managerMain/nonediblelow');

      const responseEdibleOut = await fetch('/api/managerMain/edibleout');
      const responseNonEdibleOut = await fetch('/api/managerMain/nonedibleout');

      const dataLowEdible = (await responseEdibleLow.json());
      const dataLowNonEdible = (await responseNonEdibleLow.json());
      const dataOutEdible = (await responseEdibleOut.json());
      const dataOutNonEdible = (await responseNonEdibleOut.json());

      // console.log(dataOut);

      setItemsLowEdible(dataLowEdible);
      setItemsLowNonEdible(dataLowNonEdible);
      setItemsOutEdible(dataOutEdible);
      setItemsOutNonEdible(dataOutNonEdible);
      } 
      catch (error) {
        console.error('Error fetching item data:', error);
      } 
      finally {
        setLoadingItemsLow(false);
        setLoadingItemsOut(false);
      }
    }
    fetchItems();
  }, []); // Empty dependency array means this runs once on mount

  const [dataWeather, setDataWeather] = useState([]);
  const [loadingDataWeather, setLoadingDataWeather] = useState(true);

  useEffect(() => {
    async function fetchWeather() {
      try {
        const responseWeather = await getWeather(weatherLatitude, weatherLongitude, weatherUnits,
            weatherLanguage);

        const dataWeather = (await responseWeather.json());

        setDataWeather(dataWeather);
      }
      catch (error) {
        console.error("Error fetching weather data:", error);
      }
      finally {
        setLoadingDataWeather(false);
      }
    }
    fetchWeather();
  }, []); // Empty dependency array ensures this runs exactly once

  const stockTable = (rows, loading, isEdible) => (
    <div className="manager-table">
      <table border="1" cellPadding="10" style={{ borderCollapse: 'separate', width: '100%' }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Quantity</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((item) => (
            <tr key={item.id_edible ?? `n${item.id_nonedible}`}>
              <td>{loading ? 'Loading...' : (item.id_edible !== undefined ? item.id_edible : item.id_nonedible)}</td>
              <td>{loading ? 'Loading...' : item.name}</td>
              <td>{loading ? 'Loading...' : (item.amount_servings !== undefined ? item.amount_servings : item.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="manager" role="main">
      <div className="manager-col">
        <div className="manager-btn-row">
          <Link to="/manager/inventory" className="manager-btn">
            <span className="manager-btn-text">Edit Inventory</span>
          </Link>
          <Link to="/manager/orders" className="manager-btn">
            <span className="manager-btn-text">Order History</span>
          </Link>
        </div>
        {/* EDIBLE TABLES */}
        <section className="manager-stock">
          <p className="manager-label">Out of Stock (Edible)</p>
          {stockTable(itemsOutEdible, loadingItemsOut, true)}
        </section>
        <section className="manager-stock">
          <p className="manager-label">Running Low (Edible)</p>
          {stockTable(itemsLowEdible, loadingItemsLow, true)}
        </section>
      </div>

      <div className="manager-col manager-col--middle">
        <Link to="/manager/employees" className="manager-btn">
          <span className="manager-btn-text">Edit Employees</span>
        </Link>
        <Link to="/manager/rewards" className="manager-btn">
          <span className="manager-btn-text">Edit Rewards</span>
        </Link>
        <Link to="/manager/menu" className="manager-btn">
          <span className="manager-btn-text">Edit Menu Items</span>
        </Link>
        {/* NON-EDIBLE TABLES */}
        <section className="manager-stock">
          <p className="manager-label">Out of Stock (Non-Edible)</p>
          {stockTable(itemsOutNonEdible, loadingItemsOut, false)}
        </section>
        <section className="manager-stock">
          <p className="manager-label">Running Low (Non-Edible)</p>
          {stockTable(itemsLowNonEdible, loadingItemsLow, false)}
        </section>
      </div>

      <div className="manager-col manager-col--right">
        <Link to="/manager/sales-report" className="manager-btn manager-btn--sales">
          <span className="manager-btn-text manager-sales-link">
            <span className="manager-sales-main">Sales Report</span>
            <span className="manager-sales-sub">(Ingredient Usage, Total Sales)</span>
          </span>
        </Link>
        <Link to="/manager/x-report" className="manager-btn manager-btn--xreport">
          <span className="manager-btn-text">X-Report</span>
        </Link>
        <div className="manager-stat">
          <div className="manager-stat-title">Today’s Sales</div>
          <div className="manager-stat-value">{loadingToday ? 'Loading...' : formattedToday}</div>
        </div>
        <div className="manager-stat">
          <div className="manager-stat-title">All-Time Sales</div>
          <div className="manager-stat-value">{loadingTotal ? 'Loading...' : formattedTotal}</div>
        </div>

        {/* WEATHER */}
        <div className="manager-weather">
          {loadingDataWeather ? (
              <div className="manager-weather-loading">Loading...</div>
          ) : (
              <>
                {dataWeather?.icon && (
                    <img
                        className="manager-weather-icon"
                        src={`${dataWeather.icon}`}
                        alt={dataWeather.description ?? 'weather'}
                    />
                )}
                <div className="manager-weather-temp">
                  {dataWeather?.temp !== undefined
                      ? `${dataWeather.temp}°F`
                      : '--'}
                </div>
                <div className="manager-weather-desc">
                  {dataWeather?.description ?? ''}
                </div>
              </>
          )}
        </div>
      </div>
    </div>
  );
}
