import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import Login from '../screens/Login';
import Register from '../screens/Register';
import { View } from 'react-native';
import Dashboard from '../screens/Dashboard';
import Cars from '../screens/Cars';
import Header from '../components/Header/Header';
import Navbar from '../components/Navbar/Navbar';
import Calendar from '../screens/Calendar';
import Liked from '../screens/Liked';

function ProtectedLayout() {
  return (
    <View style={{ flex: 1 }}>
      <Header />
      <View style={{ flex: 1, flexDirection: 'row' }}>
        <Navbar />
        <View style={{ flex: 1 }}>
          <Outlet />
        </View>
      </View>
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
          <Route path="/" element={<Dashboard />} />
          <Route path="/cars" element={<Cars />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/liked" element={<Liked />} />
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </BrowserRouter>
  );
}
