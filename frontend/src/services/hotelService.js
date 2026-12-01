
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/hotels';

export const getHotels = (params = {}) => {
  return axios.get(API_URL, { params });
};

export const getHotelById = (id) => {
  return axios.get(`${API_URL}/${id}`);
};

export const addHotel = (hotelData) => {
  return axios.post(API_URL, hotelData);
};


export const updateHotel = (id, hotelData) => {
  return axios.put(`${API_URL}/${id}`, hotelData);
};

export const deleteHotel = (id) => {
  return axios.delete(`${API_URL}/${id}`);
};
