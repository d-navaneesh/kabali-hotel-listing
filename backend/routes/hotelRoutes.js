
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pool = require('../db');

const uploadFolder = path.join(__dirname, '..', 'uploads');

if (!fs.existsSync(uploadFolder)) {
  fs.mkdirSync(uploadFolder, { recursive: true });
}
const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadFolder);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + path.extname(file.originalname);
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed.'));
    }
  },
});

router.get('/', async (req, res) => {
  try {
    const { search, minPrice, maxPrice, page = 1, limit = 6 } = req.query;

    const pageNumber = Math.max(1, parseInt(page) || 1);
    const limitNumber = Math.min(50, Math.max(1, parseInt(limit) || 6));
    const offset = (pageNumber - 1) * limitNumber;

    const conditions = [];
    const values = [];

    if (search) {
      values.push(`%${search}%`);
      conditions.push(`title ILIKE $${values.length}`);
    }

    if (minPrice !== undefined && minPrice !== '') {
      values.push(Number(minPrice));
      conditions.push(`price >= $${values.length}`);
    }

    if (maxPrice !== undefined && maxPrice !== '') {
      values.push(Number(maxPrice));
      conditions.push(`price <= $${values.length}`);
    }

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(' AND ')}`
      : '';

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM hotels ${whereClause}`,
      values
    );

    values.push(limitNumber);
    values.push(offset);

    const result = await pool.query(
      `SELECT * FROM hotels ${whereClause}
       ORDER BY id DESC
       LIMIT $${values.length - 1}
       OFFSET $${values.length}`,
      values
    );

    res.json({
      hotels: result.rows,
      total: Number(countResult.rows[0].count),
      page: pageNumber,
      limit: limitNumber,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Failed to fetch hotels' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM hotels WHERE id = $1',
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Hotel not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Failed to fetch hotel' });
  }
});

router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { title, description, latitude, longitude, price } = req.body;

    if (
      !title?.trim() ||
      !description?.trim() ||
      latitude === undefined ||
      longitude === undefined ||
      price === undefined ||
      !req.file
    ) {
      return res.status(400).json({
        message: 'All fields and an image are required',
      });
    }

    const lat = Number(latitude);
    const lng = Number(longitude);
    const hotelPrice = Number(price);

    if (
      !Number.isFinite(lat) || lat < -90 || lat > 90 ||
      !Number.isFinite(lng) || lng < -180 || lng > 180 ||
      !Number.isFinite(hotelPrice) || hotelPrice <= 0
    ) {
      return res.status(400).json({ message: 'Invalid hotel data' });
    }

    const imagePath = `/uploads/${req.file.filename}`;

    const result = await pool.query(
      `INSERT INTO hotels
       (title, description, latitude, longitude, price, image)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        title.trim(),
        description.trim(),
        lat,
        lng,
        hotelPrice,
        imagePath,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Failed to add hotel' });
  }
});

router.put('/:id', upload.single('image'), async (req, res) => {
  try {
    const { title, description, latitude, longitude, price } = req.body;

    if (
      !title?.trim() ||
      !description?.trim() ||
      latitude === undefined ||
      longitude === undefined ||
      price === undefined
    ) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const lat = Number(latitude);
    const lng = Number(longitude);
    const hotelPrice = Number(price);

    if (
      !Number.isFinite(lat) || lat < -90 || lat > 90 ||
      !Number.isFinite(lng) || lng < -180 || lng > 180 ||
      !Number.isFinite(hotelPrice) || hotelPrice <= 0
    ) {
      return res.status(400).json({ message: 'Invalid hotel data' });
    }

    const existingHotel = await pool.query(
      'SELECT * FROM hotels WHERE id = $1',
      [req.params.id]
    );

    if (existingHotel.rows.length === 0) {
      return res.status(404).json({ message: 'Hotel not found' });
    }

    const imagePath = req.file
      ? `/uploads/${req.file.filename}`
      : existingHotel.rows[0].image;

    const result = await pool.query(
      `UPDATE hotels
       SET title = $1,
           description = $2,
           latitude = $3,
           longitude = $4,
           price = $5,
           image = $6
       WHERE id = $7
       RETURNING *`,
      [
        title.trim(),
        description.trim(),
        lat,
        lng,
        hotelPrice,
        imagePath,
        req.params.id,
      ]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Failed to update hotel' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM hotels WHERE id = $1 RETURNING *',
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Hotel not found' });
    }

    const hotel = result.rows[0];

    // Remove the uploaded image from the folder
    if (hotel.image && hotel.image.startsWith('/uploads/')) {
      const imageName = path.basename(hotel.image);
      const imagePath = path.join(uploadFolder, imageName);

      try {
        await fs.promises.unlink(imagePath);
      } catch (fileError) {
        if (fileError.code !== 'ENOENT') {
          console.error('Failed to remove hotel image:', fileError.message);
        }
      }
    }

    res.json({ message: 'Hotel deleted successfully' });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Failed to delete hotel' });
  }
});

module.exports = router;
