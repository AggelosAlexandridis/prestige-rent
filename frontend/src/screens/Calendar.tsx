import { Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useTranslation } from 'react-i18next';

export default function Calendar() {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('calendar_header')}</Text>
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
    fontSize: 22,
    fontWeight: 'bold',
  },
});
