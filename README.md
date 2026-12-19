
# DriveFleet Backend

The backend API for DriveFleet, a car rental platform built with Node.js, Express.js, and MongoDB.

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- Firebase Authentication
- JWT Authentication
- HTTPOnly Cookies

## Main Features

- Firebase email and Google authentication verification.
- Secure JWT session management using HTTPOnly cookies.
- Protected API routes for authenticated users.
- Create, read, update, and delete car listings.
- Search cars by name and filter by car type.
- Create and manage car rental bookings.
- Cancel existing bookings.
- Track booking counts using MongoDB.

## Environment Variables

Create a `.env` file in the server root directory:

- `PORT`
- `CLIENT_URL`
- `MONGODB_URI`
- `JWT_SECRET`
- `FIREBASE_SERVICE_ACCOUNT_BASE64`

Never commit your `.env` file or Firebase service account credentials.

## Installation

```bash
npm install
```

## Run Development Server

```bash
npm run dev
```

## Run Production Server

```bash
npm start
```

The backend runs on port 5000 by default.
