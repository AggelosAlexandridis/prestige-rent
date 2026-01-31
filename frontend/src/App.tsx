import Router from './routes/Router';
import { StyleSheet, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { asyncStoragePersister, queryClient } from './utils/Api';
import { Toaster } from 'react-hot-toast';
import './i18n';

export default function App() {
  EStyleSheet.build({});
  return (
    <PersistQueryClientProvider
      client={queryClient}
      onSuccess={() => queryClient.invalidateQueries()}
      persistOptions={{
        persister: asyncStoragePersister,
        maxAge: 1000 * 60 * 60 * 24,
      }}
    >
      <View style={styles.container}>
        <Router />
        <Toaster position="top-center" />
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
