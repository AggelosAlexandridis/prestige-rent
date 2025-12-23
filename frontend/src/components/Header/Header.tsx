import { useNavigate } from 'react-router-dom';
import AccountDropdown from './Account';
import EStyleSheet from 'react-native-extended-stylesheet';
import { Image, Pressable, Text, View } from 'react-native-web';
import logo from '../../assets/logo.png';

export default function Header() {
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
          <Text style={styles.headerText}>{'Prestige Rent'}</Text>
          <Image source={{ uri: logo }} style={styles.logo} />
        </Pressable>
      </View>
      <View style={styles.side}>
        <AccountDropdown />
      </View>
    </View>
  );
}

const styles = EStyleSheet.create({
  container: {
    flexDirection: 'row',
    height: 80,
    // backgroundColor: Config.PRIMARY_COLOR,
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
    flexDirection: 'row',
    gap: 10,
    padding: 8,
  },
  logo: {
    borderRadius: 26,
    width: 36,
    height: 36,
    resizeMode: 'cover',
    transform: [{ scale: 1.2 }],
  },
  headerText: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  account: {
    width: 36,
    height: 36,
    resizeMode: 'contain',
  },
});
