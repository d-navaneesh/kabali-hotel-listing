
import { useState } from 'react';
import './AddHotelForm.css';

function AddHotelForm({ onAddHotel, onUpdateHotel, onClose, hotel }) {
  const [title, setTitle] = useState(hotel ? hotel.title : '');
  const [description, setDescription] = useState(
    hotel ? hotel.description : ''
  );
  const [latitude, setLatitude] = useState(hotel ? hotel.latitude : '');
  const [longitude, setLongitude] = useState(hotel ? hotel.longitude : '');
  const [price, setPrice] = useState(hotel ? hotel.price : '');
  const [imagePreview, setImagePreview] = useState(hotel ? hotel.image : '');
  const [imageFile, setImageFile] = useState(null);
  const [error, setError] = useState('');

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file.');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError('Image size must be less than 5MB.');
        return;
      }

      setError('');
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Hotel title is required.');
      return;
    }

    if (!description.trim()) {
      setError('Hotel description is required.');
      return;
    }

    const lat = Number(latitude);
    const lng = Number(longitude);
    const hotelPrice = Number(price);

    if (latitude === '' || !Number.isFinite(lat) || lat < -90 || lat > 90) {
      setError('Latitude must be between -90 and 90.');
      return;
    }

    if (longitude === '' || !Number.isFinite(lng) || lng < -180 || lng > 180) {
      setError('Longitude must be between -180 and 180.');
      return;
    }

    if (price === '' || !Number.isFinite(hotelPrice) || hotelPrice <= 0) {
      setError('Price must be greater than zero.');
      return;
    }

    if (!hotel && !imageFile) {
      setError('Please upload a hotel image.');
      return;
    }

    const hotelData = new FormData();

    hotelData.append('title', title.trim());
    hotelData.append('description', description.trim());
    hotelData.append('latitude', lat);
    hotelData.append('longitude', lng);
    hotelData.append('price', hotelPrice);

    if (imageFile) {
      hotelData.append('image', imageFile);
    }

    if (hotel) {
      onUpdateHotel(hotel.id, hotelData);
    } else {
      onAddHotel(hotelData);
    }
  };

  const previewUrl = imagePreview?.startsWith('/uploads/')
    ? `http://localhost:5000${imagePreview}`
    : imagePreview;

  return (
    <div className="hotel-form-container">
      <h2>{hotel ? 'Edit Hotel' : 'Add New Hotel'}</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Hotel title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          placeholder="Hotel description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <input
          type="number"
          placeholder="Latitude"
          value={latitude}
          onChange={(e) => setLatitude(e.target.value)}
          min="-90"
          max="90"
          step="any"
        />

        <input
          type="number"
          placeholder="Longitude"
          value={longitude}
          onChange={(e) => setLongitude(e.target.value)}
          min="-180"
          max="180"
          step="any"
        />

        <input
          type="number"
          placeholder="Price per night"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          min="1"
          step="any"
        />

        <label className="hotel-image-label">
          Upload hotel image
        </label>

        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
        />

        {imagePreview && (
          <img
            src={previewUrl}
            alt="Hotel preview"
            className="hotel-image-preview"
          />
        )}

        {error && (
          <p className="hotel-form-error">{error}</p>
        )}

        <div className="hotel-form-buttons">
          <button type="submit">
            {hotel ? 'Save Changes' : 'Add Hotel'}
          </button>

          <button type="button" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddHotelForm;
