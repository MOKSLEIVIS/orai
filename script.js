const mainCities = ["vilnius", "kaunas", "klaipeda", "siauliai", "panevezys", "alytus"];

function addDaysToCurrentDate(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return new Date(date);
}

const weekDays = {
    0: "Sekmadienis",
    1: "Pirmadienis",
    2: "Antradienis",
    3: "Treciadienis",
    4: "Ketvirtadienis",
    5: "Penktadienis",
    6: "Sestadienis"
};

const weatherConditionImages = {
    "clear": "sun.png",
    "fog": "cloudy.png",
    "cloudy": "cloudy.png",
    "partly-cloudy": "cloudy-day.png",
    "light-rain": "rainy-day.png",
    "rain": "rainy-day.png",
    "cloudy-with-sunny-intervals": "cloudy-day.png",
    "heavy-snow": "snow.png",
    "snowy": "snow.png"
};

const weatherConditionText = {
    "cloudy": "debesuota",
    "light-rain": "lengvas lietus",
    "rain": "lietus",
    "fog": "rukas",
    "partly-cloudy": "debesuota su pragiedruliais",
    "clear": "giedra",
    "sleet": "šlapdriba",
    "heavy-snow": "smarkus sniegas",
    "snowy": "snieguota",
    "light-rain": "lengvas lietus"
};

async function fetchCitiesFromArray(citiesArray, citiesElement, addDeleteButton, dateToCompare) {
    citiesElement.replaceChildren();

    for (const city of citiesArray) {
        const res = await fetch(`https://api.meteo.lt/v1/places/${city}/forecasts/long-term`, {
            method: "GET"
        });

        const json = await res.json();

        if (json["error"] !== null && json["error"] !== undefined) {
            // console.log(json);
            return;
        }

        const cityContainer = document.createElement("div");
        cityContainer.classList.add("city");

        const cityNameElement = document.createElement("h4");
        cityNameElement.textContent = json["place"]["name"];
        cityContainer.appendChild(cityNameElement);

        const tempsContainerElement = document.createElement("div");
        tempsContainerElement.classList.add("city-temps");
        cityContainer.appendChild(tempsContainerElement);
        tempsContainerElement.classList.add("temps-container");

        // console.log(dateToCompare);
        const dayTemps = json["forecastTimestamps"].filter((i) => new Date(i["forecastTimeUtc"]).getDate() === dateToCompare.getDate());
        for (const tempObj of dayTemps) {
            const timeTempElement = document.createElement("div");
            timeTempElement.classList.add("temps-child");

            const timeTempTime = document.createElement("p");
            timeTempTime.textContent = `${new Date(tempObj["forecastTimeUtc"]).getHours()}:00`;
            timeTempElement.appendChild(timeTempTime);

            const timeTempTemp = document.createElement("p");
            timeTempTemp.textContent = `Temperatūra: ${tempObj["airTemperature"]} ℃`;
            timeTempElement.appendChild(timeTempTemp);

            const timeTempFeelTemp = document.createElement("p");
            timeTempFeelTemp.textContent = `Jutiminė temperatūra: ${tempObj["feelsLikeTemperature"]} ℃`;
            timeTempElement.appendChild(timeTempFeelTemp);

            const timeTempIcon = document.createElement("img");
            timeTempIcon.src = `./images/${weatherConditionImages[tempObj["conditionCode"]]}`;
            timeTempIcon.alt = tempObj["conditionCode"];
            timeTempElement.appendChild(timeTempIcon);

            const timeTempIText = document.createElement("p");
            timeTempIText.textContent = `${weatherConditionText[tempObj["conditionCode"]] !== undefined ? weatherConditionText[tempObj["conditionCode"]] : tempObj["conditionCode"]}`;
            timeTempElement.appendChild(timeTempIText);

            tempsContainerElement.appendChild(timeTempElement);
        }

        if (addDeleteButton) {
            const deleteButtonElement = document.createElement("button");
            deleteButtonElement.classList.add("delete-added-city-button");
            deleteButtonElement.textContent = "Pasalinti";

            deleteButtonElement.addEventListener("click", async () => {
                const savedCities = localStorage.getItem("savedCities");
                if (savedCities === null || savedCities === undefined) return;
                let parsedSavedCities = JSON.parse(savedCities);
                parsedSavedCities = parsedSavedCities.filter((i) => i !== city);
                localStorage.setItem("savedCities", JSON.stringify(parsedSavedCities));
                await fetchCitiesFromArray(parsedSavedCities, document.getElementById("added-cities"), true);
            });

            cityContainer.appendChild(deleteButtonElement);
        }

        citiesElement.appendChild(cityContainer);
    }
}

async function cityExists(city) {
    const res = await fetch(`https://api.meteo.lt/v1/places/${city}`, {
        method: "GET"
    });

    const json = await res.json();

    return json["error"] !== null && json["error"] !== undefined ? false : true;
}

const addCityErrorP = document.getElementById("city-error-p");

const addCityForm = document.getElementById("add-city-form");
addCityForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const inputElement = document.getElementById("add-city-input");

    if (inputElement.value.length === 0) {
        addCityErrorP.textContent = "Miesto pavadinimas negali buti tuscias!";
        return;
    }

    const savedCities = localStorage.getItem("savedCities");

    if (savedCities === null || savedCities === undefined) {
        localStorage.setItem("savedCities", JSON.stringify([inputElement.value]));
        return;
    }

    const parsedSavedCities = JSON.parse(savedCities);

    if (parsedSavedCities.includes(inputElement.value)) {
        addCityErrorP.textContent = "Negalima prideti to pacio miesto 2 kartus!";
        return;
    }

    if (!cityExists(inputElement.value)) {
        addCityErrorP.textContent = "Tokio miesto nera!";
        return;
    }

    parsedSavedCities.push(inputElement.value);
    localStorage.setItem("savedCities", JSON.stringify(parsedSavedCities));

    addCityErrorP.textContent = "";

    await fetchCitiesFromArray(parsedSavedCities, document.getElementById("added-cities"), true, new Date());
});

async function fetchAllData(dateToCompare) {
    await fetchCitiesFromArray(mainCities, document.getElementById("main-cities"), false, dateToCompare);

    const savedCities = localStorage.getItem("savedCities");
    if (savedCities === null || savedCities === undefined) return;
    const parsedSavedCities = JSON.parse(savedCities);
    await fetchCitiesFromArray(parsedSavedCities, document.getElementById("added-cities"), true, dateToCompare);
}

let dateNumberSelected = 0;
const dateSelectionElement = document.getElementById("date-selection");
for (let i = 0; i <= 6; i++) {
    const buttonElement = document.createElement("button");
    if (i === 0) {
        buttonElement.textContent = "Siandien";
        buttonElement.addEventListener("click", async () => {
            if (dateNumberSelected === i) return;

            await fetchAllData(new Date());
            dateNumberSelected = i;
        });
    } else if (i === 1) {
        buttonElement.textContent = "Rytoj";
        buttonElement.addEventListener("click", async () => {
            if (dateNumberSelected === i) return;

            await fetchAllData(addDaysToCurrentDate(1));
            dateNumberSelected = i;
        });
    } else {
        const date = addDaysToCurrentDate(i);
        buttonElement.textContent = weekDays[date.getDay()];
        buttonElement.addEventListener("click", async () => {
            if (dateNumberSelected === i) return;

            await fetchAllData(date);
            dateNumberSelected = i;
        });
    }
    dateSelectionElement.appendChild(buttonElement);
}

(async () => {
    await fetchAllData(new Date());
})();
