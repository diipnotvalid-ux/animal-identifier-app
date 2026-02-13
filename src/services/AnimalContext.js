import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AnimalContext = createContext(null);

const STORAGE_KEY = '@wildlens_animals';
const FAVORITES_KEY = '@wildlens_favorites';

export function AnimalProvider({ children }) {
  const [animals, setAnimals] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load persisted data on mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [storedAnimals, storedFavorites] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEY),
        AsyncStorage.getItem(FAVORITES_KEY),
      ]);
      if (storedAnimals) setAnimals(JSON.parse(storedAnimals));
      if (storedFavorites) setFavorites(JSON.parse(storedFavorites));
    } catch (e) {
      console.error('Failed to load data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const saveAnimals = async (updated) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save animals:', e);
    }
  };

  const saveFavorites = async (updated) => {
    try {
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save favorites:', e);
    }
  };

  const addAnimal = (animal) => {
    const newAnimal = {
      ...animal,
      id: animal.id || Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = [newAnimal, ...animals];
    setAnimals(updated);
    saveAnimals(updated);
    return newAnimal;
  };

  const updateAnimal = (id, updates) => {
    const updated = animals.map((a) =>
      a.id === id ? { ...a, ...updates, updatedAt: new Date().toISOString() } : a
    );
    setAnimals(updated);
    saveAnimals(updated);
  };

  const deleteAnimal = (id) => {
    const updated = animals.filter((a) => a.id !== id);
    setAnimals(updated);
    saveAnimals(updated);
    // Also remove from favorites
    const updatedFavs = favorites.filter((fId) => fId !== id);
    setFavorites(updatedFavs);
    saveFavorites(updatedFavs);
  };

  const toggleFavorite = (id) => {
    const isFav = favorites.includes(id);
    const updated = isFav
      ? favorites.filter((fId) => fId !== id)
      : [...favorites, id];
    setFavorites(updated);
    saveFavorites(updated);
  };

  const isFavorite = (id) => favorites.includes(id);

  const getAnimalById = (id) => animals.find((a) => a.id === id);

  const getAnimalsByCategory = (category) =>
    animals.filter((a) => a.category === category);

  const getFavoriteAnimals = () =>
    animals.filter((a) => favorites.includes(a.id));

  const searchAnimals = (query) => {
    const q = query.toLowerCase();
    return animals.filter(
      (a) =>
        a.commonName?.toLowerCase().includes(q) ||
        a.scientificName?.toLowerCase().includes(q) ||
        a.habitat?.toLowerCase().includes(q) ||
        a.category?.toLowerCase().includes(q)
    );
  };

  return (
    <AnimalContext.Provider
      value={{
        animals,
        favorites,
        isLoading,
        addAnimal,
        updateAnimal,
        deleteAnimal,
        toggleFavorite,
        isFavorite,
        getAnimalById,
        getAnimalsByCategory,
        getFavoriteAnimals,
        searchAnimals,
      }}
    >
      {children}
    </AnimalContext.Provider>
  );
}

export function useAnimals() {
  const ctx = useContext(AnimalContext);
  if (!ctx) throw new Error('useAnimals must be used within AnimalProvider');
  return ctx;
}
