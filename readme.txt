---
  1. Backend (FastAPI)

  cd D:/PFE-FULL/backend

  # Create a virtual environment (first time only)
  python -m venv venv
  source venv/Scripts/activate   # on Windows Git Bash

  # Install dependencies (first time only)
  pip install -r requirements.txt

  # Configure environment — edit .env with your actual values
  # (DB credentials, Wazuh/Caldera/Kali IPs, Gemini API key, etc.)

  # Run database migrations
  alembic upgrade head

  # Start the server
  uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

  Backend will be available at http://localhost:8000 (API docs at /docs).

  ---
  2. Frontend (Angular 17)

  cd D:/PFE-FULL/frontend

  # Install dependencies (first time only)
  npm install

  # Start the dev server
  npm start

  Frontend will be available at http://localhost:4200.

  ---
  3. Prerequisites

  Make sure these are running/accessible:
  - MySQL — database configured in backend/.env (DATABASE_URL)
  - Wazuh Manager — at the URL in .env
  - Caldera — at the URL in .env
  - Kali VM — reachable via SSH at the host/port in .env
