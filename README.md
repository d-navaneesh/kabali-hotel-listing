# Kabali – Hotel Listing Management App

A full-stack hotel listing application built using React, Redux, Node.js, Express and PostgreSQL. Users can browse hotel listings, add new hotels, edit existing details, upload images, filter hotels and view hotel locations on a map.

## Features

- Create, read, update and delete hotel listings.
- Upload and preview hotel images.
- Search hotels by title.
- Filter hotels by price range.
- Pagination for hotel listings.
- View detailed hotel information.
- Display hotel locations using Leaflet maps.
- Form validation for hotel details.
- Responsive design for desktop, tablet and mobile.
- Dynamic page title and meta description using React Helmet.
- PostgreSQL database for persistent storage.
- Uploaded image cleanup when deleting a hotel.

## Tech Stack

### Frontend
- React
- Redux Toolkit
- React Redux
- React Router DOM
- Axios
- React Helmet Async
- React Leaflet
- Leaflet
- CSS

### Backend
- Node.js
- Express.js
- PostgreSQL
- pg (PostgreSQL client)
- Multer (image upload)
- CORS
- dotenv

## Project Structure

```text
kabali/
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── redux/
│       ├── services/
│       ├── App.jsx
│       └── main.jsx
├── backend/
│   ├── routes/
│   │   └── hotelRoutes.js
│   ├── uploads/
│   ├── db.js
│   ├── server.js
│   └── .env
└── README.md
```

## Database Setup

1. Install PostgreSQL.
2. Create a database named `kabali_db`.
3. Connect to the database.
4. Execute the following SQL:

```sql
CREATE TABLE hotels (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    image VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_postgresql_password
DB_NAME=kabali_db
```

Replace `your_postgresql_password` with your local PostgreSQL password.

Start the backend:

```bash
node server.js
```

Backend runs at:

`http://localhost:5000`

## Frontend Setup

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/hotels` | Get hotels with search, price filters and pagination |
| GET | `/api/hotels/:id` | Get a single hotel |
| POST | `/api/hotels` | Create a hotel listing |
| PUT | `/api/hotels/:id` | Update an existing hotel |
| DELETE | `/api/hotels/:id` | Delete a hotel listing |

### Query Parameters

The hotel listing endpoint supports:

- `search` – Search by hotel title.
- `minPrice` – Minimum hotel price.
- `maxPrice` – Maximum hotel price.
- `page` – Page number.
- `limit` – Number of listings per page.

Example:

`GET /api/hotels?search=resort&minPrice=1000&maxPrice=5000&page=1&limit=3`

## Image Upload

Hotel images are uploaded using Multer and stored locally in the backend `uploads` directory. Image file paths are stored in PostgreSQL and served through Express static file handling.

## Maps

Hotel coordinates are displayed using React Leaflet and OpenStreetMap tiles.

## Validation

- Hotel title is required.
- Description is required.
- Latitude must be between -90 and 90.
- Longitude must be between -180 and 180.
- Price must be greater than zero.
- Hotel images are required when creating a listing.
- Uploaded image size is limited to 5 MB.

## Author

Built as a full-stack hotel listing CRUD project.

