import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleProp, Text, TextInput, View, ViewStyle } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useAppMutation, useAppQuery } from '../utils/Api';

interface Prediction {
  placePrediction?: {
    placeId: string;
    text: {
      text: string;
    };
  };
  description?: string;
  place_id?: string;
}

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  style?: StyleProp<ViewStyle>;
  onPlaceSelect?: (placeDetails: any) => void;
}

export default function LocationAutocompleteField({
  value,
  onChange,
  placeholder = 'Enter location',
  label,
  style,
  onPlaceSelect,
}: Props) {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [showPredictions, setShowPredictions] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<View>(null);

  // Autocomplete query (GET)
  const { data: autocompleteData } = useAppQuery({
    path: 'places/autocomplete',
    params: { input: searchInput },
    queryOptions: {
      enabled: searchInput.length >= 3,
    },
  });

  // Place details mutation (POST)
  const placeDetailsMut = useAppMutation({
    path: 'places/details',
    mutationOptions: {
      onSuccess: (data: any) => {
        if (onPlaceSelect) {
          onPlaceSelect(data?.data?.result ?? data?.data); // adapt to your backend response
        }
      },
      onError: (err: any) => {
        console.error('Error fetching place details:', err);
      },
    },
  });

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const handleClickOutside = (e: MouseEvent) => {
      const node = containerRef.current as any;
      if (node && !node.contains(e.target)) {
        setShowPredictions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (autocompleteData?.suggestions?.length) {
      setPredictions(autocompleteData.suggestions);
      setShowPredictions(true);
    } else if (autocompleteData?.predictions?.length) {
      setPredictions(autocompleteData.predictions);
      setShowPredictions(true);
    } else {
      setPredictions([]);
      setShowPredictions(false);
    }
  }, [autocompleteData]);

  const handleInputChange = (text: string) => {
    onChange(text);

    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    if (text.length < 3) {
      setSearchInput('');
      setPredictions([]);
      setShowPredictions(false);
      return;
    }

    debounceTimer.current = setTimeout(() => setSearchInput(text), 300);
  };

  const handleSelectPlace = (prediction: Prediction) => {
    const displayText = prediction.placePrediction?.text.text || prediction.description || '';
    const placeId = prediction.placePrediction?.placeId || prediction.place_id || null;

    onChange(displayText);
    setShowPredictions(false);
    setPredictions([]);

    if (placeId) {
      // Trigger POST mutation
      placeDetailsMut.mutate({ place: `places/${placeId}` });
    }
  };

  return (
    <View
      ref={containerRef}
      style={[
        {
          position: 'relative',
          zIndex: showPredictions ? 1000 : 1,
        },
        style,
      ]}
    >
      {label && <Text style={styles.label}>{label}</Text>}

      <TextInput
        style={styles.input}
        value={value}
        onChangeText={handleInputChange}
        placeholder={placeholder}
        onFocus={() => {
          if (predictions.length > 0) setShowPredictions(true);
        }}
      />

      {showPredictions && predictions.length > 0 && (
        <View style={styles.dropdown}>
          {predictions.map((prediction, index) => {
            const displayText =
              prediction.placePrediction?.text.text || prediction.description || '';
            const key =
              prediction.placePrediction?.placeId || prediction.place_id || index.toString();

            return (
              <Pressable
                key={key}
                onPress={() => handleSelectPlace(prediction)}
                style={({ hovered }) => ({
                  padding: 10,
                  backgroundColor: hovered ? 'rgba(0,0,0,0.05)' : 'transparent',
                })}
              >
                <Text>{displayText}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = EStyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    color: '#374151',
  },
  input: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    height: 40,
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: 4,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    boxShadow: '0 6px 18px rgba(0,0,0,0.15)',
    maxHeight: 250,
    overflow: 'scroll',
    zIndex: 99999,
  },
});
