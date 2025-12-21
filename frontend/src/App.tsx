import Router from './routes/Router';
import { StyleSheet, View } from 'react-native-web';
import EStyleSheet from 'react-native-extended-stylesheet';

export default function App() {
  EStyleSheet.build({});
  return (
    <View style={styles.container}>
      <Router />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100vh',
  },
});
