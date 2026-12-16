
# PH Weather Advisory

A weather application for the Philippines that turns weather forecasts into practical advice for your day. It helps users understand local weather conditions and plan their daily activities through English and Taglish.

> **Disclaimer:** PH Weather Advisory is not an official DOST-PAGASA forecasting or warning service. For official weather forecasts and advisories, visit [DOST-PAGASA](https://www.pagasa.dost.gov.ph/).

## About the Project

PH Weather Advisory is designed to make weather information easier to understand and more useful for everyday decisions. It provides weather summaries, environmental information, commute rain checks, and weather-related news.

The application has five main navigation sections:

1. **Dashboard** – Displays the current home city's weather, Heat Check, Payo for Today, Commute Rain Check, and 7-day forecast.
2. **Cities** – Allows users to search for Philippine cities, towns, and provinces and view their weather forecasts.
3. **Planner** – Helps users plan their departure and return times using rain probabilities.
4. **Klima** – Displays environmental information such as humidity, wind, UV index, pressure, visibility, and precipitation.
5. **News** – Displays weather-related news entries and advisories organized by category.

## Team Members

| Name | Role | Responsibilities |
|---|---|---|
| Khair | Project Manager and Tech Lead | Project coordination, technical direction, and PR reviews |
| Joan | UI/UX Designer | User interface and design |
| Miguel | Frontend Developer | Frontend development |
| MJ | Data Engineer | Weather data and database-related tasks |
| Fredelina | Backend Developer | Backend development and API |
| JC | AI Integrator | AI integration and weather advice |
| Angela | QA and Documentation | Testing, documentation, and README updates |

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| Backend | Python, FastAPI |
| Database | PostgreSQL 16 |
| Database Management | Docker Compose |
| Weather Data | Open-Meteo |
| AI Integration | OpenRouter, LangChain |
| Testing | pytest, Postman |
| API Documentation | Swagger UI |
| Version Control | Git and GitHub |

## Project Structure

```text
ph-advisory-weather-app/
├── backend/
│   ├── app/
│   ├── data/
│   ├── db/
│   ├── scripts/
│   ├── tests/
│   ├── requirements.txt
│   └── README.md
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── README.md
├── docs/
│   ├── demos/
│   ├── images/
│   ├── user-guide.md
│   ├── project-structure.md
│   └── ...
├── docker-compose.yml
├── .env.example
├── README.md
└── CONTRIBUTING.md
```

## Prerequisites

Install the following tools before running the application:

- [Git](https://git-scm.com/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Python](https://www.python.org/downloads/) 3.10 or higher (Python 3.12 recommended)
- [Node.js](https://nodejs.org/) LTS version
- npm (included with Node.js)

## Getting Started

### 1. Clone the Repository

Open a terminal and run:

```bash
git clone https://github.com/hizWindy/ph-advisory-weather-app.git
cd ph-advisory-weather-app
```

### 2. Configure Environment Variables

Create the required environment files using the provided examples.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

**macOS / Linux:**

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Configure the root `.env` file with your local database settings:

```env
POSTGRES_DB=ph_advisory_weather
POSTGRES_USER=ph_weather_user
POSTGRES_PASSWORD=your_local_password
POSTGRES_PORT=5433
DB_HOST=localhost
```

Replace the example password with your own local password.

For AI-powered weather advice, add your OpenRouter API key to `backend/.env`:

```env
OPENROUTER_API_KEY=your_openrouter_api_key
```

The frontend environment file uses:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Never commit actual `.env` files, passwords, or API keys to GitHub.

## How to Run the Application

Start the application services in this order:

1. Database
2. Backend
3. Frontend

### Step 1. Start the Database

Make sure Docker Desktop is running.

From the project root, execute:

```bash
docker compose up -d db
```

Check the database status:

```bash
docker compose ps
```

Wait until the PostgreSQL container shows a healthy status.

The database runs on:

```text
localhost:5433
```

Initialize the database tables.

**Windows PowerShell:**

```powershell
Get-Content -Raw backend/db/schema.sql | docker compose exec -T db psql -U ph_weather_user -d ph_advisory_weather
```

**macOS / Linux:**

```bash
docker compose exec -T db psql -U ph_weather_user -d ph_advisory_weather < backend/db/schema.sql
```

### Step 2. Start the Backend

Open a new terminal and navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv .venv
```

Activate the virtual environment.

**Windows PowerShell:**

```powershell
.venv\Scripts\Activate.ps1
```

**Windows Command Prompt:**

```cmd
.venv\Scripts\activate.bat
```

**macOS / Linux:**

```bash
source .venv/bin/activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Load the Philippine city records into the database:

```bash
python scripts/seed_cities.py
```

Start the FastAPI development server:

```bash
uvicorn app.main:app --reload
```

The backend will be available at:

- Backend: http://127.0.0.1:8000
- Health Check: http://127.0.0.1:8000/health
- City Catalog: http://127.0.0.1:8000/cities
- API Documentation: http://127.0.0.1:8000/docs

Keep the backend terminal running.

### Step 3. Start the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

Open your browser and visit:

[http://localhost:5173/](http://localhost:5173/)

Keep the frontend terminal running.

### Application Services

| Service | Technology | Local Address |
|---|---|---|
| Database | PostgreSQL + Docker | localhost:5433 |
| Backend | FastAPI + Uvicorn | http://127.0.0.1:8000 |
| Frontend | React + Vite | http://localhost:5173 |
| API Documentation | Swagger UI | http://127.0.0.1:8000/docs |

## How to Test the Application

### Backend Tests

Open a terminal and navigate to the backend directory:

```bash
cd backend
```

Run the automated tests:

```bash
pytest -v
```

This runs the backend test suite, including API endpoint tests, weather rules, forecast validation, and AI-related tests.

### Frontend Build Check

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Run the production build:

```bash
npm run build
```

This checks TypeScript and builds the frontend application.

### Manual Application Testing

After starting the application, verify the following:

1. **Dashboard** – Check the current weather, Heat Check, Payo for Today, and 7-day outlook.
2. **Cities** – Search for a city and review its weather information.
3. **Planner** – Select travel days and configure departure and return times.
4. **Klima** – Review environmental metrics and test city switching and metric comparisons.
5. **News** – Browse news categories and open an article.
6. **Navigation** – Make sure all five sections can be accessed using the bottom navigation.
7. **API** – Check the backend health endpoint and Swagger documentation.

## Troubleshooting

- Make sure Docker Desktop is running before starting PostgreSQL.
- Check that the required `.env` files have been created.
- Make sure the database container is healthy before initializing the tables.
- Initialize the database schema before running the city seeding script.
- Make sure the backend is running before opening the frontend.
- Check whether ports `5433`, `8000`, and `5173` are available.
- Verify that the OpenRouter API key is configured when using AI-powered weather advice.
- Refer to the [Backend Guide](backend/README.md) and [Frontend Guide](frontend/README.md) for additional setup information.

## Important Notes and Limitations

- Weather advice is generated using available forecast data and should not be treated as an official forecast.
- The app's heat level is an estimate based on feels-like temperature, not the official PAGASA heat index.
- The app does not predict class or work suspensions. Check official announcements.
- City weather information in the current frontend demo uses local data from `frontend/src/data/citiesWeather.ts`.
- News entries are stored in `frontend/src/data/newsData.ts` and do not automatically refresh from publishers.
- Always verify important weather information through official sources such as DOST-PAGASA.

## Documentation

Additional project documentation is available in the `docs/` directory.

| Document | Description |
|---|---|
| [User Guide](docs/user-guide.md) | Instructions for using all five main application sections |
| [Project Structure](docs/project-structure.md) | Project folders, file locations, and ownership |
| [GitHub Projects Kanban](docs/github-projects-kanban.md) | Team task board instructions |
| [Week 1 Demo Notes](docs/demos/week-1.md) | Week 1 project progress and demo notes |
| [Week 2 Demo Notes](docs/demos/week-2.md) | Week 2 project progress and demo notes |
| [Contributing Guide](CONTRIBUTING.md) | Git workflow, pull requests, and team guidelines |
| [Backend Guide](backend/README.md) | Backend setup and API instructions |
| [Frontend Guide](frontend/README.md) | Frontend setup and development instructions |

For detailed instructions on using the application's five main features, see the [PH Weather Advisory User Guide](docs/user-guide.md).

## Team Workflow

- Create a separate branch for each assigned task.
- Do not push directly to the `main` branch.
- Submit changes through Pull Requests.
- Request reviews from assigned teammates.
- Never commit API keys, passwords, or other sensitive configuration.
- Keep documentation updated when application features or setup instructions change.

For complete contribution guidelines, see [CONTRIBUTING.md](CONTRIBUTING.md).
