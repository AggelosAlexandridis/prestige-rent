import { FlatList, Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useAppQuery } from '../Utils/Api';
import Car from '../components/Car';

export default function Liked() {
  const likedCars = useAppQuery({
    path: 'likes',
  });

  return (
    <View style={styles.container}>
      <Text
        style={styles.title}
      >{`${likedCars?.data?.length > 0 ? `${likedCars?.data?.length} liked ${likedCars?.data?.length === 1 ? 'car' : 'cars'}!` : 'No liked cars yet...'}`}</Text>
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
  title: {
    paddingVertical: 8,
    fontSize: 22,
    fontWeight: 500,
  },
  list: {
    flex: 1,
  },
  contentContainer: {
    flexDirection: 'row',
    gap: 20,
  },
});
