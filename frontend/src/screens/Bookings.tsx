import EStyleSheet from 'react-native-extended-stylesheet';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

export default function Bookings() {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('bookings_title')}</Text>
    </View>
  );
}

const styles = EStyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
});
