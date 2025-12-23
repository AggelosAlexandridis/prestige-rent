import { ReactNode } from 'react';
import EStyleSheet from 'react-native-extended-stylesheet';
import { Image, Pressable, View } from 'react-native-web';
import logo from '../../assets/logo.png';
import Config from '../../Utils/Config';
import AccountDropdown from '../Header/Account';
import { useNavigate } from 'react-router-dom';

interface Props {
  leftHeader?: ReactNode;
  rightHeader?: ReactNode;
  title?: string;
}

export default function Navbar(props: Props) {
  const navigate = useNavigate();
  return (
    <View style={styles.container}>
      <View style={styles.side}>
        <Pressable
          style={styles.homeButton}
          onPress={() => {
            navigate('/');
          }}
        >
          <Image source={{ uri: logo }} style={styles.logo} />
        </Pressable>
        {props?.leftHeader}
      </View>
      <View style={styles.side}>
        {props?.rightHeader}
        <AccountDropdown />
      </View>
    </View>
  );
}

const styles = EStyleSheet.create({
  container: {
    flexDirection: 'row',
    height: 60,
    backgroundColor: Config.PRIMARY_COLOR,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    position: 'relative',
    zIndex: 1000,
  },
  side: {
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
  },
  homeButton: {
    padding: 8,
  },
  logo: {
    borderRadius: 26,
    width: 36,
    height: 36,
    resizeMode: 'cover',
    transform: [{ scale: 1.2 }],
  },
  account: {
    width: 36,
    height: 36,
    resizeMode: 'contain',
  },
});
