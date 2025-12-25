import { FlatList, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useAppQuery } from '../Utils/Api';
import Car from '../components/Car';

export default function Liked() {
  const likedCars = useAppQuery({
    path: 'likes',
  });

  return (
    <View style={styles.container}>
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.contentContainer}
        data={likedCars?.data || []}
        keyExtractor={item => item.id}
        renderItem={({ item, index }) => <Car item={item} index={index} />}
      />
    </View>
  );
}

const styles = EStyleSheet.create({
  container: { flex: 1, paddingVertical: 20, paddingHorizontal: 40 },
  list: {
    flex: 1,
  },
  contentContainer: {
    flexDirection: 'row',
    gap: 20,
  },
});
