import { Image, Pressable, StyleProp, Text, View } from 'react-native';
import { useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom';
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
  const [popupPos, setPopupPos] = useState({ top: 0, left: 0, width: 0 });
  const ref = useRef<View>(null);
  const triggerRef = useRef<any>(null);
  const popupRef = useRef<any>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!ref.current) return;
      const clickedTrigger = (ref.current as any).contains(e.target);
      const clickedPopup = popupRef.current && popupRef.current.contains(e.target);
      if (!clickedTrigger && !clickedPopup) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleOpen = () => {
    if (viewMode) return;
    if (!open && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setPopupPos({
        top: rect.bottom + window.scrollY + 4,
        left: rect.left + window.scrollX,
        width: rect.width,
      });
    }
    setOpen(v => !v);
  };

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
    selectedItems.length === 0
      ? placeholder
      : selectedItems.length > 2
        ? `${selectedItems
            .slice(0, 2)
            .map(i => i.label)
            .join(', ')}...`
        : selectedItems.map(i => i.label).join(', ');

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

  const popup =
    open &&
    !viewMode &&
    ReactDOM.createPortal(
      <View
        ref={popupRef}
        style={[
          {
            position: 'absolute' as any,
            top: popupPos.top,
            left: popupPos.left,
            marginTop: 0,
            backgroundColor: '#ffffff',
            borderRadius: 8,
            borderWidth: 1,
            borderColor: '#e5e7eb',
            boxShadow: '0 6px 18px rgba(0,0,0,0.15)',
            maxHeight: 250,
            overflow: 'scroll',
            zIndex: 99999,
            elevation: 10,
            minWidth: popupPos.width,
            width: 160,
          } as any,
          dropdownStyle,
        ]}
      >
        {items.map(option => {
          const isSelected = selectedValues.includes(option.value);
          return (
            <Pressable
              key={option.value}
              onPress={() => handleSelect(option.value)}
              style={({ hovered }: any) => ({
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
      </View>,
      document.body
    );

  return (
    <View ref={ref} style={{ position: 'relative', zIndex: 1 }}>
      <Pressable
        ref={triggerRef}
        disabled={disabled || viewMode}
        onPress={handleOpen}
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
            maxWidth: 150,
          },
          containerStyle,
        ]}
      >
        <Text
          numberOfLines={1}
          selectable={false}
          style={disabled && { color: Config.DISABLE_COLOR }}
        >
          {displayText}
        </Text>
        {!viewMode && (
          <View style={{ flexDirection: 'row', gap: 5 }}>
            <Image
              source={{ uri: open ? ChevronUp : ChevronDown }}
              style={{ width: 20, height: 20, resizeMode: 'contain' }}
            />
            {selectedItems.length > 0 && (
              <Pressable onPress={handleClear} style={{ padding: 2, borderRadius: 4 }}>
                <Image source={{ uri: Clear }} style={{ width: 14, height: 14 }} />
              </Pressable>
            )}
          </View>
        )}
      </Pressable>

      {popup}
    </View>
  );
}
