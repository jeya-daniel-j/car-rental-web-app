import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AddCar.css';

const AddCar = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    carType: '',
    model: '',
    manufacturingYear: '',
    description: '',
    pricePerDay: ''
  });
  
  const [files, setFiles] = useState({
    rcBook: null,
    insurance: null,
    carBills: null,
    front: null,
    back: null,
    top: null,
    leftSide: null,
    rightSide: null
  });

  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setFiles({ ...files, [e.target.name]: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validate all files
    const requiredFiles = ['rcBook', 'insurance', 'carBills', 'front', 'back', 'top', 'leftSide', 'rightSide'];
    for (let field of requiredFiles) {
      if (!files[field]) {
        setError(`Please upload ${field}`);
        return;
      }
    }

    const data = new FormData();
    
    // Append form data
    Object.keys(formData).forEach(key => {
      data.append(key, formData[key]);
    });

    // Append files
    Object.keys(files).forEach(key => {
      if (files[key]) {
        data.append(key, files[key]);
      }
    });

    try {
      await axios.post('http://localhost:5000/api/cars', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      alert('Car listed successfully!');
      navigate('/my-listings');
    } catch (error) {
      setError(error.response?.data?.message || 'Error listing car');
    }
  };

  return (
    <div className="add-car-page">
      <h1>List Your Car</h1>
      
      <form className="add-car-form" onSubmit={handleSubmit}>
        {error && <div className="error-message">{error}</div>}

        <h3>Car Details</h3>
        
        <select
          name="carType"
          value={formData.carType}
          onChange={handleChange}
          required
        >
          <option value="">Select Car Type</option>
          <option value="Hatchback">Hatchback</option>
          <option value="Sedan">Sedan</option>
          <option value="SUV & Crossover">SUV & Crossover</option>
          <option value="MUV">MUV</option>
        </select>

        <input
          type="text"
          name="model"
          placeholder="Car Model (e.g., Honda City)"
          value={formData.model}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="manufacturingYear"
          placeholder="Manufacturing Year"
          value={formData.manufacturingYear}
          onChange={handleChange}
          min="1990"
          max={new Date().getFullYear()}
          required
        />

        <input
          type="number"
          name="pricePerDay"
          placeholder="Price per Day (₹)"
          value={formData.pricePerDay}
          onChange={handleChange}
          min="0"
          required
        />

        <textarea
          name="description"
          placeholder="Description & Conditions"
          value={formData.description}
          onChange={handleChange}
          rows="4"
        />

        <h3>Upload Documents</h3>

        <label>
          RC Book (PDF/Image):
          <input type="file" name="rcBook" onChange={handleFileChange} required />
        </label>

        <label>
          Insurance (PDF/Image):
          <input type="file" name="insurance" onChange={handleFileChange} required />
        </label>

        <label>
          Car Bills (PDF/Image):
          <input type="file" name="carBills" onChange={handleFileChange} required />
        </label>

        <h3>Upload Car Images (All Required)</h3>

        <label>
          Front View:
          <input type="file" name="front" onChange={handleFileChange} accept="image/*" required />
        </label>

        <label>
          Back View:
          <input type="file" name="back" onChange={handleFileChange} accept="image/*" required />
        </label>

        <label>
          Top View:
          <input type="file" name="top" onChange={handleFileChange} accept="image/*" required />
        </label>

        <label>
          Left Side:
          <input type="file" name="leftSide" onChange={handleFileChange} accept="image/*" required />
        </label>

        <label>
          Right Side:
          <input type="file" name="rightSide" onChange={handleFileChange} accept="image/*" required />
        </label>

        <button type="submit" className="btn-submit">List Car</button>
      </form>
    </div>
  );
};

export default AddCar;
