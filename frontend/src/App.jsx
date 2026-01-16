import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import CarList from './pages/CarList';
import CarDetails from './pages/CarDetails';
import AddCar from './pages/AddCar';
import MyListings from './pages/MyListings';
import MyRentals from './pages/MyRentals';
import PrivateRoute from './components/PrivateRoute';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/cars" element={<CarList />} />
              <Route path="/cars/:id" element={<CarDetails />} />
              
              {/* Protected Routes */}
              <Route path="/add-car" element={
                <PrivateRoute>
                  <AddCar />
                </PrivateRoute>
              } />
              <Route path="/my-listings" element={
                <PrivateRoute>
                  <MyListings />
                </PrivateRoute>
              } />
              <Route path="/my-rentals" element={
                <PrivateRoute>
                  <MyRentals />
                </PrivateRoute>
              } />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;