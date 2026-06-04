# MERN Ecommerce Order History

This repository includes a complete order history page integrated with backend order APIs, JWT authentication, and invoice support.

## Backend

### Install

```bash
cd backend
npm install
```

### Environment

Create a `.env` file in `backend/` with:

```env
MONGO_URI=your-mongodb-connection-string
JWT_SECRET=your-jwt-secret
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

### Run backend

```bash
cd backend
npm run dev
```

### Seed sample data

```bash
cd backend
node seedOrders.js
```

This script creates a sample user, sample products, and 5 sample orders.

## Frontend

### Install

```bash
cd frontend
npm install
```

### Run frontend

```bash
cd frontend
npm run dev
```

### Order History Page

Open the app and login with the seeded user:

- Email: `samplecustomer@example.com`
- Password: `Password123`

Then visit `/history`.

## API Endpoints

- `GET /api/orders?userId=:id&status=&page=&limit=&search=&startDate=&endDate=`
- `GET /api/orders/:orderId`
- `GET /api/orders/:orderId/invoice`

### Notes

- All order APIs require a valid JWT token in `Authorization: Bearer <token>`.
- Users can only access their own orders.
- The history route supports pagination, search, and status/date filters.
