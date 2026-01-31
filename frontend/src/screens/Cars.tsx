import { FlatList, Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { queryClient, useAppQuery } from '../utils/Api';
import CarCard from '../components/CarCard';
import { useEffect } from 'react';
import { listenForAvailabilityUpdates } from '../utils/Realtime';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

type LayoutContext = {
  contentWidth: number;
  filters: any;
};

export default function Cars() {
  const { contentWidth, filters } = useOutletContext<LayoutContext>();
  const ITEM_WIDTH = 325;
  const GAP = 20;
  const CONTENT_PADDING = 10 * 2;

  const { t } = useTranslation();
  const availableWidth = Math.max(0, contentWidth - CONTENT_PADDING);

  const numColumns = Math.max(1, Math.floor((availableWidth + GAP) / (ITEM_WIDTH + GAP)));

  const cars = useAppQuery({
    path: 'cars',
    params: filters,
  });

  useEffect(() => {
    console.log('[SSE] effect mounted');
    queryClient.invalidateQueries({ queryKey: ['cars'] });

    return listenForAvailabilityUpdates(() => {
      console.log('[SSE] invalidating cars');
      queryClient.invalidateQueries({ queryKey: ['cars'] });
    });
  }, []);

  const setHeaderTitle = () => {
    const count = cars?.data?.length || 0;
    if (count === 0) return t('no_cars_available');

    const carWord = count === 1 ? t('car_singular') : t('car_plural');
    return `${count} ${carWord} ${t('to_rent')}`;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{setHeaderTitle()}</Text>
      <FlatList
        key={numColumns}
        refreshing={cars.isPending}
        style={styles.list}
        numColumns={numColumns || 1}
        columnWrapperStyle={numColumns > 1 && styles.row}
        contentContainerStyle={styles.contentContainer}
        data={cars?.data || []}
        keyExtractor={item => item.id}
        renderItem={({ item, index }) => <CarCard item={item} index={index} />}
      />
    </View>
  );
}

const styles = EStyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: {
    paddingVertical: 8,
    fontSize: 22,
    fontWeight: 500,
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
