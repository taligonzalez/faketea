import { Router } from 'express';

const router = Router();

const apiKey = process.env.OPENWEATHER_API_KEY;

// Append '/' to the server's path to send a query to OpenWeather API.
router.post('/', async (req, res) => {
    const { lat, lon, units, lang } = req.body;
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=${units}&lang=${lang}`;
    console.log(url);
    try {
        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({ error: data.message });
        }

        // Construct res to return from this routing API.
        res.json({
            location_name: data.name,
            temp: data.main.temp,
            feels_like_temp: data.main.feels_like,
            description: data.weather[0].description,
            icon: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`
        });
    } catch (err) {
        console.error('Failed to retrieve weather data.', err);
        res.status(500).json({ error: 'Failed to retrieve weather data.' });
    }
});

export async function getWeather(lat='0.0', lon='0.0', units='standard', lang = "en") {
  const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=${units}&lang=${lang}`)
const data=await res.json();
return{temp: data.main.temp, description: data.weather[0].description};
  
}

export default router;