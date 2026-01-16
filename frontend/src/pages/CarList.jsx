import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './CarList.css';

const CarList = () => {
  const [cars, setCars] = useState([]);
  const [filters, setFilters] = useState({
    carType: '',
    search: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCars();
  }, [filters]);

  const fetchCars = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.carType) params.append('carType', filters.carType);
      if (filters.search) params.append('search', filters.search);
      
      const { data } = await axios.get(`http://localhost:5000/api/cars?${params}`);
      setCars(data);
    } catch (error) {
      console.error('Error fetching cars:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  if (loading) return <div className="loading">Loading cars...</div>;

  return (
    <div className="car-list-page">
      <h1>Browse Available Cars</h1>

      <div className="filters">
        <input
          type="text"
          name="search"
          placeholder="Search by model..."
          value={filters.search}
          onChange={handleFilterChange}
          className="search-input"
        />

        <select
          name="carType"
          value={filters.carType}
          onChange={handleFilterChange}
          className="filter-select"
        >
          <option value="">All Types</option>
          <option value="Hatchback">Hatchback</option>
          <option value="Sedan">Sedan</option>
          <option value="SUV & Crossover">SUV & Crossover</option>
          <option value="MUV">MUV</option>
        </select>
      </div>

      <div className="car-grid">
        {cars.length === 0 ? (
          <p className="no-results">No cars found</p>
        ) : (
          cars.map((car) => (
            <div key={car._id} className="car-card">
              <img 
                src={`http://localhost:5000/${car.images.front}`} 
                alt={car.model}
                className="car-image"
              />
              <div className="car-info">
                <h3>{car.model}</h3>
                <p className="car-type">{car.carType}</p>
                <p className="car-year">{car.manufacturingYear}</p>
                <p className="car-price">₹{car.pricePerDay}/day</p>
                <Link to={`/cars/${car._id}`} className="btn-view">
                  View Details
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CarList;
