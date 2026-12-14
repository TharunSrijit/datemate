# DateMate — Frontend

DateMate is a modern dating application built with React, Vite, and vanilla CSS, designed to connect compatible individuals based on shared hobbies, favorite foods, and movie genres.

---

## Features

- **Authentication**: User registration (`/signup`) and JWT authentication (`/login`) with automatic token refresh.
- **Member Dashboard**: Displays profile overview, matching callout, and account management options.
- **Profile Management**: Create (`/profile/new`) and edit (`/profile/edit`) personal profiles with tag selectors for hobbies, foods, and movie genres.
- **Matchmaking & Filtering**: View compatible profiles ranked by mutual interest count and percentage, filterable by age, gender, hobby, food, and movie genre.
- **Account Deletion**: Dedicated "Delete account" option with strict confirmation modal that securely calls the backend with the logged-in user's Bearer token.

---

## Getting Started

### Prerequisites

- Node.js (v18+)
- Backend Django REST Framework server running on port `8000`

### Installation

```bash
cd frontend
npm install
```

### Running Development Server

```bash
npm run dev
```

The app will run locally on `http://localhost:5173`. Requests to `/api/` are automatically proxied to the backend at `http://127.0.0.1:8000`.

### Linting & Building

```bash
# Run ESLint checks
npm run lint

# Build production bundle
npm run build
```

---

## Account Deletion Implementation

- **Location**: Dashboard (`/dashboard`) under the **Account Settings** section.
- **Confirmation Step**: A modal requiring explicit confirmation explains that deleting the account will permanently remove the user, credentials, and profile.
- **API Request**: Sends an authenticated HTTP request `DELETE /api/users/me/` with the current access token (`Authorization: Bearer <token>`).
- **Backend Note**: The current backend does not expose `DELETE /api/users/me/`. In accordance with design requirements, the frontend reports this missing backend capability and leaves the local session intact rather than falsely pretending the account was deleted.
