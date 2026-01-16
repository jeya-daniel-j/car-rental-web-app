import { useState, useEffect } from 'react';
import axios from 'axios';
import './MyListings.css';

const MyListings = () => {
  const [cars, setCars] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [carsRes, rentalsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/cars/owner/my-listings'),
        axios.get('http://localhost:5000/api/rentals/my-bookings')
      ]);
      
      setCars(carsRes.data);
      setRentals(rentalsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (rentalId, status) => {
    try {
      await axios.put(`http://localhost:5000/api/rentals/${rentalId}/status`, { status });
      fetchData(); // Refresh data
      alert('Status updated successfully');
    } catch (error) {
      alert('Error updating status');
    }
  };

  const handleDeleteCar = async (carId) => {
    if (window.confirm('Are you sure you want to delete this listing?')) {
      try {
        await axios.delete(`http://localhost:5000/api/cars/${carId}`);
        fetchData();
        alert('Car deleted successfully');
      } catch (error) {
        alert('Error deleting car');
      }
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="my-listings-page">
      <h1>My Car Listings</h1>

      <div className="car-list">
        {cars.length === 0 ? (
          <p>No cars listed yet</p>
        ) : (
          cars.map((car) => (
            <div key={car._id} className="listing-card">
              <img src={`http://localhost:5000/${car.images.front}`} alt={car.model} />
              <div className="listing-info">
                <h3>{car.model}</h3>
                <p>{car.carType} • {car.manufacturingYear}</p>
                <p>₹{car.pricePerDay}/day</p>
                <button onClick={() => handleDeleteCar(car._id)} className="btn-delete">
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <h2>Rental Requests</h2>
      
      <div className="rental-requests">
        {rentals.length === 0 ? (
          <p>No rental requests yet</p>
        ) : (
          rentals.map((rental) => (
            <div key={rental._id} className="rental-card">
              <h3>{rental.car.model}</h3>
              <p><strong>Renter:</strong> {rental.renter.name}</p>
              <p><strong>Phone:</strong> {rental.renter.phone}</p>
              <p><strong>Dates:</strong> {new Date(rental.startDate).toLocaleDateString()} - {new Date(rental.endDate).toLocaleDateString()}</p>
              <p><strong>Total:</strong> ₹{rental.totalPrice}</p>
              <p><strong>Status:</strong> {rental.status}</p>
              
              {rental.status === 'pending' && (
                <div className="rental-actions">
                  <button 
                    onClick={() => handleStatusUpdate(rental._id, 'approved')}
                    className="btn-approve"
                  >
                    Approve
                  </button>
                  <button 
                    onClick={() => handleStatusUpdate(rental._id, 'rejected')}
                    className="btn-reject"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MyListings;