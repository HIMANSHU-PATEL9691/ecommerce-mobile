# Backend (MongoDB)

This backend now uses MongoDB through `MONGODB_URI` from `backend/.env`.

## Run

```bash
cd backend
npm start
```

## Dev Mode

```bash
cd backend
npm run dev
```

## Environment

Use these values in `backend/.env`:

- `API_PORT=4000`
- `MONGODB_URI=<your-mongodb-uri>`
- `ADMIN_USERNAME=admin`
- `ADMIN_PASSWORD=admin123`
- `ADMIN_TOKEN=demo-admin-token`

## Notes

- On first run, if collections are empty, the server seeds initial data from `backend/data/db.json`.
- After that, CRUD operations run directly on MongoDB collections:
  - `products`
  - `orders`
  - `customers`
  - `history`
