import Popup from './Popup';
import { Pressable, Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Config from '../../utils/Config';

interface Props {
  onClose: () => void;
  isVisible: boolean;
  onConfirmation: () => void;
}

export default function DeleteConfirmationPopup(props: Props) {
  return (
    <Popup
      onClose={props?.onClose}
      isVisible={props?.isVisible}
      popupContext={
        <View style={styles.container}>
          <Text style={styles.title}>{'Caution!'}</Text>
          <Text style={styles.primaryText}>{'You are about to delete an item.'}</Text>
          <Text style={styles.secondaryText}>{'Are you sure you want to proceed?'}</Text>
          <View style={styles.buttonWrapper}>
            <Pressable
              style={[styles.button, { backgroundColor: Config.ACCENT_COLOR }]}
              onPress={() => props?.onClose()}
            >
              <Text style={styles.buttonText}>{'Cancel'}</Text>
            </Pressable>
            <Pressable
              style={[styles.button, { backgroundColor: 'red' }]}
              onPress={() => props?.onConfirmation()}
            >
              <Text style={[styles.buttonText, { color: 'white' }]}>{'Confirm'}</Text>
            </Pressable>
          </View>
        </View>
      }
    />
  );
}

const styles = EStyleSheet.create({
  container: {
    flex: 1,
    gap: 20,
  },
  title: { fontSize: 22, color: 'red' },
  primaryText: { fontSize: 18, color: 'red' },
  secondaryText: { fontSize: 16 },
  buttonWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    padding: 10,
    width: 100,
    alignItems: 'center',
    borderRadius: 8,
  },
  buttonText: {
    fontSize: 18,
  },
});
