# PH Weather Advisory

A weather app for the Philippines that turns the forecast into simple advice for your day, in Taglish or English.

> Not an official forecast. For storm warnings and alerts, check [PAGASA](https://www.pagasa.dost.gov.ph/).

## What it does

Version 1 has four features:

| Feature | What you get |
|---|---|
| 7-day forecast | Pick a city and see the week ahead |
| Payo for today | 2 to 3 sentences of advice for the day |
| Alis-Uwi | Set the time you leave and the time you go home, and see if it will rain then |
| Heat check | How hot it will really feel: OK, Mag-ingat or Delikado |

Example payo:

> Mainit sa umaga, pero uulan after 3pm. Magdala ka ng payong at umalis ka na before 4:30.

## How it works

1. **Get the weather.** The backend gets the hourly forecast from [Open-Meteo](https://open-meteo.com/) and saves it.
2. **Work out the facts.** Plain code checks the rain for each hour and the heat level.
3. **Explain it.** An AI model, through OpenRouter, turns those facts into short advice.

The numbers always come from code. The AI only puts them into words, so it can't make up a rain chance or a temperature.

## Tools we use

| Part | Tools |
|---|---|
| Frontend (what people see) | React with Vite |
| Backend (the server) | Python with FastAPI |
| Database | PostgreSQL |
| Weather data | Open-Meteo |
| AI | OpenRouter, LangChain |
| Design | Figma, Google Stitch |
| Testing | pytest, Postman, Swagger |
| Task board | GitHub Projects |

## Status

Week 1 setup is complete. The team is currently working on Week 2, which focuses on connecting the database, backend, and frontend and integrating real weather data into the application.

We are building the project in 3 weeks:

| Week | Goal |
|---|---|
| Week 1: Set up | Everyone makes a first pull request. Both apps start. We agree how the parts talk to each other. First sketches. |
| Week 2: Connect | Real weather saved in the database. Rain check, heat level and advice work. The screens use real data. |
| Week 3: Finish | Alis-Uwi and the heat card are done. Everything is tested. Final demo. |

## Project structure

```
frontend/   The app people see and tap (React)
backend/    The server, the weather data and the AI (FastAPI)
design/     Sketches and screens
docs/       Guides, plans and notes
```

These folders get added as we build. [docs/project-structure.md](docs/project-structure.md) shows every folder, who owns it, and sample files.

## Team

| Name | Role | Works in |
|---|---|---|
| Khair | Project Manager and Tech Lead | Reviews and merges every pull request |
| Joan | UI/UX Designer | `design/`, `DESIGN.md` |
| Miguel | Frontend Developer | `frontend/` |
| MJ | Data Engineer | `backend/data/`, `backend/scripts/` |
| Fredelina | Backend Developer | `backend/app/` |
| JC | AI Integrator | `backend/ai/` |
| Angela | QA and Docs | `README.md`, testing, `docs/` |

## Getting started

1. **Accept the GitHub invite.** Check your email or [github.com/notifications](https://github.com/notifications).
2. **Read [CONTRIBUTING.md](CONTRIBUTING.md).** Our rules, and how to make a pull request.
3. **Read [docs/github-projects-kanban.md](docs/github-projects-kanban.md).** How our task board works.
4. **Read [docs/project-structure.md](docs/project-structure.md).** Where your files go.
5. **Find your cards.** Open the **Projects** tab, open our board, and type `assignee:@me` in the filter.
6. **Writing code?** Install what your role needs, then clone the repo:

   | Role | Install |
   |---|---|
   | Everyone | [VS Code](https://code.visualstudio.com/), [Git](https://git-scm.com/) |
   | Miguel (frontend) | [Node.js](https://nodejs.org/), the LTS version |
   | MJ, Fredelina, JC (backend, data, AI) | [Python](https://www.python.org/downloads/) 3.12 |
   | Joan (design) | A [Figma](https://www.figma.com/) account |
   | Angela (QA) | [Postman](https://www.postman.com/downloads/) |

   ```bash
   git clone https://github.com/hizWindy/ph-advisory-weather-app.git
   cd ph-advisory-weather-app
   ```

## Run it on your laptop

Follow these instructions to run the PH Weather Advisory application locally.

Start the services in this order:

1. Database – PostgreSQL using Docker Compose
2. Backend – Python with FastAPI
3. Frontend – React with Vite

### Prerequisites

Install the following tools before starting:

- [Git](https://git-scm.com/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Python](https://www.python.org/downloads/) 3.10+ (Python 3.12 recommended)
- [Node.js](https://nodejs.org/) (LTS version)

### Step 1: Configure Environment Files

From the project root directory, create the local environment files using the example files.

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

Make sure your root `.env` contains the following database settings:

```env
POSTGRES_DB=ph_advisory_weather
POSTGRES_USER=ph_weather_user
POSTGRES_PASSWORD=your_local_password
POSTGRES_PORT=5433
DB_HOST=localhost
```

Use the same database name, username, and password in your local configuration. Replace the example password with your own local password.

The `POSTGRES_PORT` and `DB_HOST` settings are used by the city seeding script. Docker Compose maps the database to localhost port `5433`.

For AI-powered weather advice, add your OpenRouter API key to `backend/.env`:

```env
OPENROUTER_API_KEY=your_openrouter_api_key
```

Never commit actual `.env` files or secret API keys.

### Step 2: Start the Database

Make sure Docker Desktop is running.

From the project root directory, execute:

```bash
docker compose up -d db
```

Check the database container:

```bash
docker compose ps
```

Wait until the database container shows a healthy status before proceeding.

PostgreSQL is accessible on localhost port `5433`.

**Initialize the database tables:**

**Windows PowerShell:**

```powershell
Get-Content -Raw backend/db/schema.sql | docker compose exec -T db psql -U ph_weather_user -d ph_advisory_weather
```

**macOS / Linux:**

```bash
docker compose exec -T db psql -U ph_weather_user -d ph_advisory_weather < backend/db/schema.sql
```

These commands execute `backend/db/schema.sql` to create the required database tables.

### Step 3: Start the Backend

Open a new terminal and navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv .venv
```

Activate the environment.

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

**Seed the city records:**

```bash
python scripts/seed_cities.py
```

This loads the Philippine city records from `backend/data/cities.json` into the PostgreSQL database.

Start the FastAPI development server:

```bash
uvicorn app.main:app --reload
```

Backend URLs:

- Root endpoint: http://127.0.0.1:8000
- Health check: http://127.0.0.1:8000/health
- City catalog: http://127.0.0.1:8000/cities
- Interactive API documentation: http://127.0.0.1:8000/docs

Keep this terminal running.

### Step 4: Start the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the Node.js dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

Open the application in your browser:

http://localhost:5173/

Keep this terminal running.

### How They Work Together

| Service | Technology | Local URL |
|---|---|---|
| Database | PostgreSQL + Docker | localhost:5433 |
| Backend | FastAPI + Uvicorn | http://127.0.0.1:8000 |
| Frontend | React + Vite | http://localhost:5173 |
| API Docs | Swagger UI | http://127.0.0.1:8000/docs |

### Troubleshooting

- Make sure Docker Desktop is running before starting PostgreSQL.
- Check that all required `.env` files exist.
- Make sure the database container is healthy before initializing the tables.
- Run the database schema initialization before seeding the city records.
- Make sure the backend is running before opening the frontend.
- Check that ports 5433, 8000, and 5173 are available.
- Make sure your OpenRouter API key is configured in `backend/.env` when using AI-powered advice.
- Refer to the [Backend Guide](backend/README.md) and [Frontend Guide](frontend/README.md) for additional information.

## Rules in short

- Never push straight to `main`. Use a pull request.
- Never put API keys or passwords in the code, the repo or the group chat.
- Numbers come from code, never from the AI.
- Work in your own folder. Ask before you change someone else's.
- Stuck for 30 minutes? Ask a teammate, then Khair.

The full rules are in [CONTRIBUTING.md](CONTRIBUTING.md).

## Our docs

| File | What it's for |
|---|---|
| [CONTRIBUTING.md](CONTRIBUTING.md) | Rules for Git, pull requests and teamwork |
| [docs/project-structure.md](docs/project-structure.md) | Where files go and who owns them |
| [docs/github-projects-kanban.md](docs/github-projects-kanban.md) | How our task board works |
| [docs/demos/week-1.md](docs/demos/week-1.md) | Week 1 demo notes |
| [docs/demos/week-2.md](docs/demos/week-2.md) | Week 2 demo notes: what works, what's next, what's blocked |
| [docs/product-brief.pdf](docs/product-brief.pdf) | What the app is and who it's for |
| [docs/team-guide.pdf](docs/team-guide.pdf) | Roles, how we work, tools |

## Limits

- The advice is written by AI from forecast data. It is not an official forecast.
- The heat level is an estimate from the "feels like" temperature, not PAGASA's heat index.
- The app never predicts class or work suspensions. Check official announcements.