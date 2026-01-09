import Router from './routes/Router';
import { StyleSheet, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { asyncStoragePersister, queryClient } from './Utils/Api';

export default function App() {
  EStyleSheet.build({});
  return (
    <PersistQueryClientProvider
      client={queryClient}
      onSuccess={() => queryClient.invalidateQueries()}
      persistOptions={{
        persister: asyncStoragePersister,
        maxAge: 1000 * 60 * 60 * 24 * 7,
      }}
    >
      <View style={styles.container}>
        <Router />
      </View>
    </PersistQueryClientProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
});
