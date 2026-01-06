import EStyleSheet from 'react-native-extended-stylesheet';
import { View } from 'react-native';
import { useNavigate } from 'react-router-dom';
import { useAppMutation } from '../../Utils/Api';
import LogoutIcon from '../../assets/logout.svg';
import LikeIcon from '../../assets/like.svg';
import CalendarIcon from '../../assets/calendar.svg';
import SettingsIcon from '../../assets/settings.svg';
import NotificationsIcon from '../../assets/notifications.svg';
import NotificationsEmptyIcon from '../../assets/notifications-empty.svg';
import CarIcon from '../../assets/car-01.svg';
import FilterIcon from '../../assets/filter.svg';
import FilterDrawer from './FilterDrawer';
import SidebarButton from './SidebarButton';

const SIDEBAR_WIDTH = 80;
const DRAWER_WIDTH = 300;

interface Props {
  filtersVisible: boolean;
  setFiltersVisible: (filtersVisible: boolean) => void;
}

export default function Sidebar(props: Props) {
  const navigate = useNavigate();

  const notificationsData = [];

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
    <View style={[styles.wrapper, props.filtersVisible && { width: SIDEBAR_WIDTH + DRAWER_WIDTH }]}>
      <View style={styles.container}>
        <View style={styles.section}>
          <SidebarButton uri={CarIcon} onPress={() => navigate('cars')} />
          <SidebarButton uri={CalendarIcon} onPress={() => navigate('bookings')} />
          <SidebarButton uri={LikeIcon} onPress={() => navigate('liked')} />
          <SidebarButton
            isSelected={props.filtersVisible}
            uri={FilterIcon}
            onPress={() => props.setFiltersVisible(!props.filtersVisible)}
          />
        </View>
        <View style={styles.section}>
          <SidebarButton
            uri={notificationsData?.length > 0 ? NotificationsIcon : NotificationsEmptyIcon}
            onPress={() => {}}
          />
          <SidebarButton uri={SettingsIcon} onPress={() => {}} />
          <SidebarButton
            uri={LogoutIcon}
            hideSelected={true}
            onPress={() => logoutMut.mutate({})}
          />
        </View>
      </View>
      {props.filtersVisible && <FilterDrawer />}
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
  wrapper: {
    flexDirection: 'row',
    width: SIDEBAR_WIDTH,
    backgroundColor: '#fff',

    animationKeyframes: {
      from: { width: SIDEBAR_WIDTH },
      to: { width: SIDEBAR_WIDTH + DRAWER_WIDTH },
    },
    animationDuration: '280ms',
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
