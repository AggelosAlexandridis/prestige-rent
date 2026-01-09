import { useEffect } from 'react';
import EStyleSheet from 'react-native-extended-stylesheet';
import { Image, Pressable, Text, View } from 'react-native';
import { useNavigate } from 'react-router-dom';
import { useAppQuery } from '../../utils/Api';
import accountImage from '../../assets/account.svg';

export default function Account() {
  const navigate = useNavigate();

  const account = useAppQuery({
    path: 'account',
  });

  useEffect(() => {
    console.log('ACC', account.data);
  }, [account]);

  return (
    <View style={styles.container}>
      <View style={styles.accountWrapper}>
        <Pressable style={styles.homeButton} onPress={() => {}}>
          <Image
            source={{ uri: account?.data?.profile_image || accountImage }}
            style={styles.account}
          />
        </Pressable>
        <Text style={styles.accountNameText}>{account?.data?.username}</Text>
      </View>
    </View>
  );
}

const styles = EStyleSheet.create({
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  wrapper: {
    position: 'relative',
    zIndex: 2,
    borderRadius: 40,
    backgroundColor: '#FFFFFF',
    width: 45,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountWrapper: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  accountNameText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  homeButton: {
    cursor: 'pointer',
  },
  account: {
    width: 30,
    height: 30,
    resizeMode: 'contain',
  },
  dropdown: {
    position: 'absolute',
    top: 42,
    right: 0,
    backgroundColor: '#fff',
    borderRadius: 6,
    minWidth: 150,

    boxShadow: '0px 4px 10px rgba(0,0,0,0.15)',
  },
  item: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    cursor: 'pointer',
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
  },
  text: {
    fontSize: 18,
  },
  logoutText: {
    fontSize: 18,
    color: '#cf0000',
  },
  logoutImage: {
    width: 22,
    height: 20,
    resizeMode: 'contain',
  },
});
