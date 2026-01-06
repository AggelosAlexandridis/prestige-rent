import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { ReactNode } from 'react';

interface Props {
  onClose: () => void;
  isVisible: boolean;
  popupContext: ReactNode;
}

export default function Popup(props: Props) {
  return (
    <Modal transparent visible={props.isVisible} animationType="fade">
      <Pressable style={styles.overlay} onPress={props.onClose}>
        <View style={styles.popup}>{props.popupContext}</View>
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
    width: 300,
    height: 200,
    padding: 20,
    borderRadius: 15,
    borderWidth: 1,
    backgroundColor: 'white',
    borderColor: 'rgba(255,255,255,0.3)',
    boxShadow: '0 8px 30px rgba(0,0,0,0.2)',
    alignItems: 'center',
  },
});
