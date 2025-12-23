import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native-web';

interface Props extends TextInputProps {
  label: string;
  value: string;
  onChange: (text: string) => void;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  showClear?: boolean;
  error?: boolean;
  style?: any;
  textStyle?: any;
  isRequired?: boolean;
}

export default function FloatingLabelInput(props: Props) {
  const [focused, setFocused] = useState(false);
  const [filled, setFilled] = useState(!!props.value);

  useEffect(() => {
    setFilled(!!props.value);
  }, [props.value]);

  const handleFocus = () => setFocused(true);
  const handleBlur = () => setFocused(false);

  const clear = () => {
    props.onChange('');
    setFocused(true);
  };

  const isFloating = focused || filled;

  return (
    <View style={[styles.container(props.error), props.style]}>
      {props.icon && <View>{props.icon}</View>}

      <Text style={[styles.label, isFloating ? styles.labelFloating : {}]}>
        {props.label + ` ${props?.isRequired ?? '*'}`}
      </Text>

      <TextInput
        {...props}
        style={[styles.input, props.textStyle]}
        value={props.value}
        onChangeText={props.onChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
      />

      {/*{props.showClear && props.value && (*/}
      {/*  <Pressable onPress={clear}>*/}
      {/*    <Ionicons name="close" size={20} />*/}
      {/*  </Pressable>*/}
      {/*)}*/}

      {props.rightIcon && <View>{props.rightIcon}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: (error?: boolean) => ({
    borderWidth: 1,
    borderColor: error ? 'red' : '#ccc',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 16,
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  }),
  input: {
    flex: 1,
    fontSize: 16,
    padding: 0,
    margin: 0,
  },
  label: {
    position: 'absolute',
    left: 12,
    top: 18,
    color: '#999',
    fontSize: 16,
    transition: 'all 0.2s ease',
    pointerEvents: 'none',
  },
  labelFloating: {
    top: -6,
    fontSize: 12,
    color: '#007bff',
  },
});
