import React, { useState, useEffect } from 'react';
import { View, Modal, Text, Image, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import PlaceForm from './PlaceForm';

const PlaceModal = ({
  getPlaces,
  closeModal,
  selectedPlace,
  setSelectedPlace,
  saveChanges,
  openWhatsApp,
  GENDER_MAP,
  user
}) => {
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    getPlaces();
  }, [isEditing]);

  return (
    <View style={styles.modalOverlay}>
      <View style={styles.modalContainer}>
        <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
          <Image
            source={require('@/assets/images/close.png')}
            style={styles.closeButtonImage}
          />
        </TouchableOpacity>
        {selectedPlace && (
          isEditing ? (
            <PlaceForm
              selectedPlace={selectedPlace}
              setSelectedPlace={setSelectedPlace}
              saveChanges={saveChanges}
              setIsEditing={setIsEditing}
              getPlaces={getPlaces}
              closeModal={closeModal}
            />
          ) : (
            <ScrollView>
              {selectedPlace.image_url ? (
                <Image source={{ uri: selectedPlace.image_url }} style={styles.modalImage} />
              ) : (
                <Image
                  source={require('@/assets/images/card.png')}
                  style={styles.modalImage}
                />
              )}

              <Text style={styles.modalTitle}>{selectedPlace.address}</Text>

              <View style={styles.infoSection}>
                <Text style={styles.sectionHeader}>Informações Básicas</Text>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Cidade:</Text>
                  <Text style={styles.infoValue}>{selectedPlace.city}, {selectedPlace.state}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Hóspedes:</Text>
                  <Text style={styles.infoValue}>{selectedPlace.guests}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Valor:</Text>
                  <Text style={styles.infoValue}>R$ {selectedPlace.value}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Quartos:</Text>
                  <Text style={styles.infoValue}>{selectedPlace.rooms}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Banheiros:</Text>
                  <Text style={styles.infoValue}>{selectedPlace.bathrooms}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Garagem:</Text>
                  <Text style={styles.infoValue}>{selectedPlace.garage ? 'Sim' : 'Não'}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Preferência de Gênero:</Text>
                  <Text style={styles.infoValue}>{GENDER_MAP[selectedPlace.gender_preference]}</Text>
                </View>
              </View>

              <View style={styles.infoSection}>
                <Text style={styles.sectionHeader}>Detalhes do Imóvel</Text>
                <Text style={styles.modalText}>{selectedPlace.description}</Text>
              </View>

              {selectedPlace.creator_phone && (
                <TouchableOpacity style={styles.whatsappButton} onPress={() => openWhatsApp(selectedPlace.creator_phone)}>
                  <Text style={styles.whatsappButtonText}>Contactar no WhatsApp</Text>
                </TouchableOpacity>
              )}

              {user && user.uid === selectedPlace.id_user && (
                <TouchableOpacity style={styles.editButton} onPress={() => setIsEditing(true)}>
                  <Text style={styles.editButtonText}>Editar Anúncio</Text>
                </TouchableOpacity>
              )}
            </ScrollView>
          )
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    flex: 1,
    width: '100%',
    backgroundColor: '#f9f9f9',
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  closeButton: {
    position: 'relative',
    alignSelf: 'flex-end',
    padding: 10,
    borderRadius: 20,
  },
  closeButtonImage: {
    width: 15,
    height: 15,
  },
  modalImage: {
    width: '100%',
    height: undefined,
    aspectRatio: 16 / 9,
    alignSelf: 'center',
    marginBottom: 20,
    borderRadius: 10,
    borderColor: '#ddd',
    borderWidth: 1,
    resizeMode: 'cover',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 25,
    color: '#444',
  },
  infoSection: {
    marginBottom: 20,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 10,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    color: '#555',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
  },
  infoValue: {
    fontSize: 16,
    color: '#333',
  },
  whatsappButton: {
    backgroundColor: '#25D366',
    padding: 15,
    borderRadius: 50,
    alignItems: 'center',
    marginBottom: 15,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  whatsappButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  editButton: {
    backgroundColor: '#007BFF',
    padding: 15,
    borderRadius: 50,
    alignItems: 'center',
  },
  editButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    lineHeight: 22,
  },
});

export default PlaceModal;
