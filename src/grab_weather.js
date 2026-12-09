const key = "YOUR_VISUAL_CROSSING_API_KEY";

async function grabWeather(location) {
    const url = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodeURIComponent(location)}?key=${key}`;
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
    }
    return response.json();
}

export async function weatherData() {
    try {
        const input = document.getElementById("weather-input")
        const location = input.value.trim().toLowerCase()

        const data = await grabWeather(location);
        const matchesResolved = data.resolvedAddress?.toLowerCase().includes(location)
        const matchesAddress = data.address?.toLowerCase().includes(location)
        if (!matchesResolved && !matchesAddress) {
            throw new Error(`Could not verify weather data for "${location}".`)
        }

        return data
    } catch (error) {
        console.error(error);
        throw error;
    }
}
