const connection = require('../config/db');

class PlaceModel {
  static async getAllPlaces() {
    try {
      const [places] = await connection.execute('SELECT * FROM places');
      return places;
    } catch (error) {
      console.error('Erro ao obter lugares:', error);
      throw error; // Rethrow para que o erro seja tratado no controlador ou serviço
    }
  }

  static async createPlace(placeData) {
    try {
      const { id_user, address, city, state, guests, value, description, gender_preference, rooms, bathrooms, garage, image_url } = placeData;
      const [result] = await connection.execute(
        `INSERT INTO places
          (id_user, address, city, state, guests, value, description, gender_preference, rooms, bathrooms, garage, image_url)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id_user, address, city, state, guests, value, description, gender_preference, rooms, bathrooms, garage, image_url]
      );
      return result;
    } catch (error) {
      console.error('Erro ao criar lugar:', error);
      throw error; // Rethrow para que o erro seja tratado no controlador ou serviço
    }
  }

  static async updatePlace(id, updatedPlaceData) {
    try {
      const { address, city, state, guests, value, description, gender_preference, rooms, bathrooms, garage, image_url } = updatedPlaceData;
      const [result] = await connection.execute(
        `UPDATE places
          SET address = ?, city = ?, state = ?, guests = ?, value = ?, description = ?, gender_preference = ?,
              rooms = ?, bathrooms = ?, garage = ?, image_url = ?, updated_at = NOW()
          WHERE id = ?`,
        [address, city, state, guests, value, description, gender_preference, rooms, bathrooms, garage, image_url, id]
      );
      return result;
    } catch (error) {
      console.error('Erro ao atualizar lugar:', error);
      throw error;
    }
  }

  static async deletePlace(id) {
    try {
      const [result] = await connection.execute('DELETE FROM places WHERE id = ?', [id]);
      return result;
    } catch (error) {
      console.error('Erro ao excluir lugar:', error);
      throw error;
    }
  }
}

module.exports = PlaceModel;
