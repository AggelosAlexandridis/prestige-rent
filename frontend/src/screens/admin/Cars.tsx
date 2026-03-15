import { FlatList, Image, Pressable, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useAppQuery } from '../../utils/Api';
import { useNavigate, useOutletContext } from 'react-router-dom';
import CarCard from '../../components/CarCard';
import { useDebounce } from 'use-debounce';
import AddIcon from '../../assets/plus.svg';
import Config from '../../utils/Config';

type LayoutContext = {
  contentWidth: number;
  filters: any;
  search: string;
  setSearch: (s: string) => void;
};

export default function AdminCars() {
  const navigate = useNavigate();

  const { contentWidth, filters, search } = useOutletContext<LayoutContext>();
  const [searchDebounce] = useDebounce(search, 400);

  const ITEM_WIDTH = 325;
  const GAP = 20;
  const CONTENT_PADDING = 10 * 2;

  const availableWidth = Math.max(0, contentWidth - CONTENT_PADDING);

  const numColumns = Math.max(1, Math.floor((availableWidth + GAP) / (ITEM_WIDTH + GAP)));

  const cars = useAppQuery({
    path: 'cars',
    params: { ...filters, search: searchDebounce },
  });

  return (
    <View style={styles.container}>
      <FlatList
        key={numColumns}
        refreshing={cars.isPending}
        style={styles.list}
        numColumns={numColumns || 1}
        columnWrapperStyle={numColumns > 1 && styles.row}
        contentContainerStyle={styles.contentContainer}
        data={cars?.data || []}
        keyExtractor={item => item.id}
        renderItem={({ item, index }) => <CarCard item={item} index={index} fromAdmin={true} />}
      />
      <Pressable
        aria-label={'addButton'}
        style={styles.addButton}
        onPress={() => navigate('/admin/cars/new')}
      >
        <Image source={{ uri: AddIcon }} style={styles.addImage} />
      </Pressable>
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
  addButton: {
    position: 'absolute',
    bottom: 40,
    right: 80,
    backgroundColor: Config.PRIMARY_COLOR,
    padding: 10,
    borderRadius: 80,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 8px 30px rgba(0,0,0,0.2)',
  },
  addImage: {
    width: 36,
    height: 36,
    resizeMode: 'contain',
    filter: 'brightness(0) invert(1)',
  },
});
