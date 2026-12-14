# DateMate

A dating and profile matching application built with React, Vite, Django REST Framework, and MySQL.

## Features

- Email registration and JWT login
- Profile creation and editing
- Interests including hobbies, favourite foods, and movie genres
- Profile matching and filtering

## Local development

### Backend

Create a Python virtual environment, then install dependencies:

```sh
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Create `backend/.env` with your local configuration:

```dotenv
SECRET_KEY=replace-with-a-random-development-secret
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DB_NAME=dating_db
DB_USER=dating_user
DB_PASSWORD=replace-with-your-local-password
DB_HOST=localhost
DB_PORT=3306
```

Create the MySQL database and grant the configured user access, then run:

```sh
python manage.py migrate
python manage.py runserver
```

### Frontend

```sh
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. See [frontend documentation](frontend/README.md) for additional details and known limitations.

Local credentials, uploaded files, virtual environments, and dependencies are excluded from version control.
