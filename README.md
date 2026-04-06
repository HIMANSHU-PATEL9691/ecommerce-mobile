# Mobile Marketplace

Frontend: Vite + React + TypeScript
Backend: Node HTTP API with file-based JSON storage

## Run

1. Start API server:

```bash
npm run dev:api
```

2. In another terminal start frontend:

```bash
npm run dev
```

Frontend runs on `http://localhost:8080` (or Vite default)
API runs on `http://localhost:4000/api`

## Admin Login

- Username: `admin`
- Password: `admin123`

## Backend Data

Data is stored in:

- `backend/data/db.json`

Admin can manage:

- Products (add/edit/delete)
- Orders (status updates, delete)
- Customers list
- Activity history
