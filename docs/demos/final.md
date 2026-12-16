# PH Weather Advisory – Final Demo Script and Notes

---

## 1. Demo Objective

The purpose of this demonstration is to present the PH Weather Advisory application, explain its main features, show what the team built during the three-week project, and share the QA testing results and known issues.

The application has five main navigation sections:

1. Dashboard
2. Cities
3. Planner
4. Klima
5. News

## 2. Demo Schedule and Presenter Assignments

The following assignments are proposed and should be confirmed with the team during the dry run.

| Time | Presenter | Section | Demonstration |
|---|---|---|---|
| 0:00–0:45 | Joan | Introduction | Introduce the application and its purpose. |
| 0:45–2:00 | Miguel | Dashboard | Show the 7-Day Outlook, Payo for Today, and Heat Check. |
| 2:00–2:35 | Miguel | Cities | Show the supported cities and city weather information. |
| 2:35–3:20 | Miguel | Planner | Demonstrate the Alis-Uwi Rain Planner. |
| 3:20–3:55 | Miguel | Klima | Show the Klima section. |
| 3:55–4:30 | Miguel | News | Show the News section. |
| 4:30–5:15 | MJ | Weather Data | Explain the weather and city data used by the application. |
| 5:15–6:00 | Fredelina | Backend | Explain the weather API and backend services. |
| 6:00–6:45 | JC | AI Integration | Explain the AI integration and Payo for Today. |
| 6:45–9:30 | Angela | QA | Present testing results, documentation, and known issues. |
| 9:30–10:00 | Joan | Closing | Summarize the project and close the demo. |

**Total estimated presentation time: 10 minutes.**

## 3. Opening Script

**Presenter: Joan**

"Good day, everyone. Today, we will present the PH Weather Advisory application.

Our application helps users understand local weather conditions and plan their daily activities through weather forecasts and practical advice.

We will demonstrate the five main sections, explain the features developed during the project, and share the testing results and known issues."

## 4. Application Demonstration

### 4.1 Dashboard

**Presenter:** Miguel  
**Time:** 1 minute and 15 seconds

Demonstrate:

- 7-Day Outlook – Show the upcoming weather forecast.
- Payo for Today – Show the daily weather advice.
- Heat Check – Show the available heat-related information.

**Talking Point:**

"The Dashboard gives users an overview of the weather and practical advice to help them prepare for their daily activities."

**Backup:** Use the Dashboard screenshot saved in `docs/images/`. Confirm the exact filename before the demo.

### 4.2 Cities

**Presenter:** Miguel  
**Time:** 35 seconds

Demonstrate:

- Open the Cities section.
- Show the supported Philippine cities.
- Select a city and display its available weather information.

**Talking Point:**

"The Cities section allows users to access weather information for supported locations."

**Backup:** Use the Cities screenshot in `docs/images/`.

### 4.3 Planner

**Presenter:** Miguel  
**Time:** 45 seconds

Demonstrate:

- Open the Planner section.
- Show the Alis-Uwi Rain Planner.
- Show the departure and return time inputs.
- Explain how weather information helps users plan their trips.

**Talking Point:**

"The Planner helps users check weather conditions around their travel times so they can make better decisions before leaving and returning home."

**Backup:** Use the Planner screenshot in `docs/images/`.

### 4.4 Klima

**Presenter:** Miguel  
**Time:** 35 seconds

Demonstrate:

- Open the Klima section.
- Show the available information.
- Explain its role in the application.

**Backup:** Use the Klima screenshot in `docs/images/`.

### 4.5 News

**Presenter:** Miguel  
**Time:** 35 seconds

Demonstrate:

- Open the News section.
- Show the available news content.
- Explain how it complements the weather information.

**Backup:** Use the News screenshot in `docs/images/`.

## 5. Weather Data, Backend, and AI Integration

### 5.1 Weather Data Overview

**Presenter:** MJ  
**Time:** 45 seconds

Explain:

- How weather and city data support the application.
- How the application uses weather information for its features.
- How the data helps users understand local weather conditions.

**Talking Point:**

"Weather and city data are important parts of the application. They provide the information needed by the different weather features."

### 5.2 Backend and API Overview

**Presenter:** Fredelina  
**Time:** 45 seconds

The application uses a FastAPI backend to provide weather information and supporting data to the frontend.

| Endpoint | Purpose |
|---|---|
| `GET /health` | Checks backend service health. |
| `GET /cities` | Retrieves supported cities. |
| `GET /cities/{id}` | Retrieves information for a specific city. |
| `GET /forecast` | Retrieves summarized weather forecast data. |
| `GET /payo` | Retrieves weather advice and supporting facts. |

**Talking Point:**

"The backend provides the information used by the application's weather features. These API endpoints were tested using the updated Postman collection and Newman."

### 5.3 AI Integration

**Presenter:** JC  
**Time:** 45 seconds

Explain:

- How AI integration supports Payo for Today.
- How weather information is used to provide practical advice.
- What happens when live AI responses are unavailable.

**Talking Point:**

"The AI integration helps turn weather information into practical advice that users can understand and use in their daily activities."

## 6. What We Built During the Three-Week Project

### Application Features

- **Dashboard:** Provides an overview through the 7-Day Outlook, Payo for Today, and Heat Check.
- **Cities:** Allows users to view weather information for supported Philippine cities.
- **Planner:** Provides the Alis-Uwi Rain Planner to help users consider weather conditions during their trips.
- **Klima:** Provides the application's climate and weather-related information.
- **News:** Displays the news content available in the application.

### Backend and Supporting Features

