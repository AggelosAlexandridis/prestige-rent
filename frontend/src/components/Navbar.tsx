import { Image, Pressable, Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
// @ts-ignore
import back from '../assets/left-arrow.svg';
import { useNavigate } from 'react-router-dom';
import { queryClient } from '../utils/Api';
import TextInput from './TextInput';
import EditIcon from '../assets/edit.svg';
import ViewIcon from '../assets/eye.svg';

interface Props {
  title?: string;
  queries: string[][];
  showSearch?: boolean;
  search?: string;
  onSearch?: (data: string) => void;
  showViewMode?: boolean;
  viewMode?: boolean;
  setViewMode?: (viewMode: boolean) => void;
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
      {props?.showSearch && (
        //@ts-ignore
        <TextInput
          style={styles.input}
          labelStyle={{ color: '#000' }}
          isRequired={false}
          showClear={true}
          label={'Search...'}
          value={props?.search}
          onChange={props?.onSearch}
        />
      )}
      {props?.showViewMode && (
        <Pressable style={styles.button} onPress={() => props?.setViewMode(!props?.viewMode)}>
          <Image source={{ uri: props?.viewMode ? EditIcon : ViewIcon }} style={styles.backImage} />
        </Pressable>
      )}
    </View>
  );
}

const styles = EStyleSheet.create({
  container: {
    flexDirection: 'row',
    height: 60,
    padding: 10,
    alignItems: 'center',
    gap: 5,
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
  input: {
    flex: 1,
    marginHorizontal: 20,
  },
});
