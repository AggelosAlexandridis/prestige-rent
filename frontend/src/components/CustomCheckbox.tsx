import React from 'react';
import { Pressable, StyleProp, Text, View, ViewStyle } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';

interface Props {
  value: boolean;
  onChange: (value: boolean) => void;
  label?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<any>;
}

export default function CustomCheckbox({
  value,
  onChange,
  label,
  disabled = false,
  style,
  labelStyle,
}: Props) {
  return (
    <Pressable
      disabled={disabled}
      onPress={() => onChange(!value)}
      style={[styles.container, style]}
    >
      <View
        style={[
          styles.checkbox,
          value && styles.checkboxChecked,
          disabled && styles.checkboxDisabled,
        ]}
      >
        {value && <Text style={styles.checkmark}>✓</Text>}
      </View>
      {label && (
        <Text style={[styles.label, disabled && styles.labelDisabled, labelStyle]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = EStyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    cursor: 'pointer',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#d1d5db',
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    borderColor: '#3b82f6',
    backgroundColor: '#3b82f6',
  },
  checkboxDisabled: {
    backgroundColor: '#f3f4f6',
    borderColor: '#d1d5db',
  },
  checkmark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  label: {
    fontSize: 16,
    color: '#000',
  },
  labelDisabled: {
    color: '#9ca3af',
  },
});
