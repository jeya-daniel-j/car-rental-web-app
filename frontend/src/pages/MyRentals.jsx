import { useState, useEffect } from 'react';
import axios from 'axios';
import './MyRentals.css';

const MyRentals = () => {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRentals();
  }, []);

  const fetchRentals = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/rentals/my-requests');
      setRentals(data);
    } catch (error) {
      console.error('Error fetching rentals:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'green';
      case 'pending': return 'orange';
      case 'rejected': return 'red';
      case 'completed': return 'blue';
      default: return 'gray';
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="my-rentals-page">
      <h1>My Rental Requests</h1>

      {rentals.length === 0 ? (
        <p className="no-rentals">No rental requests yet</p>
      ) : (
        <div className="rentals-list">
          {rentals.map((rental) => (
            <div key={rental._id} className="rental-card">
              <div className="rental-header">
                <h3>{rental.car.model}</h3>
                <span 
                  className="status-badge" 
                  style={{ backgroundColor: getStatusColor(rental.status) }}
                >
                  {rental.status}
                </span>
              </div>

              <div className="rental-details">
                <div className="detail-row">
                  <span>Car Type:</span>
                  <strong>{rental.car.carType}</strong>
                </div>

                <div className="detail-row">
                  <span>Start Date:</span>
                  <strong>{new Date(rental.startDate).toLocaleDateString()}</strong>
                </div>

                <div className="detail-row">
                  <span>End Date:</span>
                  <strong>{new Date(rental.endDate).toLocaleDateString()}</strong>
                </div>

                <div className="detail-row">
                  <span>Total Price:</span>
                  <strong>₹{rental.totalPrice}</strong>
                </div>

                <div className="detail-row">
                  <span>Owner:</span>
                  <strong>{rental.owner.name}</strong>
                </div>

                <div className="detail-row">
                  <span>Contact:</span>
                  <strong>{rental.owner.phone}</strong>
                </div>

                {rental.message && (
                  <div className="message-box">
                    <p><strong>Your Message:</strong></p>
                    <p>{rental.message}</p>
                  </div>
                )}
              </div>

              <div className="rental-footer">
                <small>Requested on: {new Date(rental.createdAt).toLocaleDateString()}</small>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyRentals;