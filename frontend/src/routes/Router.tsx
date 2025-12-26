import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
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

function ProtectedLayout() {
  return (
    <View style={{ flex: 1 }}>
      <Header />
      <View style={{ flex: 1, flexDirection: 'row' }}>
        <Sidebar />
        <View style={{ flex: 1 }}>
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

const isLoggedIn = () => {
  const token = localStorage.getItem('token');
  return !!token && token != 'undefined';
};

function ProtectedRoutes({ children }: any) {
  if (!isLoggedIn()) {
    return <Navigate to="/login" />;
  }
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
