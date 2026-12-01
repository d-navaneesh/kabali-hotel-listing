
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getHotels } from '../services/hotelService';

// Fetch hotels with search, price filters and pagination
export const fetchHotels = createAsyncThunk(
  'hotels/fetchHotels',
  async (params = {}) => {
    const response = await getHotels(params);
    return response.data;
  }
);

const hotelSlice = createSlice({
  name: 'hotels',

  initialState: {
    hotels: [],
    total: 0,
    loading: false,
    error: null,
  },

  reducers: {
    setHotels: (state, action) => {
      state.hotels = action.payload;
    },

    addHotel: (state, action) => {
      state.hotels.push(action.payload);
    },

    updateHotel: (state, action) => {
      const updatedHotel = action.payload;
      const index = state.hotels.findIndex(
        (hotel) => hotel.id === updatedHotel.id
      );

      if (index !== -1) {
        state.hotels[index] = updatedHotel;
      }
    },

    deleteHotel: (state, action) => {
      state.hotels = state.hotels.filter(
        (hotel) => hotel.id !== action.payload
      );
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchHotels.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHotels.fulfilled, (state, action) => {
        state.loading = false;
        state.hotels = action.payload.hotels;
        state.total = action.payload.total;
      })
      .addCase(fetchHotels.rejected, (state) => {
        state.loading = false;
        state.error = 'Failed to load hotels';
      });
  },
});

export const { setHotels, addHotel, updateHotel, deleteHotel } =
  hotelSlice.actions;

export default hotelSlice.reducer;
