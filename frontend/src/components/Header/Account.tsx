import { useEffect } from 'react';
import EStyleSheet from 'react-native-extended-stylesheet';
import { Image, Pressable, Text, View } from 'react-native-web';
import { useNavigate } from 'react-router-dom';
import { useAppMutation, useAppQuery } from '../../Utils/Api';
import accountImage from '../../assets/account.svg';

export default function AccountDropdown() {
  const navigate = useNavigate();

  const account = useAppQuery({
    path: 'account',
  });

  useEffect(() => {
    console.log('ACC', account.data);
  }, [account]);

  const logoutMut = useAppMutation({
    path: 'logout',
    mutationOptions: {
      onSuccess: () => {
        localStorage.clear();
        navigate('/login');
      },
      onError: (error: any) => {
        console.log('Error', error);
      },
    },
  });

  return (
    <View styles={styles.container}>
      <View style={styles.accountWrapper}>
        <Pressable style={styles.homeButton} onPress={() => {}}>
          <Image source={{ uri: accountImage }} style={styles.account} />
        </Pressable>
        <Text style={styles.accountNameText}>{account?.data?.username}</Text>
      </View>
    </View>
    // <>
    //   {open && <Pressable style={styles.overlay} onPress={() => setOpen(false)} />}
    //
    //   <View style={styles.wrapper}>
    //     <Pressable style={styles.homeButton} onPress={() => setOpen(o => !o)}>
    //       <Image source={{ uri: account }} style={styles.account} />
    //     </Pressable>
    //
    //     {open && (
    //       <View style={styles.dropdown}>
    //
    //
    //         <Pressable
    //           style={styles.item}
    //           onPress={() => {
    //             console.log('LOGOUT');
    //             setOpen(false);
    //             logoutMut.mutate();
    //           }}
    //         >
    //           <Text style={styles.logoutText}>Logout</Text>
    //           <Image source={{ uri: logout }} style={styles.logoutImage} />
    //         </Pressable>
    //       </View>
    //     )}
    //   </View>
    // </>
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
    fontSize: 20,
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
