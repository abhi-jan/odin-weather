import { weatherData } from "./grab_weather.js";


document.getElementById("weather-form").addEventListener("submit", async (event) => {
    event.preventDefault(); 
    try{
        const data = await weatherData()
        console.log(data)
    }catch (error){
        console.log(error)
        alert(error.message)
    }
})
