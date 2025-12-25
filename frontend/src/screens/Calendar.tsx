import { Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';

export default function Calendar() {
  return (
    <View style={styles.container}>
      <Text>{'Calendar'}</Text>
    </View>
  );
}

const styles = EStyleSheet.create({
  container: {},
});
