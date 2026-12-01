
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { getHotelById } from '../services/hotelService';
import 'leaflet/dist/leaflet.css';
import './HotelDetails.css';

function HotelDetails() {
  const { id } = useParams();

  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchHotel = async () => {
      try {
        const response = await getHotelById(id);
        setHotel(response.data);
      } catch (err) {
        setError(err.response?.status === 404
          ? 'Hotel not found'
          : 'Failed to load hotel details');
      } finally {
        setLoading(false);
      }
    };

    fetchHotel();
  }, [id]);

  if (loading) {
    return (
      <div className="hotel-details-page">
        <p>Loading hotel details...</p>
      </div>
    );
  }

  if (error || !hotel) {
    return (
      <div className="hotel-details-page">
        <h2>{error || 'Hotel not found'}</h2>
        <Link to="/">Back to Hotels</Link>
      </div>
    );
  }

  const imageUrl = hotel.image?.startsWith('/uploads/')
    ? `http://localhost:5000${hotel.image}`
    : hotel.image;

  return (
    <div className="hotel-details-page">
      <Helmet>
        <title>{hotel.title} | Kabali</title>
        <meta name="description" content={hotel.description} />
      </Helmet>

      <Link to="/" className="back-link">
        ← Back to Hotels
      </Link>

      <div className="hotel-details-card">
        <img
          src={imageUrl}
          alt={hotel.title}
          className="hotel-details-image"
        />

        <div className="hotel-details-content">
          <h1>{hotel.title}</h1>

          <p className="hotel-details-price">
            ₹{hotel.price} / night
          </p>

          <p className="hotel-full-description">
            {hotel.description}
          </p>

          <div className="hotel-location-info">
            <h3>Location Coordinates</h3>
            <p>Latitude: {hotel.latitude}</p>
            <p>Longitude: {hotel.longitude}</p>
          </div>

          <h2 className="hotel-map-heading">
            Hotel Location
          </h2>

          <MapContainer
            center={[Number(hotel.latitude), Number(hotel.longitude)]}
            zoom={13}
            scrollWheelZoom={true}
            className="hotel-map"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <Marker
              position={[Number(hotel.latitude), Number(hotel.longitude)]}
            >
              <Popup>{hotel.title}</Popup>
            </Marker>
          </MapContainer>
        </div>
      </div>
    </div>
  );
}

export default HotelDetails;
