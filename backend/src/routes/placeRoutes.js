const express = require('express');
const PlaceController = require('../controllers/placeController');

const router = express.Router();

router.get('/', PlaceController.getAllPlaces);

router.post('/', PlaceController.createPlace);

router.put('/:id', PlaceController.updatePlace);

router.delete('/:id', PlaceController.deletePlace);

module.exports = router;
