import { FlatList, Text, useWindowDimensions, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { queryClient, useAppQuery } from '../Utils/Api';
import CarCard from '../components/CarCard';
import { useEffect } from 'react';
import { listenForAvailabilityUpdates } from '../Utils/realtime';

export default function Cars() {
  const { width } = useWindowDimensions();
  const ITEM_WIDTH = 325;
  const numColumns = Math.max(1, Math.floor(width / ITEM_WIDTH));

  const cars = useAppQuery({
    path: 'cars',
  });

  useEffect(() => {
    console.log('[SSE] effect mounted');

    queryClient.invalidateQueries({ queryKey: ['cars'] });

    const stop = listenForAvailabilityUpdates(() => {
      console.log('[SSE] invalidating cars');
      queryClient.invalidateQueries({ queryKey: ['cars'] });
    });

    return stop;
  }, []);

  return (
    <View style={styles.container}>
      <Text
        style={styles.title}
      >{`${cars?.data?.length > 0 ? `${cars?.data?.length} ${cars?.data?.length === 1 ? 'car' : 'cars'} to rent!` : 'No cars available.'}`}</Text>
      <FlatList
        key={numColumns}
        style={styles.list}
        numColumns={numColumns || 1}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.contentContainer}
        data={cars?.data || []}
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
