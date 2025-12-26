import EStyleSheet from 'react-native-extended-stylesheet';
import { Image, Pressable, View } from 'react-native';
import { useNavigate } from 'react-router-dom';
import { useAppMutation } from '../../Utils/Api';
import logout from '../../assets/logout.svg';
import like from '../../assets/like.svg';
import calendar from '../../assets/calendar.svg';
import settings from '../../assets/settings.svg';
import notifications from '../../assets/notifications.svg';
import notificationsEmpty from '../../assets/notifications-empty.svg';
import car from '../../assets/car-01.svg';

import { useState } from 'react';
import Config from '../../Utils/Config';

function Button({
  uri,
  onPress,
  hideSelected,
}: {
  uri: string;
  onPress: () => void;
  hideSelected?: boolean;
}) {
  const [hover, setHover] = useState<boolean>(false);
  const [selected, setSelected] = useState<boolean>(false);

  return (
    <Pressable
      style={[
        styles.button,
        hover && { backgroundColor: Config.HOVER_COLOR },
        !hideSelected && selected && { backgroundColor: Config.SELECT_COLOR },
      ]}
      onPress={() => {
        onPress();
      }}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      onFocus={() => setSelected(true)}
      onBlur={() => setSelected(false)}
    >
      <Image source={{ uri: uri }} style={styles.img} />
    </Pressable>
  );
}

export default function Sidebar() {
  const navigate = useNavigate();

  const data = [];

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
    <View style={styles.container}>
      <View style={styles.section}>
        <Button uri={car} onPress={() => navigate('cars')} />
        <Button uri={calendar} onPress={() => navigate('bookings')} />
        <Button uri={like} onPress={() => navigate('liked')} />
      </View>
      <View style={styles.section}>
        <Button uri={data?.length > 0 ? notifications : notificationsEmpty} onPress={() => {}} />
        <Button uri={settings} onPress={() => {}} />
        <Button uri={logout} hideSelected={true} onPress={() => logoutMut.mutate({})} />
      </View>
    </View>
  );
}

const styles = EStyleSheet.create({
  container: {
    width: 80,
    flexDirection: 'column',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingVertical: 20,
  },
  section: {
    gap: 10,
  },
  button: {
    width: 45,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  img: {
    width: 26,
    height: 26,
    resizeMode: 'contain',
  },
});
