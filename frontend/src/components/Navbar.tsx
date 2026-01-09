import { Image, Pressable, Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import back from '../assets/left-arrow.svg';
import { useNavigate } from 'react-router-dom';
import { queryClient } from '../utils/Api';

interface Props {
  title?: string;
  queries: string[][];
}

export default function Navbar(props: Props) {
  const navigate = useNavigate();
  return (
    <View style={styles.container}>
      <Pressable
        style={styles.button}
        onPress={() => {
          for (let i = 0; i < props?.queries.length; i++) {
            queryClient.invalidateQueries({ queryKey: props?.queries?.[i] });
          }
          if (window.history.length > 1) {
            navigate(-1);
          } else {
            navigate('/cars');
          }
        }}
      >
        <Image source={{ uri: back }} style={styles.backImage} />
      </Pressable>
      <Text>{props?.title || ''}</Text>
    </View>
  );
}

const styles = EStyleSheet.create({
  container: {
    flexDirection: 'row',
    height: 60,
    padding: 10,
    alignItems: 'center',
  },
  button: {
    backgroundColor: 'rgba(232,232,232,0.47)',
    borderRadius: 10,
    height: 40,
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backImage: {
    width: 26,
    height: 26,
    resizeMode: 'contain',
  },
});
