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
    "cloudy-with-sunny-intervals": "cloudy-day.png"
};

async function fetchCitiesFromArray(citiesArray, citiesElement, addDeleteButton, dateToCompare) {
    citiesElement.replaceChildren();

    for (const city of citiesArray) {
        const res = await fetch(`https://api.meteo.lt/v1/places/${city}/forecasts/long-term`, {
            method: "GET"
        });

        const json = await res.json();

        if (json["error"] !== null && json["error"] !== undefined) {
            console.log(json);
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
            timeTempTemp.textContent = `${tempObj["airTemperature"]} ℃`;
            timeTempElement.appendChild(timeTempTemp);

            const timeTempIcon = document.createElement("img");
            timeTempIcon.src = `./images/${weatherConditionImages[tempObj["conditionCode"]]}`;
            timeTempIcon.alt = tempObj["conditionCode"];
            timeTempElement.appendChild(timeTempIcon);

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

const addCityForm = document.getElementById("add-city-form");
addCityForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const inputElement = document.getElementById("add-city-input");

    const savedCities = localStorage.getItem("savedCities");

    if (savedCities === null || savedCities === undefined) {
        localStorage.setItem("savedCities", JSON.stringify([inputElement.value]));
        return;
    }

    const parsedSavedCities = JSON.parse(savedCities);
    parsedSavedCities.push(inputElement.value);
    localStorage.setItem("savedCities", JSON.stringify(parsedSavedCities));

    await fetchCitiesFromArray(parsedSavedCities, document.getElementById("added-cities"), true, new Date());
});

// let currentDate = "today";
// const selectDateElement = document.getElementById("date");
// selectDateElement.addEventListener("click", async () => {
//     if (selectDateElement.value === currentDate) return;

//     // console.log(selectDateElement.value);
//     currentDate = selectDateElement.value;

//     await fetchAllData(currentDate === "today" ? new Date() : addDaysToCurrentDate(1));
// });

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