import React, { useState, useEffect } from 'react';
import { View, TextInput, Image, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Checkbox } from 'react-native-paper';
import Slider from '@react-native-community/slider';

const SearchBar = ({ data, setFilteredData }) => {
  const [searchText, setSearchText] = useState('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [maxPrice, setMaxPrice] = useState(0);
  const [sliderMaxValue, setSliderMaxValue] = useState(1000);
  const [rooms, setRooms] = useState();
  const [bathrooms, setBathrooms] = useState();
  const [hasGarage, setHasGarage] = useState(false);
  const [genderPreference, setGenderPreference] = useState('any');

  useEffect(() => {
    if(!data) return;

    const maxItemValue = Math.max(...data.map(item => item.value));
    setSliderMaxValue(maxItemValue);
    setMaxPrice(parseInt(maxItemValue));
  }, [data]);

  const toggleAdvancedFilters = () => {
    setShowAdvancedFilters(!showAdvancedFilters);
  };

  const applyFilters = () => {
    let filteredItems = [...data];

    if (searchText) {
      filteredItems = filteredItems.filter(item =>
        item.address.toLowerCase().includes(searchText.toLowerCase()) ||
        item.city.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    filteredItems = filteredItems.filter(item =>
      item.value >= 0 && parseInt(item.value) <= maxPrice
    );

    if (rooms) {
      filteredItems = filteredItems.filter(item => item.rooms === Number(rooms));
    }

    if (bathrooms) {
      filteredItems = filteredItems.filter(item => item.bathrooms === Number(bathrooms));
    }

    if (hasGarage) {
      filteredItems = filteredItems.filter(item => item.garage === 1);
    }

    if (genderPreference !== "any") {
      filteredItems = filteredItems.filter(item => item.gender_preference === genderPreference);
    }

    setFilteredData(filteredItems);
    setShowAdvancedFilters(false)
  };

  return (
    <View>
      <View style={styles.searchComponent}>
        <Image
          source={require('@/assets/images/search-icon.png')}
          style={styles.image}
        />

        <TextInput
          style={styles.input}
          placeholder="Pesquisar por endereço ou cidade..."
          value={searchText}
          onChangeText={text => {
            setSearchText(text);
            applyFilters();
          }}
          onSubmitEditing={applyFilters}
        />
        <TouchableOpacity onPress={toggleAdvancedFilters} style={styles.advancedFilterButton}>
          {showAdvancedFilters ? (
            <Image
              source={require('@/assets/images/setting-close.png')}
              style={styles.image}
            />
          ) : (
            <Image
              source={require('@/assets/images/setting-open.png')}
              style={styles.image}
            />
          )}
        </TouchableOpacity>
      </View>

      {showAdvancedFilters && (
        <View style={styles.advancedFiltersContainer}>
          <View style={styles.sliderContainer}>
            <Text style={styles.sliderLabel}>Preço</Text>
            <Text style={styles.priceText}>até R${maxPrice}</Text>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={parseInt(sliderMaxValue)}
              step={10}
              value={parseInt(maxPrice)}
              onValueChange={value => setMaxPrice(value)}
              minimumTrackTintColor="#6AA150"
              maximumTrackTintColor="#6AA150"
            />
          </View>

          <View style={styles.genderContainer}>
            <Text style={styles.label}>Preferência de Gênero</Text>

            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={genderPreference}
                style={styles.picker}
                onValueChange={(itemValue) => setGenderPreference(itemValue)}
              >
                <Picker.Item label="Qualquer" value="any" />
                <Picker.Item label="Apenas homens" value="male" />
                <Picker.Item label="Apenas mulheres" value="female" />
              </Picker>
            </View>


          </View>

          <View style={styles.numberInputContainer}>
            <View style={styles.checkboxContainer}>
              <Text style={styles.label}>Quartos</Text>
              <TextInput
                style={styles.numberInput}
                value={rooms}
                onChangeText={text => setRooms(text)}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.checkboxContainer}>
              <Text style={styles.label}>Banheiros</Text>
              <TextInput
                style={styles.numberInput}
                value={bathrooms}
                onChangeText={text => setBathrooms(text)}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.checkboxContainer}>
              <Text style={styles.label}>Garagem</Text>
              <Checkbox
                status={hasGarage ? 'checked' : 'unchecked'}
                onPress={() => setHasGarage(!hasGarage)}
                color="#6AA150"
              />
            </View>
          </View>

          <TouchableOpacity onPress={applyFilters} style={styles.applyButton}>
            <Text style={styles.applyButtonText}>Aplicar Filtros</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  searchComponent: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 3,
  },
  image: {
    width: 20,
    height: 20,
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: 40,
  },
  advancedFilterButton: {
    padding: 5,
  },
  advancedFilterText: {
    color: "#007BFF",
    fontSize: 14,
  },
  advancedFiltersContainer: {
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 8,
    marginTop: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 3,
  },
  numberInputContainer: {
    flexDirection: "row",
    justifyContent: 'space-between',
  },
  numberInput: {
    maxWidth: 35,
    height: 40,
    borderColor: "#ddd",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginLeft: 10,
  },
  sliderContainer: {
    marginBottom: 10,
  },
  sliderLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  priceText: {
    position: "absolute",
    right: 5,
    top: 2,
    fontSize: 14,
    color: '#000',
    marginBottom: 5,
  },
  slider: {
    height: 40,
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  label: {
    fontSize: 16,
    color: '#000',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    marginBottom: 15,
    backgroundColor: '#fff',
    marginTop: 10,
  },
  picker: {
    height: 50,
  },
  applyButton: {
    marginTop: 10,
    backgroundColor: "#6AA150",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  applyButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});

export default SearchBar;
