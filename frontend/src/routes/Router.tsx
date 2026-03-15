import { BrowserRouter, Navigate, Outlet, Route, Routes, useOutletContext } from 'react-router-dom';
import Login from '../screens/Login';
import Register from '../screens/Register';
import { View } from 'react-native';
import Cars from '../screens/Cars';
import Header from '../components/Header/Header';
import Sidebar from '../components/Sidebar/Sidebar';
import Liked from '../screens/Liked';
import Car from '../screens/Car';
import Navbar from '../components/Navbar';
import Bookings from '../screens/Bookings';
import { useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import useLogout from '../hooks/Logout';
import useAccount from '../hooks/Account';
import AdminCars from '../screens/admin/Cars';
import AdminUsers from '../screens/admin/Users';
import Settings from '../screens/Settings';
import AdminCar from '../screens/admin/Car';
import AdminUser from '../screens/admin/User';
import Profile from '../screens/Profile';
import ResetPassword from '../screens/ResetPassword';
import Booking from '../screens/Booking';
import Cards from '../screens/Cards';
import Preferences from '../screens/Preferences';

type JwtPayload = {
  exp: number;
};

const isTokenValid = (): boolean => {
  const token = localStorage.getItem('token');

  if (!token || token === 'undefined') return false;

  try {
    const { exp } = jwtDecode<JwtPayload>(token);
    return exp * 1000 > Date.now();
  } catch (err) {
    console.log(err);
    return false;
  }
};

function AppLayout({
  hideFilters = false,
  hideHeader = false,
  hideSidebar = false,
}: {
  hideFilters?: boolean;
  hideHeader?: boolean;
  hideSidebar?: boolean;
}) {
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [contentWidth, setContentWidth] = useState(0);
  const [filters, setFilters] = useState<any>({});
  const parentContext = useOutletContext<any>();

  return (
    <View style={{ flex: 1 }}>
      {!hideHeader && <Header />}

      <View style={{ flex: 1, flexDirection: 'row' }}>
        {!hideSidebar && (
          <Sidebar
            hideFilters={hideFilters}
            filtersVisible={filtersVisible}
            setFiltersVisible={setFiltersVisible}
            filters={filters}
            setFilters={setFilters}
          />
        )}

        <View
          style={{ flex: 1, padding: 10 }}
          onLayout={(e: any) => {
            setContentWidth(e.nativeEvent.layout.width);
          }}
        >
          <Outlet context={{ ...parentContext, contentWidth, filters }} />
        </View>
      </View>
    </View>
  );
}

function NavbarLayout({
  queries,
  showSearch,
  showViewMode,
}: {
  queries: string[][];
  showSearch?: boolean;
  showViewMode?: boolean;
}) {
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<boolean>(true);
  const [_showViewMode, setShowViewMode] = useState(showViewMode);

  useEffect(() => {
    setShowViewMode(showViewMode);
  }, [showViewMode]);

  return (
    <View style={{ flex: 1 }}>
      <Navbar
        queries={queries}
        showSearch={!!showSearch}
        search={search}
        onSearch={setSearch}
        showViewMode={_showViewMode}
        viewMode={viewMode}
        setViewMode={setViewMode}
      />
      <Outlet context={{ search, setSearch, viewMode, setViewMode, setShowViewMode }} />
    </View>
  );
}

function AuthGuard() {
  const logout = useLogout();
  const valid = isTokenValid();

  useEffect(() => {
    if (!valid) logout();
  }, [valid, logout]);

  if (!valid) return null;
  return <Outlet />;
}

function RoleGuard({ allowedRoles }: { allowedRoles: ('admin' | 'client')[] }) {
  const account = useAccount();
  const logout = useLogout();

  if (!account) return null;

  if (!account.role) {
    logout();
    return null;
  }
  if (!allowedRoles.includes(account.role)) {
    return <Navigate to={'/'} replace />;
  }

  return <Outlet />;
}

export default function Router() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ===== Public ===== */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* ===== Protected App ===== */}
        <Route element={<AuthGuard />}>
          <Route element={<AppLayout />}>
            {/* Client + Admin */}
            <Route path="/" element={<Cars />} />
            <Route path="/cars" element={<Cars />} />
            <Route path="/liked" element={<Liked />} />
          </Route>
          <Route element={<AppLayout hideFilters={true} />}>
            <Route path="/bookings" element={<Bookings />} />
            <Route element={<NavbarLayout queries={[['bookings']]} />}>
              <Route path="/bookings/:booking_id" element={<Booking />} />
            </Route>

            <Route element={<NavbarLayout queries={[['cars'], ['car']]} />}>
              <Route path="/cars/:car_id" element={<Car />} />
            </Route>

            <Route path="/settings" element={<Settings />} />
            <Route element={<NavbarLayout queries={[['account']]} showViewMode={true} />}>
              <Route path="/settings/profile" element={<Profile />} />
            </Route>
            <Route element={<NavbarLayout queries={[['account']]} />}>
              <Route path="/settings/password-reset" element={<ResetPassword />} />
            </Route>
            <Route element={<NavbarLayout queries={[['preferences']]} />}>
              <Route path="/settings/preferences" element={<Preferences />} />
            </Route>
            <Route element={<NavbarLayout queries={[['cards']]} />}>
              <Route path="/settings/cards" element={<Cards />} />
            </Route>

            {/* ===== Admin ===== */}
            <Route element={<RoleGuard allowedRoles={['admin']} />}>
              <Route
                element={
                  <NavbarLayout
                    queries={[['admin'], ['cars']]}
                    showSearch={true}
                    showViewMode={false}
                  />
                }
              >
                <Route
                  element={<AppLayout hideFilters={true} hideHeader={true} hideSidebar={true} />}
                >
                  <Route path="/admin/cars" element={<AdminCars />} />
                </Route>
              </Route>
              <Route element={<NavbarLayout queries={[['admin'], ['car']]} showViewMode={true} />}>
                <Route
                  element={<AppLayout hideFilters={true} hideHeader={true} hideSidebar={true} />}
                >
                  <Route path="/admin/cars/:car_id" element={<AdminCar />} />
                </Route>
              </Route>
              <Route
                element={
                  <NavbarLayout
                    queries={[['admin'], ['users']]}
                    showSearch={true}
                    showViewMode={false}
                  />
                }
              >
                <Route path="/admin/users" element={<AdminUsers />} />
              </Route>
              <Route element={<NavbarLayout queries={[['admin'], ['user']]} showViewMode={true} />}>
                <Route
                  element={<AppLayout hideFilters={true} hideHeader={true} hideSidebar={true} />}
                >
                  <Route path="/admin/users/:user_id" element={<AdminUser />} />
                </Route>
              </Route>
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
