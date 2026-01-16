import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import './CarDetails.css';

const CarDetails = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rentalData, setRentalData] = useState({
    startDate: '',
    endDate: '',
    message: ''
  });
  const [showRentalForm, setShowRentalForm] = useState(false);

  useEffect(() => {
    fetchCarDetails();
  }, [id]);

  const fetchCarDetails = async () => {
    try {
      const { data } = await axios.get(`http://localhost:5000/api/cars/${id}`);
      setCar(data);
    } catch (error) {
      console.error('Error fetching car details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRentalSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      await axios.post('http://localhost:5000/api/rentals', {
        carId: car._id,
        ...rentalData
      });
      
      alert('Rental request sent successfully!');
      setShowRentalForm(false);
      setRentalData({ startDate: '', endDate: '', message: '' });
    } catch (error) {
      alert('Error sending rental request: ' + error.response?.data?.message);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!car) return <div>Car not found</div>;

  return (
    <div className="car-details-page">
      <div className="car-images">
        <div className="main-image">
          <img src={`http://localhost:5000/${car.images.front}`} alt="Front view" />
        </div>
        <div className="image-gallery">
          <img src={`http://localhost:5000/${car.images.back}`} alt="Back" />
          <img src={`http://localhost:5000/${car.images.leftSide}`} alt="Left" />
          <img src={`http://localhost:5000/${car.images.rightSide}`} alt="Right" />
          <img src={`http://localhost:5000/${car.images.top}`} alt="Top" />
        </div>
      </div>

      <div className="car-details">
        <h1>{car.model}</h1>
        <div className="detail-row">
          <span>Type:</span> <strong>{car.carType}</strong>
        </div>
        <div className="detail-row">
          <span>Year:</span> <strong>{car.manufacturingYear}</strong>
        </div>
        <div className="detail-row">
          <span>Price:</span> <strong>₹{car.pricePerDay}/day</strong>
        </div>
        <div className="detail-row">
          <span>Description:</span>
          <p>{car.description}</p>
        </div>

        <h3>Owner Details</h3>
        <div className="owner-info">
          <p><strong>Name:</strong> {car.owner.name}</p>
          <p><strong>Email:</strong> {car.owner.email}</p>
          <p><strong>Phone:</strong> {car.owner.phone}</p>
        </div>

        {user && user._id !== car.owner._id && (
          <button 
            className="btn-rent"
            onClick={() => setShowRentalForm(!showRentalForm)}
          >
            {showRentalForm ? 'Cancel' : 'Request Rental'}
          </button>
        )}

        {showRentalForm && (
          <form className="rental-form" onSubmit={handleRentalSubmit}>
            <h3>Rental Request</h3>
            <input
              type="date"
              value={rentalData.startDate}
              onChange={(e) => setRentalData({...rentalData, startDate: e.target.value})}
              required
            />
            <input
              type="date"
              value={rentalData.endDate}
              onChange={(e) => setRentalData({...rentalData, endDate: e.target.value})}
              required
            />
            <textarea
              placeholder="Message to owner (optional)"
              value={rentalData.message}
              onChange={(e) => setRentalData({...rentalData, message: e.target.value})}
              rows="4"
            />
            <button type="submit" className="btn-submit">Send Request</button>
          </form>
        )}
      </div>
    </div>
  );
};

export default CarDetails;