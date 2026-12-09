const express = require('express');
const PlaceController = require('../controllers/placeController');
const {
  validateCreatePlace,
  validateUpdatePlace,
  validateId,
} = require('../middlewares/validatePlace');

const router = express.Router();

router.get('/', PlaceController.getAllPlaces);

router.post('/', validateCreatePlace, PlaceController.createPlace);

router.put('/:id', validateId, validateUpdatePlace, PlaceController.updatePlace);

router.delete('/:id', validateId, PlaceController.deletePlace);

module.exports = router;
