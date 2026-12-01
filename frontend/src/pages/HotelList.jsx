
import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import HotelCard from '../components/HotelCard';
import AddHotelForm from '../components/AddHotelForm';
import { fetchHotels } from '../redux/hotelSlice';
import {
  addHotel as createHotelAPI,
  updateHotel as updateHotelAPI,
  deleteHotel as deleteHotelAPI,
} from '../services/hotelService';
import './HotelList.css';

function HotelList() {
  const dispatch = useDispatch();
  const hotels = useSelector((state) => state.hotels.hotels);
  const total = useSelector((state) => state.hotels.total);
  const loading = useSelector((state) => state.hotels.loading);
  const fetchError = useSelector((state) => state.hotels.error);

  const [search, setSearch] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingHotel, setEditingHotel] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const hotelsPerPage = 3;
  const totalPages = Math.ceil(total / hotelsPerPage);

  useEffect(() => {
    dispatch(
      fetchHotels({
        search,
        minPrice,
        maxPrice,
        page: currentPage,
        limit: hotelsPerPage,
      })
    );
  }, [dispatch, search, minPrice, maxPrice, currentPage]);

  const handleAddHotel = async (hotelData) => {
    try {
      await createHotelAPI(hotelData);
      setShowForm(false);
      setCurrentPage(1);
      dispatch(
        fetchHotels({
          search,
          minPrice,
          maxPrice,
          page: 1,
          limit: hotelsPerPage,
        })
      );
    } catch (error) {
      window.alert(error.response?.data?.message || 'Failed to add hotel.');
    }
  };

  const handleUpdateHotel = async (id, hotelData) => {
    try {
      await updateHotelAPI(id, hotelData);
      setShowForm(false);
      setEditingHotel(null);

      dispatch(
        fetchHotels({
          search,
          minPrice,
          maxPrice,
          page: currentPage,
          limit: hotelsPerPage,
        })
      );
    } catch (error) {
      window.alert(error.response?.data?.message || 'Failed to update hotel.');
    }
  };

  const handleDeleteHotel = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this hotel?'
    );

    if (!confirmDelete) return;

    try {
      await deleteHotelAPI(id);

      const nextPage =
        hotels.length === 1 && currentPage > 1
          ? currentPage - 1
          : currentPage;

      setCurrentPage(nextPage);

      dispatch(
        fetchHotels({
          search,
          minPrice,
          maxPrice,
          page: nextPage,
          limit: hotelsPerPage,
        })
      );

      setSuccessMessage('Hotel deleted successfully!');
    } catch (error) {
      window.alert(error.response?.data?.message || 'Failed to delete hotel.');
    }
  };

  const handleEditHotel = (hotel) => {
    setEditingHotel(hotel);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingHotel(null);
  };

  return (
    <div className="hotel-list-page">
      {successMessage && (
  <div className="success-message">
    {successMessage}
  </div>
)}
      <div className="hotel-list-header">
        <h1>Find your perfect stay</h1>
        <p>Explore hotels and find a place that feels like home.</p>
      </div>

      <button
        className="add-hotel-button"
        onClick={() => {
          setEditingHotel(null);
          setShowForm(true);
        }}
      >
        + Add Hotel
      </button>

      {showForm && (
        <AddHotelForm
          onAddHotel={handleAddHotel}
          onUpdateHotel={handleUpdateHotel}
          onClose={handleCloseForm}
          hotel={editingHotel}
        />
      )}

      <div className="hotel-filters">
        <input
          type="text"
          placeholder="Search hotels..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
        />

        <input
          type="number"
          placeholder="Min price"
          value={minPrice}
          onChange={(e) => {
            setMinPrice(e.target.value);
            setCurrentPage(1);
          }}
        />

        <input
          type="number"
          placeholder="Max price"
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(e.target.value);
            setCurrentPage(1);
          }}
        />
      </div>

      {loading && <p>Loading hotels...</p>}

      {fetchError && <p className="no-hotels">{fetchError}</p>}

      {!loading && !fetchError && (
        <>
          <div className="hotel-grid">
            {hotels.map((hotel) => (
              <HotelCard
                key={hotel.id}
                hotel={{
                  ...hotel,
                  image: hotel.image?.startsWith('/uploads/')
                    ? `http://localhost:5000${hotel.image}`
                    : hotel.image,
                }}
                onDelete={handleDeleteHotel}
                onEdit={handleEditHotel}
              />
            ))}
          </div>

          {hotels.length === 0 && (
            <p className="no-hotels">No hotels found.</p>
          )}

          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentPage(index + 1)}
                  className={currentPage === index + 1 ? 'active' : ''}
                >
                  {index + 1}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default HotelList;
