import { Image, Pressable, StyleProp, Text, View } from 'react-native';
import { useEffect, useRef, useState } from 'react';
import Config from '../utils/Config';
import ChevronUp from '../assets/chevron-up.svg';
import ChevronDown from '../assets/chevron-down.svg';
import Clear from '../assets/cancel.svg';

type Item = {
  label: string;
  value: string;
};

interface Props {
  value?: string;
  items: Item[];
  placeholder?: string;
  onChange: (value: string) => void;
  containerStyle?: StyleProp<any>;
  dropdownStyle?: StyleProp<any>;
  disabled?: boolean;
  viewMode?: boolean;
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

  const selected = (Array.isArray(items) ? items : [])?.find((o: any) => o.value === value);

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
          {selected?.label || placeholder}
        </Text>
        {!viewMode && (
          <View style={{ flexDirection: 'row', gap: 5 }}>
            <Image
              source={{ uri: open ? ChevronUp : ChevronDown }}
              style={{ width: 20, height: 20, resizeMode: 'contain' }}
            />
            {selected && (
              <Pressable
                onPress={e => {
                  e.stopPropagation();
                  onChange('');
                }}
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
          {(Array.isArray(items) ? items : [])?.map(option => (
            <Pressable
              key={option.value}
              onPress={() => {
                onChange(option.value);
                setOpen(false);
              }}
              style={({ hovered }) => ({
                padding: 10,
                backgroundColor: hovered ? 'rgba(0,0,0,0.05)' : 'transparent',
              })}
            >
              <Text>{option.label}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}
