import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { ReactNode } from 'react';
import Config from '../../utils/Config';
import { useTranslation } from 'react-i18next';

interface Props {
  onClose: () => void;
  onSave?: () => void;
  isVisible: boolean;
  showCancel?: boolean;
  popupContext: ReactNode;
}

export default function Popup(props: Props) {
  const { t } = useTranslation();

  return (
    <Modal transparent visible={props.isVisible} animationType="fade">
      <Pressable style={styles.overlay} onPress={props.onClose}>
        <Pressable style={styles.popup} onPress={e => e.stopPropagation()}>
          {props.popupContext}
          <View style={styles.buttonContainer}>
            {props?.showCancel && (
              <Pressable
                style={[styles.button, { backgroundColor: 'red' }]}
                onPress={() => props.onClose()}
              >
                <Text style={styles.buttonText}>{t('cancel')}</Text>
              </Pressable>
            )}
            {typeof props?.onSave === 'function' && (
              <Pressable
                style={[styles.button, { backgroundColor: Config.PRIMARY_COLOR }]}
                onPress={props?.onSave}
              >
                <Text style={styles.buttonText}>{t('submit')}</Text>
              </Pressable>
            )}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  popup: {
    minWidth: 300,
    minHeight: 200,
    padding: 20,
    borderRadius: 15,
    borderWidth: 1,
    backgroundColor: 'white',
    borderColor: 'rgba(255,255,255,0.3)',
    boxShadow: '0 8px 30px rgba(0,0,0,0.2)',
  },
  buttonContainer: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    width: 120,
    height: 40,
    alignSelf: 'flex-end',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
});
