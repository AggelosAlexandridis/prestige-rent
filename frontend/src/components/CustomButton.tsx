import { Pressable, StyleSheet, Text } from 'react-native-web';
import Config from '../Utils/Config';

interface Props {
  onPress: () => void;
  text: string;
  textStyle?: any;
  style?: any;
}

export default function Button(props: Props) {
  return (
    <Pressable style={[styles.button, props?.style]} onPress={props.onPress}>
      <Text style={[styles.buttonText, props?.textStyle]}>{props.text}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: Config.PRIMARY_COLOR,
    width: 160,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 40,
  },
  buttonText: {
    color: 'white',
  },
});
