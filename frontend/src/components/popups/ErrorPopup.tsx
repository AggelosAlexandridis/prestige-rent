import Popup from './Popup';
import Button from '../CustomButton';
import { View, Text, StyleSheet } from 'react-native-web';

interface Props {
  onClose: () => void;
  isVisible: boolean;
  text: string;
}

export default function ErrorPopup(props: Props) {
  return (
    <Popup
      onClose={props.onClose}
      isVisible={props.isVisible}
      popupContext={
        <View style={styles.container}>
          <Text style={styles.text}>{props.text}</Text>
          <Button onPress={props.onClose} text={'Ok'} style={styles.errorButton} />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 30,
  },
  text: {
    color: 'red',
    fontSize: 20,
    fontWeight: 'bold',
  },
  errorButton: {
    backgroundColor: 'red',
  },
});
