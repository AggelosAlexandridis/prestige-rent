import { FlatList, Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useAppQuery } from '../utils/Api';
import CarCard from '../components/CarCard';
import { useOutletContext } from 'react-router-dom';

type LayoutContext = {
  contentWidth: number;
  filters: any;
};

export default function Liked() {
  const { contentWidth, filters } = useOutletContext<LayoutContext>();

  const ITEM_WIDTH = 325;
  const GAP = 20;
  const CONTENT_PADDING = 10 * 2;

  const availableWidth = Math.max(0, contentWidth - CONTENT_PADDING);

  const numColumns = Math.max(1, Math.floor((availableWidth + GAP) / (ITEM_WIDTH + GAP)));

  const likedCars = useAppQuery({
    path: 'likes',
    params: filters,
  });

  return (
    <View style={styles.container}>
      <Text
        style={styles.title}
      >{`${likedCars?.data?.length > 0 ? `${likedCars?.data?.length} liked ${likedCars?.data?.length === 1 ? 'car' : 'cars'}!` : 'No liked cars yet...'}`}</Text>
      <FlatList
        key={numColumns}
        refreshing={likedCars.isPending}
        style={styles.list}
        numColumns={numColumns || 1}
        columnWrapperStyle={numColumns > 1 && styles.row}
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
