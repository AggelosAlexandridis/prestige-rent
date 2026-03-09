import EStyleSheet from 'react-native-extended-stylesheet';
import { View } from 'react-native';
import { useNavigate } from 'react-router-dom';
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
import useLogout from '../../hooks/Logout';

const SIDEBAR_WIDTH = 80;
const DRAWER_WIDTH = 300;

interface Props {
  hideFilters: boolean;
  filtersVisible: boolean;
  setFiltersVisible: (filtersVisible: boolean) => void;
  filters: any;
  setFilters: (filters: any) => void;
}

export default function Sidebar(props: Props) {
  const navigate = useNavigate();
  const logout = useLogout();

  const notificationsData = [];

  return (
    <View style={[styles.wrapper, props.filtersVisible && { width: SIDEBAR_WIDTH + DRAWER_WIDTH }]}>
      <View style={styles.container}>
        <View style={styles.section}>
          {/*{account?.role === 'admin' && (*/}
          {/*  <SidebarButton uri={AdminIcon} onPress={() => navigate('admin/cars')} />*/}
          {/*)}*/}
          <SidebarButton label={'cars'} uri={CarIcon} onPress={() => navigate('cars')} />
          <SidebarButton
            label={'bookings'}
            uri={CalendarIcon}
            onPress={() => navigate('bookings')}
          />
          <SidebarButton label={'liked'} uri={LikeIcon} onPress={() => navigate('liked')} />
          {!props.hideFilters && (
            <SidebarButton
              label={'filters'}
              isSelected={props.filtersVisible}
              uri={FilterIcon}
              onPress={() => props.setFiltersVisible(!props.filtersVisible)}
            />
          )}
        </View>
        <View style={styles.section}>
          <SidebarButton
            label={'notifications'}
            uri={notificationsData?.length > 0 ? NotificationsIcon : NotificationsEmptyIcon}
            onPress={() => {}}
          />
          <SidebarButton
            label={'settings'}
            uri={SettingsIcon}
            onPress={() => {
              navigate('settings');
              props.setFiltersVisible(false);
            }}
          />
          <SidebarButton
            label={'logout'}
            uri={LogoutIcon}
            hideSelected={true}
            onPress={() => logout()}
          />
        </View>
      </View>
      {props.filtersVisible && (
        <FilterDrawer filters={props.filters} setFilters={props.setFilters} />
      )}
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
