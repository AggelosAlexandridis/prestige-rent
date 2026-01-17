import { FlatList, Text, useWindowDimensions, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useAppQuery } from '../Utils/Api';
import CarCard from '../components/CarCard';
import { useTranslation } from 'react-i18next';

export default function Liked() {
  const { width } = useWindowDimensions();
  const { t } = useTranslation();
  const ITEM_WIDTH = 325;
  const numColumns = Math.max(1, Math.floor(width / ITEM_WIDTH));

  const likedCars = useAppQuery({
    path: 'likes',
  });

  const getHeaderTitle = () => {
    const count = likedCars?.data?.length || 0;
    if (count === 0) return t('no_liked_cars');

    const carWord = count === 1 ? t('car_singular') : t('car_plural');
    return `${count} ${t('liked')} ${carWord}!`;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{getHeaderTitle()}</Text>
      <FlatList
        style={styles.list}
        numColumns={numColumns || 1}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.contentContainer}
        data={likedCars?.data || []}
        keyExtractor={item => item.id}
        renderItem={({ item, index }) => <CarCard item={item} index={index} />}
      />
    </View>
  );
}

const styles = EStyleSheet.create({
  container: { flex: 1, paddingVertical: 20, paddingHorizontal: 40 },
  title: {
    paddingVertical: 8,
    fontSize: 22,
    fontWeight: '500',
  },
  list: {
    flex: 1,
  },
  contentContainer: {
    gap: 20,
    padding: 10,
  },
  row: {
    gap: 20,
    marginBottom: 20,
  },
});
