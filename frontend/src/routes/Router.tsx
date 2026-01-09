import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom';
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

type JwtPayload = {
  exp: number;
};

const isTokenValid = (): boolean => {
  const token = localStorage.getItem('token');

  if (!token && token === 'undefined') return false;

  try {
    const { exp } = jwtDecode<JwtPayload>(token);
    return exp * 1000 > Date.now();
  } catch (err) {
    console.log(err);
    return false;
  }
};

function ProtectedLayout() {
  const [filtersVisible, setFiltersVisible] = useState(false);

  return (
    <View style={{ flex: 1 }}>
      <Header />

      <View style={{ flex: 1, flexDirection: 'row' }}>
        <Sidebar filtersVisible={filtersVisible} setFiltersVisible={setFiltersVisible} />
        <View style={{ flex: 1, zIndex: 0 }}>
          <Outlet />
        </View>
      </View>
    </View>
  );
}

function NavbarLayout(queries: string[][]) {
  return (
    <View style={{ flex: 1 }}>
      <Navbar queries={queries} />
      <Outlet />
    </View>
  );
}

function ProtectedRoutes({ children }: any) {
  const logout = useLogout();
  const valid = isTokenValid();

  useEffect(() => {
    if (!valid) {
      logout();
    }
  }, [valid, logout]);

  if (!valid) return null;

  return children;
}

export default function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          element={
            <ProtectedRoutes>
              <ProtectedLayout />
            </ProtectedRoutes>
          }
        >
          <Route path="/" element={<Cars />} />
          <Route path="/cars" element={<Cars />} />
          <Route element={<NavbarLayout queries={[['cars'], ['car']]} />}>
            <Route path="/cars/:car_id" element={<Car />} />
          </Route>
          <Route path="/bookings" element={<Bookings />} />
          <Route path="/liked" element={<Liked />} />
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </BrowserRouter>
  );
}
