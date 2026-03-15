import Popup from './Popup';
import { Pressable, Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Config from '../../utils/Config';
import { useTranslation } from 'react-i18next';

interface Props {
  onClose: () => void;
  isVisible: boolean;
  onConfirmation: () => void;
}

export default function DeleteConfirmationPopup(props: Props) {
  const { t } = useTranslation();

  return (
    <Popup
      onClose={props?.onClose}
      isVisible={props?.isVisible}
      popupContext={
        <View style={styles.container}>
          <Text style={styles.title}>{t('caution_title')}</Text>
          <Text style={styles.primaryText}>{t('caution_primary_text')}</Text>
          <Text style={styles.secondaryText}>{t('caution_secondary_text')}</Text>
          <View style={styles.buttonWrapper}>
            <Pressable
              style={[styles.button, { backgroundColor: Config.ACCENT_COLOR }]}
              onPress={() => props?.onClose()}
            >
              <Text style={styles.buttonText}>{t('cancel')}</Text>
            </Pressable>
            <Pressable
              style={[styles.button, { backgroundColor: 'red' }]}
              onPress={() => props?.onConfirmation()}
            >
              <Text style={[styles.buttonText, { color: 'white' }]}>{t('confirm')}</Text>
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
    width: 120,
    alignItems: 'center',
    borderRadius: 8,
  },
  buttonText: {
    fontSize: 18,
  },
});
