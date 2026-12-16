# PH Weather Advisory – User Guide

## About the App

PH Weather Advisory is a weather application designed for users in the Philippines. It presents weather information and practical advice to help users understand local conditions and plan their day. The interface supports English and Taglish.

The app has five main navigation sections: **Dashboard, Cities, Planner, Klima, and News**. Use the navigation bar at the bottom of the application to move between them.

## 1. Dashboard

The Dashboard gives an overview of the weather for the current home city.

### What it does

- Displays the home city and province, current weather condition, temperature, and feels-like temperature.
- Shows the day's high and low temperatures, chance of rain, and wind speed.
- Displays a weather advisory banner when an alert is active, with a link to the related PAGASA advisory.
- Provides a **Heat Check** with an estimated heat level: **OK, Mag-ingat, or Delikado**. Users can expand the card to read additional heat advice.
- Provides **Payo for Today**, with practical advice for the current part of the day. Users can expand the card to view the full daily advice.
- Shows a **Commute Rain Check** for the saved Alis (departure) and Uwi (return) times.
- Displays the next 24 hours of weather and a 7-day outlook, including conditions, rain probabilities, and low/high temperatures.

### How to use it

1. Tap **Dashboard** in the bottom navigation.
2. Check the displayed home city and weather summary. To change the home city, use the **Cities** section.
3. Scroll to **Heat Check** and select **Show details** to read the additional heat guidance.
4. Read **Payo for Today**. Select **Full daily advice** to see the other parts of the day's advice.
5. Review the **Commute Rain Check** for your saved departure and return times. Select **Edit** to open the Planner.
6. Scroll to **Next 24 hours** and **7-day outlook** to review upcoming conditions. Select **Show 7 days** to expand the weekly outlook.
7. When an advisory banner appears, read the message and open its PAGASA advisory link for the official notice.

![Dashboard Screenshot](images/dashboard.png)

## 2. Cities

The Cities section lets users search for Philippine cities, towns, and provinces and view their weather summaries.

### What it does

- Provides a search field for a city, town, or province.
- Lets users filter the list by **Top 5**, **Metro Manila**, **Luzon**, **Visayas**, or **Mindanao**.
- Shows a selected location's current weather summary, including temperature, feels-like temperature, high/low temperatures, rain probability, and wind.
- Opens a city forecast view with the next 12 hours and a 7-day outlook.
- Lets users set a selected location as their home city.

### How to use it

1. Tap **Cities** in the bottom navigation.
2. Enter a city, town, or province in the search field, or choose one of the region filters.
3. Browse the matching locations and tap a city to open its forecast details.
4. Review the selected city's weather summary, next 12 hours, and 7-day outlook.
5. Select **Set as home city** to make that location the home city shown on the Dashboard.
6. If your search has no local match, use the map-search option shown by the app.

![Cities Screenshot](images/cities.png)

## 3. Planner

The Planner helps users review rain probabilities around their usual departure and return times during the week.

### What it does

- Displays a seven-day commute planning view.
- Lets users choose which days they usually travel.
- Lets users set Alis (departure) and Uwi (return) times for selected days.
- Provides options to apply the same times to selected days or customize the times for each day.
- Lets users enter an origin and destination for their commute reference.
- Shows rain probabilities for the planned departure and return times.
- Provides filters for the 7-day view, yesterday, today, and upcoming days.

### How to use it

1. Tap **Planner** in the bottom navigation.
2. Select **Fill out Planner form**.
3. Choose the days you usually travel. You can select Monday to Friday, select all days, clear all days, or choose individual days.
4. Set your usual **Departure (Alis)** and **Return (Uwi)** times. These times are applied to the selected days.
5. To use different times on different days, open **Customize per day (Mon–Sun)** and edit each day's times.
6. Enter your departure location and destination. Use **Swap route** to switch them.
7. Save the form and review the rain probabilities beside the Alis and Uwi times on the Planner screen.
8. Change a day's time directly on its Planner card when your schedule changes. Use the **Show** filter to switch between the 7-day, yesterday, today, and upcoming views.

> **Planner note:** The origin and destination fields are for commute reference. The rain probabilities shown in this version are based on the active city's forecast; they are not a route-by-route weather forecast.

![Planner Screenshot](images/planner.png)

## 4. Klima

The Klima section displays environmental and heat-related information for a selected city.

### What it does

- Shows the selected city and province.
- Compares the air temperature with the feels-like temperature and displays the app's estimated heat level.
- Displays **Humidity**, **Wind**, **UV Index**, **Pressure**, **Visibility**, and **Precipitation** information.
- Lets users switch the Klima location by selecting a province and then a city or town.
- Lets users select up to two metric cards to compare their values.

### How to use it

1. Tap **Klima** in the bottom navigation.
2. Review the heat and environmental information for the displayed city.
3. Select **Switch city** to choose a different location.
4. Select a province, then search for or choose a city or town from the list.
5. Tap up to two metric cards to compare their values and read the comparison insight.
6. Use the **OK** control to clear the comparison and return to the default view.

![Klima Screenshot](images/klima.png)

## 5. News

The News section displays weather-related news entries and advisories grouped by category.

### What it does

- Displays each entry's publisher, publication time and date, title, and summary.
- Provides category filters: **All**, **PAGASA Bulletins**, **Typhoon and Rain**, and **Heat and Environment**.
- Opens an in-app article view with the article's publisher, category, title, author (when provided), date, lead, and article text.
- Provides a link to open the article publisher's website.

### How to use it

1. Tap **News** in the bottom navigation.
2. Select **All** or choose a category to filter the entries.
3. Browse the article titles and summaries.
4. Select **Read full report** to open an article inside the app.
5. Read the article and select **Read on [Source]** to visit the publisher's website.

> **News content note:** The News entries in this project version are stored in the local `frontend/src/data/newsData.ts` file. The list does not automatically refresh from the publishers.

![News Screenshot](images/news.png)

## PAGASA Disclaimer

PH Weather Advisory is not an official DOST-PAGASA forecasting or warning service. The app's weather information and heat-level labels are estimates and should not be treated as official warnings. The app's heat level is based on the feels-like temperature; it is not the official PAGASA heat index. For official weather forecasts, tropical cyclone bulletins, Tropical Cyclone Wind Signals (TCWS), rainfall warnings, and other official advisories, visit [DOST-PAGASA](https://www.pagasa.dost.gov.ph/).

## Current Demo Data Note

In the current frontend version, the city weather information is generated from the app's local city data in `frontend/src/data/citiesWeather.ts`, and the News entries are stored in `frontend/src/data/newsData.ts`. Do not assume that the displayed weather or news automatically updates from live sources. Check DOST-PAGASA and the original news publishers for current official information.

---

For installation, setup, and instructions on running and testing the application, see the [project README](../README.md).
