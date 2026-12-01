import { Link } from 'react-router-dom';
import './HotelCard.css';

function HotelCard({ hotel, onDelete, onEdit }) {
  return (
    <div className="hotel-card">
      <img
        src={hotel.image}
        alt={hotel.title}
        className="hotel-card-image"
      />

      <div className="hotel-card-content">
        <h2>{hotel.title}</h2>

        <p className="hotel-card-description">
          {hotel.description}
        </p>

        <p className="hotel-card-price">
          ₹{hotel.price} / night
        </p>

        <Link
          to={`/hotel/${hotel.id}`}
          className="view-hotel-button"
        >
          View Details
        </Link>

        <div className="hotel-card-buttons">
          <button
            className="edit-hotel-button"
            onClick={() => onEdit(hotel)}
          >
            Edit Hotel
          </button>

          <button
            className="delete-hotel-button"
            onClick={() => onDelete(hotel.id)}
          >
            Delete Hotel
          </button>
        </div>
      </div>
    </div>
  );
}

export default HotelCard;