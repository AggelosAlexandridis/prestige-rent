import React, { useEffect, useState } from 'react';
import { Image, Pressable, Text, TextInput, TextInputProps, View } from 'react-native';
import Clear from '../assets/cancel.svg';
import EStyleSheet from 'react-native-extended-stylesheet';
import IncrementIcon from '../assets/chevron-up.svg';
import DecrementIcon from '../assets/chevron-down.svg';
import EyeIcon from '../assets/eye.svg';
import EyeOffIcon from '../assets/eye-off.svg';

interface Props extends TextInputProps {
  label: string;
  value: any;
  onChange: (value: any) => void;
  onBlur: () => void;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  showClear?: boolean;
  style?: any;
  textStyle?: any;
  labelStyle?: any;
  isRequired?: boolean;
  keyboardType?: TextInputProps['keyboardType'];
  viewMode?: boolean;
}

export default function CustomTextInput(props: Props) {
  const [focused, setFocused] = useState(false);
  const [filled, setFilled] = useState(props.value != null && props.value !== '');
  const [secure, setSecure] = useState(!!props?.secureTextEntry);

  useEffect(() => {
    setFilled(props.value != null && props.value !== '');
  }, [props.value]);

  useEffect(() => {
    setSecure(!!props?.secureTextEntry);
  }, [props?.secureTextEntry]);

  const handleFocus = () => {
    if (!props.viewMode) {
      setFocused(true);
    }
  };

  const handleBlur = () => {
    setFocused(false);
    props?.onBlur?.();
  };

  const isNumeric = props?.keyboardType === 'numeric' || props?.keyboardType === 'number-pad';

  const clear = () => {
    if (isNumeric) {
      props.onChange(null);
    } else {
      props.onChange('');
    }
    setFocused(false);
    props?.onBlur?.();
  };

  const isFloating = focused || filled;
  const displayValue = props.value != null && props.value !== '' ? String(props.value) : '';

  const hasNumericValue = props.value != null && props.value !== '' && !isNaN(Number(props.value));

  return (
    <View style={[styles.container, props.style]}>
      {props?.icon ? <View>{props.icon}</View> : null}

      <View style={{ flex: 1, justifyContent: 'relative' }}>
        <Text style={[styles.label, isFloating ? styles.labelFloating : {}, props?.labelStyle]}>
          {props.label}
          {props?.isRequired ? ' *' : ''}
        </Text>

        <TextInput
          {...props}
          secureTextEntry={secure}
          style={[styles.input, props.textStyle]}
          value={displayValue}
          onChangeText={props.viewMode ? undefined : props.onChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          keyboardType={props?.keyboardType}
          editable={!props.viewMode}
        />
      </View>

      {props.secureTextEntry && !props.viewMode ? (
        <Pressable onPress={() => setSecure(prev => !prev)}>
          <Image
            source={{ uri: secure ? EyeOffIcon : EyeIcon }}
            style={{ width: 16, height: 16 }}
          />
        </Pressable>
      ) : null}

      {isNumeric && hasNumericValue && !props.viewMode ? (
        <View style={styles.numericButtons}>
          <Pressable onPress={() => props?.onChange(Number(displayValue) + 1)}>
            <Image source={{ uri: IncrementIcon }} style={{ width: 14, height: 14 }} />
          </Pressable>
          <Pressable onPress={() => props?.onChange(Math.max(0, Number(displayValue) - 1))}>
            <Image source={{ uri: DecrementIcon }} style={{ width: 14, height: 14 }} />
          </Pressable>
        </View>
      ) : null}

      {props.showClear && props.value != null && props.value !== '' && !props.viewMode ? (
        <Pressable onPress={clear}>
          <Image source={{ uri: Clear }} style={{ width: 14, height: 14 }} />
        </Pressable>
      ) : null}

      {props?.rightIcon ? <View>{props.rightIcon}</View> : null}
    </View>
  );
}

const styles = EStyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 16,
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 40,
  },
  input: {
    flex: 1,
    fontSize: 16,
    padding: 0,
    margin: 0,
  },
  label: {
    position: 'absolute',
    left: 0,
    top: 0,
    color: '#000',
    fontSize: 16,
    transition: 'all 0.2s ease',
    pointerEvents: 'none',
  },
  labelFloating: {
    top: -20,
    fontSize: 12,
    color: '#007bff',
    paddingHorizontal: 4,
  },
  numericButtons: {
    flexDirection: 'row',
    gap: 8,
  },
});
