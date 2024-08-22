const PlaceModel = require('../models/placeModel');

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
      const { id_user, address, city, state, guests, value, description, gender_preference, rooms, bathrooms, garage, image_url } = req.body;

      // Adicionando as novas colunas `rooms`, `bathrooms` e `garage`
      const newPlace = await PlaceModel.createPlace({
        id_user,
        address,
        city,
        state,
        guests,
        value,
        description,
        gender_preference,
        rooms,
        bathrooms,
        garage,
        image_url
      });

      res.json(newPlace);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  static async updatePlace(req, res) {
    try {
      const { id } = req.params;
      const { address, city, state, guests, value, description, gender_preference, rooms, bathrooms, garage, image_url } = req.body;

      // Atualizando com as novas colunas `rooms`, `bathrooms` e `garage`
      const updatedPlace = await PlaceModel.updatePlace(id, {
        address,
        city,
        state,
        guests,
        value,
        description,
        gender_preference,
        rooms,
        bathrooms,
        garage,
        image_url
      });

      res.json(updatedPlace);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  static async deletePlace(req, res) {
    try {
      const { id } = req.params;

      await PlaceModel.deletePlace(id);

      res.json({ message: 'Place deleted successfully' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }
}

module.exports = PlaceController;
