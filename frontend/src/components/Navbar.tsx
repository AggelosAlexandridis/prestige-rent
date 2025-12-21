import { ReactNode } from 'react';
import EStyleSheet from 'react-native-extended-stylesheet';
import { Image, Pressable, View } from 'react-native-web';
import logo from '../assets/react.svg';
import Config from '../Utils/Config';

interface Props {
  leftHeader?: ReactNode;
  rightHeader?: ReactNode;
  title?: string;
}

export default function Navbar(props: Props) {
  // const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <View style={styles.leftSide}>
        <Pressable
          style={styles.homeButton}
          onPress={() => {
            console.log('GO BACK TO HOME');
          }}
        >
          <Image source={{ uri: logo }} style={styles.logo} />
        </Pressable>
      </View>
      <View style={styles.rightSide}></View>
    </View>
  );
}

const styles = EStyleSheet.create({
  container: {
    flexDirection: 'row',
    height: 60,
    backgroundColor: Config.PRIMARY_COLOR,
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  leftSide: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  homeButton: {
    padding: 8,
  },
  logo: {
    width: 36,
    height: 36,
  },
  rightSide: {
    flex: 1,
  },
});
