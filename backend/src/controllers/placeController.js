const PlaceModel = require('../models/placeModel');

// O corpo da requisição já chega validado e normalizado pelo middleware
// (src/middlewares/validatePlace.js).
class PlaceController {
  static async getAllPlaces(req, res) {
    try {
      const places = await PlaceModel.getAllPlaces();
      res.json(places);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  static async createPlace(req, res) {
    try {
      const result = await PlaceModel.createPlace(req.body);
      res.status(201).json({ id: result.insertId, ...req.body });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  static async updatePlace(req, res) {
    try {
      const result = await PlaceModel.updatePlace(req.params.id, req.body);

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Place not found' });
      }

      res.json({ id: Number(req.params.id), ...req.body });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  static async deletePlace(req, res) {
    try {
      const result = await PlaceModel.deletePlace(req.params.id);

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Place not found' });
      }

      res.json({ message: 'Place deleted successfully' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }
}

module.exports = PlaceController;
