# PH Weather Advisory - Backend API

FastAPI backend service for the Philippine Weather Advisory App. Provides endpoints for system health, city catalog data, and future weather forecast and AI advice services.

---

## Prerequisites

- **Python**: Version 3.10, 3.11, or 3.12+ (Python 3.12 recommended)
- **Git**

---

## Quick Start Guide

Follow these steps to run the backend locally on your laptop:

### 1. Open a terminal and navigate to `backend/`

```bash
cd backend
```

---

### 2. Create a virtual environment

Create an isolated Python virtual environment named `.venv`:

- **Windows (Command Prompt / PowerShell):**
  ```powershell
  python -m venv .venv
  ```
  *(If `python` is not recognized, use `py -m venv .venv`)*

- **macOS / Linux:**
  ```bash
  python3 -m venv .venv
  ```

---

### 3. Activate the virtual environment

- **Windows PowerShell:**
  ```powershell
  .venv\Scripts\Activate.ps1
  ```
  *(If execution policies block scripts, run: `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`)*

- **Windows Command Prompt (cmd.exe):**
  ```cmd
  .venv\Scripts\activate.bat
  ```

- **macOS / Linux:**
  ```bash
  source .venv/bin/activate
  ```

When activated, you will see `(.venv)` in your terminal prompt.

---

### 4. Install dependencies

Upgrade `pip` and install all required packages:

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

---

### 5. Configure environment variables

Copy `.env.example` to create your local `.env` file:

- **Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env
  ```

- **Windows (Command Prompt):**
  ```cmd
  copy .env.example .env
  ```

- **macOS / Linux:**
  ```bash
  cp .env.example .env
  ```

*Note:* `.env.example` lists `OPENROUTER_API_KEY` with no value by default. You can leave it empty for Day 3/4 testing or supply an OpenRouter API key when testing AI advice generation later.

---

### 6. Start the development server

Start the FastAPI backend with hot-reload enabled:

```bash
uvicorn app.main:app --reload
```

The server will start at:
- **Base URL:** [http://127.0.0.1:8000](http://127.0.0.1:8000)
- **Interactive Swagger Docs:** [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **ReDoc Documentation:** [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)

---

## Available API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Root greeting and endpoint index |
| `GET` | `/health` | Service health status, UTC timestamp, and uptime |
| `GET` | `/cities` | List of Philippine cities loaded from `backend/data/cities.json` |
| `GET` | `/cities/{city_id}` | Details for a specific city by ID (e.g. `manila`, `cebu-city`, `davao-city`) |
| `GET` | `/docs` | Interactive OpenAPI Swagger UI |

### Sample Responses

#### `GET /health`

```json
{
  "status": "healthy",
  "timestamp": "2026-11-14T00:30:00Z",
  "uptime": 120
}
```

#### `GET /cities`

```json
{
  "cities": [
    {
      "id": "manila",
      "name": "Manila",
      "province": "NCR",
      "region": "National Capital Region",
      "postal_code": "1000",
      "latitude": 14.5995,
      "longitude": 120.9842,
      "timezone": "Asia/Manila"
    },
    {
      "id": "cebu-city",
      "name": "Cebu City",
      "province": "Cebu",
      "region": "Central Visayas",
      "postal_code": "6000",
      "latitude": 10.3157,
      "longitude": 123.8854,
      "timezone": "Asia/Manila"
    },
    {
      "id": "davao-city",
      "name": "Davao City",
      "province": "Davao del Sur",
      "region": "Davao Region",
      "postal_code": "8000",
      "latitude": 7.1907,
      "longitude": 125.4553,
      "timezone": "Asia/Manila"
    }
  ]
}
```

---

## Running Automated Tests

Run the test suite using `pytest`:

```bash
pytest -v
```

| Test file | What it checks |
|---|---|
| `tests/test_main.py` | `/`, `/health`, `/cities` and `/cities/{city_id}` (including the 404 case) |
| `tests/test_rules.py` | The rain rule in `app/rules.py` (rainy hour at 60% or more) |
| `tests/test_fetch_forecast.py` | Forecast validation in `scripts/fetch_forecast.py` |
| `tests/test_try_models.py` | Prompt and sample parsing in `ai/try_models.py` |

---

## Scripts

Run these from `backend/` with the virtual environment active.

| Command | What it does |
|---|---|
| `python scripts/fetch_forecast.py manila` | Gets the 7-day hourly forecast for one city from Open-Meteo and checks it |
| `node scripts/check-city-forecasts.cjs` | Checks that every city in `data/cities.json` returns a forecast |
| `python ai/try_models.py --dry-run` | Checks the AI model comparison setup without calling OpenRouter |
| `python ai/try_models.py` | Compares OpenRouter models and writes `docs/model-comparison.md` (needs `OPENROUTER_API_KEY` in `.env`) |

### Demo Reset (Ticket #81)

The Demo Reset script automates the initial database setup and forecast initialization for the Payong Adlaw Weather App.

It prepares the PostgreSQL database, loads the Philippine cities, and retrieves weather forecasts for all registered cities.

#### Prerequisites

- Docker Desktop installed and running.
- Python installed.
- Required Python dependencies installed.
- Project `.env` file configured.
- PostgreSQL credentials configured.

#### Run the Demo Reset Script

From the project root directory, execute:

```powershell
python backend/scripts/demo_reset.py
```

#### Automated Operations

The script performs the following operations:

1. Starts the PostgreSQL Docker service.
2. Waits until the database is ready.
3. Creates the required database tables using `backend/db/schema.sql`.
4. Loads Philippine cities using `backend/scripts/seed_cities.py`.
5. Refreshes forecasts for all registered cities using `backend/app/data/refresh_all.py`.
6. Verifies the city and forecast records.
7. Displays the final execution status and total execution time.

#### Expected Result

After successful execution:

- All configured Philippine cities are registered in the database.
- Forecast records are available for all registered cities.
- Database initialization completes without errors.
- Total execution time is under five minutes.

**Note:** The script does not delete existing database records or Docker volumes.

---

## Directory Structure

```text
backend/
├── README.md               # Setup and execution guide (this file)
├── requirements.txt        # Python package dependencies
├── .env.example            # Template environment variables
├── .env                    # Local environment variables (ignored by git)
├── app/
│   ├── __init__.py
│   ├── main.py             # FastAPI entrypoint and routes
│   └── rules.py            # Rain rule: which hours count as rainy
├── ai/
│   ├── taglish-phrases.md  # Taglish phrase bank and tone guide
│   ├── prompts.md          # System prompt and few-shot examples for the payo
│   ├── samples.md          # 10 sample forecasts with the expected payo
│   └── try_models.py       # Compares OpenRouter models on the samples
├── data/
│   ├── cities.json         # MJ's curated list of Philippine cities
│   └── samples/            # Open-Meteo 7-day weather samples (Asia/Manila time)
│       ├── cebu.json
│       ├── davao.json
│       └── manila.json
├── scripts/
│   ├── fetch_forecast.py        # Fetch and validate one city's forecast
│   └── check-city-forecasts.cjs # Check that every city returns a forecast
├── src/services/open-meteo/     # TypeScript scripts that request the samples
└── tests/
    ├── __init__.py
    ├── test_main.py             # API endpoints
    ├── test_rules.py            # Rain rule
    ├── test_fetch_forecast.py   # Forecast validation
    └── test_try_models.py       # AI prompt and sample parsing
```

