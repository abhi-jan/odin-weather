import { weatherData } from "./grab_weather.js";

(() => {
    const results = document.getElementById("weather-results")
    const controls = document.getElementById("forecast-controls")
    const dateSelect = document.getElementById("forecast-date")
    const timeSelect = document.getElementById("forecast-time")
    const forecastContainer = document.getElementById("forecast-container")
    let days = []

    const displayFields = [
        ["Temperature", "temp", "°F"],
        ["Feels like", "feelslike", "°F"],
        ["Humidity", "humidity", "%"],
        ["Wind speed", "windspeed", " mph"],
        ["Chance of precipitation", "precipprob", "%"],
        ["UV index", "uvindex", ""],
        ["Conditions", "conditions", ""],
    ]

    const getTemperatureClass = (temperature) => {
        if (!Number.isFinite(temperature)) return "temperature-unknown"
        if (temperature <= 32) return "temperature-cold"
        if (temperature <= 50) return "temperature-cool"
        if (temperature <= 68) return "temperature-mild"
        if (temperature <= 85) return "temperature-warm"
        return "temperature-hot"
    }

    const getDayPart = (conditions, day) => {
        const time = conditions.datetimeEpoch
        const sunrise = conditions.sunriseEpoch ?? day?.sunriseEpoch
        const sunset = conditions.sunsetEpoch ?? day?.sunsetEpoch

        if (
            Number.isFinite(time) &&
            Number.isFinite(sunrise) &&
            Number.isFinite(sunset)
        ) {
            return time >= sunrise && time < sunset ? "day" : "night"
        }

        if (conditions.icon?.endsWith("-day")) return "day"
        if (conditions.icon?.endsWith("-night")) return "night"
        return "unknown"
    }

    const createWeatherCard = (title, conditions, day, location) => {
        const card = document.createElement("div")
        const temperature = conditions.temp
        const dayPart = getDayPart(conditions, day)
        card.className = `weather-card ${getTemperatureClass(temperature)} day-part-${dayPart}`

        const heading = document.createElement("h2")
        heading.textContent = title
        card.append(heading)

        if (location) {
            const locationLabel = document.createElement("p")
            locationLabel.className = "weather-location"
            locationLabel.textContent = location
            card.append(locationLabel)
        }

        const details = document.createElement("dl")
        details.className = "weather-details"

        for (const [label, field, unit] of displayFields) {
            const value = conditions[field]
            if (value === undefined || value === null || value === "") continue

            const term = document.createElement("dt")
            term.textContent = label
            const description = document.createElement("dd")
            description.textContent = `${value}${unit}`
            details.append(term, description)
        }

        card.append(details)
        return card
    }

    const hideForecast = () => {
        forecastContainer.replaceChildren()
        forecastContainer.classList.remove("is-visible")
    }

    controls.addEventListener("change", (event) => {
        if (event.target === dateSelect) {
            const selectedDay = days.find((day) => day.datetime === dateSelect.value)
            const hours = selectedDay?.hours ?? []

            timeSelect.replaceChildren(new Option("Select a time", ""))
            for (const hour of hours) {
                timeSelect.add(new Option(hour.datetime, hour.datetime))
            }

            timeSelect.disabled = hours.length === 0
            hideForecast()
            return
        }

        if (event.target !== timeSelect) return

        const selectedDay = days.find((day) => day.datetime === dateSelect.value)
        const selectedHour = selectedDay?.hours?.find(
            (hour) => hour.datetime === timeSelect.value
        )

        if (!selectedHour) {
            hideForecast()
            return
        }

        forecastContainer.replaceChildren(
            createWeatherCard(
                `Forecast for ${selectedHour.datetime}`,
                selectedHour,
                selectedDay
            )
        )
        forecastContainer.classList.add("is-visible")
    })

    const displayData = (data) => {
        const currentConditions = data.currentConditions
        results.replaceChildren()
        if (currentConditions) {
            results.append(
                createWeatherCard(
                    "Current weather",
                    currentConditions,
                    undefined,
                    data.resolvedAddress || data.address
                )
            )
        }

        days = Array.isArray(data.days) ? data.days : []
        dateSelect.replaceChildren(new Option("Select a date", ""))
        for (const day of days) {
            if (day.datetime) {
                dateSelect.add(new Option(day.datetime, day.datetime))
            }
        }

        timeSelect.replaceChildren(new Option("Select a time", ""))
        timeSelect.disabled = true
        controls.hidden = days.length === 0
        hideForecast()
    }

    document.getElementById("weather-form").addEventListener("submit", async (event) => {
        event.preventDefault()
        try {
            const data = await weatherData()
            displayData(data)
        } catch (error) {
            console.log(error)
            alert(error.message)
        }
    })
})()
