import { Text, View } from 'react-native-web';
import EStyleSheet from 'react-native-extended-stylesheet';

export default function Cars() {
  return (
    <View style={styles.container}>
      <Text>{'Cars'}</Text>
    </View>
  );
}

const styles = EStyleSheet.create({
  container: {},
});