- FastAPI backend for weather-related requests.
- City information endpoints.
- Weather forecast endpoint.
- Payo advice endpoint and supporting facts.
- Weather data from the configured provider.
- English and Taglish language support for weather advice.
- AI integration for weather-related advice.

### QA and Documentation

- Application test plan.
- Postman API test collection.
- Newman automated API test results.
- Bug bash findings and classifications.
- User guide and testing documentation.
- Final demo notes and known issue documentation.

## 7. QA Testing Results

**Presenter:** Angela  
**Time:** 2 minutes and 45 seconds

### 7.1 Postman / Newman Results

The updated Postman collection was executed on December 16, 2026.

| Test Result | Count |
|---|---:|
| API requests passed | 6/6 |
| Assertions passed | 16/16 |
| Failed requests | 0 |
| Failed assertions | 0 |
| Execution time | 3.8 seconds |

**Result: PASS**

### 7.2 Application Test Plan Results

The initial test plan recorded:

| Result | Count |
|---|---:|
| Passed | 15 |
| Failed | 10 |
| Total checks | 25 |

During a later manual frontend retest, the following feature sections were reported as passing:

| Feature | Result |
|---|---|
| Dashboard / 7-Day Forecast | PASS |
| Payo for Today | PASS |
| Alis-Uwi Planner | PASS |
| Heat Check | PASS |

These manual retest results are separate from the initial test plan results. They do not represent a complete fresh rerun of all 25 checks.

### 7.3 Backend Pytest Results

The backend test collection encountered five errors related to Python syntax compatibility.

After excluding the affected files:

- 218 tests passed.
- 1 test failed.

The remaining failure and collection errors were documented for backend follow-up.

## 8. Known Issues and Limitations

### Must-Fix Findings

| Bug | Description | Owner | Status |
|---|---|---|---|
| BUG-1 | Alis-Uwi uses incorrect API response fields and mock data | Miguel | Feature retest reported PASS; issue closure needs confirmation. |
| BUG-2 | 7-Day Forecast rain percentage issue | Miguel | Feature retest reported PASS; issue closure needs confirmation. |
| BUG-3 | Heat Check threshold and static data issue | Miguel | Feature retest reported PASS; issue closure needs confirmation. |
| BUG-4 | Outdated Postman API assertions | Angela | Updated in QA branch; pending PR review. |
| BUG-5 | Backend pytest Python syntax compatibility errors | JC / Fredelina | Requires follow-up. |
| BUG-6 | Outdated test plan fields and duplicate checklist content | Angela | Updated in QA branch; pending PR review. |

### After-v1 Findings

| Bug | Description | Owner | Status |
|---|---|---|---|
| BUG-7 | `AlisUwi.jsx` and `HeatCard.jsx` components are not integrated | Miguel | Open |
| BUG-8 | Frontend default city IDs do not match backend IDs | Miguel | Open |
| BUG-9 | Payo heat calculation uses incorrect time and missing-data rules | Fredelina | Open |

### Environment Limitations

- Docker Desktop was unavailable, so live PostgreSQL persistence and caching were not verified.
- The local OpenRouter API key was blank, so live AI-generated Payo responses were not fully tested.
- Backend pytest encountered Python syntax compatibility errors.

These issues and limitations should be explained honestly during the demo. Manual frontend retest results do not automatically mean the corresponding GitHub issues have been closed.

## 9. Backup Plan if Something Fails

Prepare screenshots of all five main sections and save them in `docs/images/`.

| Feature | Backup |
|---|---|
| Dashboard | Dashboard screenshot |
| Cities | Cities screenshot |
| Planner | Planner screenshot |
| Klima | Klima screenshot |
| News | News screenshot |
| Backend/API | Successful Newman test results |

Confirm the actual screenshot filenames before the dry run.

### If the Live Application Does Not Load

1. Refresh the application once.
2. If it still does not load, use the prepared screenshot.
3. Briefly explain that the live application is unavailable in the demo environment.
4. Continue to the next section.

### If the Backend API Fails

1. Avoid spending demo time debugging the backend.
2. Show the previously recorded Newman results.
3. Explain that the December 16 API test run passed.
4. Continue with the remaining presentation.

### If the Internet Connection Fails

Use the locally saved screenshots in `docs/images/` and continue with the prepared explanation.

## 10. Dry Run Checklist

- [ ] Confirm all six presenter assignments.
- [ ] Make sure each presenter knows their section.
- [ ] Start the frontend and backend successfully.
- [ ] Check that all five navigation sections are accessible.
- [ ] Prepare the Dashboard feature demonstration.
- [ ] Prepare the weather data and backend explanations.
- [ ] Prepare the AI integration explanation.
- [ ] Prepare the API testing results.
- [ ] Prepare the QA results and known issues.
- [ ] Verify all backup screenshots.
- [ ] Confirm screenshot filenames and paths.
- [ ] Complete one full practice presentation.
- [ ] Keep the presentation within 10 minutes.

## 11. Closing Script

**Presenter: Joan**

"That concludes our demonstration of the PH Weather Advisory application.

During the three-week project, the team developed the main application sections, connected weather-related backend services, and completed testing and documentation activities.

Our QA results, known issues, and remaining improvements have been recorded for review.

Thank you for listening to our presentation."

## 12. Final Notes

The demo should focus on showing the actual application, explaining how its features help users, and presenting the testing results and known issues honestly.

The December 16 Newman run passed all six API requests and 16 assertions. The four main application feature sections also passed during the subsequent manual frontend retest.

The backend pytest issues, environment limitations, and unresolved bug confirmations must remain visible until they are resolved or formally accepted.

**Document Status:** Prepared for the Thursday dry run. Presenter assignments, screenshot paths, final retest results, and team approval must be confirmed before the final notes are merged.