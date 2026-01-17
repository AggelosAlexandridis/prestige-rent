import { Image, Pressable, StyleProp, Text, View } from 'react-native';
import { useEffect, useRef, useState } from 'react';
import Config from '../utils/Config';
import ChevronUp from '../assets/chevron-up.svg';
import ChevronDown from '../assets/chevron-down.svg';
import Clear from '../assets/cancel.svg';

type Item = { label: string; value: string };

interface Props {
  value?: string | string[];
  items: Item[];
  placeholder?: string;
  onChange: (value: string | string[]) => void;
  containerStyle?: StyleProp<any>;
  dropdownStyle?: StyleProp<any>;
  disabled?: boolean;
  viewMode?: boolean;
  multiple?: boolean;
}

export function Dropdown({
  value,
  items,
  placeholder = 'Select',
  onChange,
  disabled,
  containerStyle,
  dropdownStyle,
  viewMode = false,
  multiple = false,
}: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<View>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!ref.current) return;
      if (!(ref.current as any).contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const selectedValues: string[] = multiple
    ? Array.isArray(value)
      ? value
      : value
        ? [value]
        : []
    : value
      ? [value]
      : [];

  const selectedItems = items.filter(item => selectedValues.includes(item.value));

  const displayText =
    selectedItems.length > 0 ? selectedItems.map(i => i.label).join(', ') : placeholder;

  const handleSelect = (itemValue: string) => {
    if (multiple) {
      const newValues = selectedValues.includes(itemValue)
        ? selectedValues.filter(v => v !== itemValue)
        : [...selectedValues, itemValue];
      onChange(newValues);
    } else {
      onChange(itemValue);
      setOpen(false);
    }
  };

  const handleClear = (e: any) => {
    e.stopPropagation();
    onChange(multiple ? [] : '');
  };

  return (
    <View ref={ref} style={{ position: 'relative', zIndex: open ? 1000 : 1 }}>
      <Pressable
        disabled={disabled || viewMode}
        onPress={() => !viewMode && setOpen(v => !v)}
        style={[
          {
            padding: 10,
            borderRadius: 8,
            backgroundColor: '#fff',
            borderWidth: 1,
            borderColor: '#d1d5db',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            height: 40,
          },
          containerStyle,
        ]}
      >
        <Text selectable={false} style={disabled && { color: Config.DISABLE_COLOR }}>
          {displayText}
        </Text>
        {!viewMode && (
          <View style={{ flexDirection: 'row', gap: 5 }}>
            <Image
              source={{ uri: open ? ChevronUp : ChevronDown }}
              style={{ width: 20, height: 20, resizeMode: 'contain' }}
            />
            {selectedItems.length > 0 && (
              <Pressable
                onPress={handleClear}
                style={{
                  padding: 2,
                  borderRadius: 4,
                }}
              >
                <Image source={{ uri: Clear }} style={{ width: 14, height: 14 }} />
              </Pressable>
            )}
          </View>
        )}
      </Pressable>

      {open && !viewMode && (
        <View
          style={[
            {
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
              zIndex: 1000,
            },
            dropdownStyle,
          ]}
        >
          {items.map(option => {
            const isSelected = selectedValues.includes(option.value);
            return (
              <Pressable
                key={option.value}
                onPress={() => handleSelect(option.value)}
                style={({ hovered }) => ({
                  padding: 10,
                  backgroundColor: hovered ? 'rgba(0,0,0,0.05)' : 'transparent',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                })}
              >
                {multiple && (
                  <View
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: 4,
                      borderWidth: 2,
                      borderColor: isSelected ? '#3b82f6' : '#d1d5db',
                      backgroundColor: isSelected ? '#3b82f6' : '#fff',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    {isSelected && (
                      <Text style={{ color: '#fff', fontSize: 12, fontWeight: 'bold' }}>✓</Text>
                    )}
                  </View>
                )}
                <Text style={{ flex: 1 }}>{option.label}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}
