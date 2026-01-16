import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
  return (
    <div className="home">
      <section className="hero">
        <h1>Find Your Perfect Ride</h1>
        <p>Rent cars from trusted owners in your area</p>
        <Link to="/cars" className="btn-primary">Browse Cars</Link>
      </section>

      <section className="features">
        <div className="feature-card">
          <h3>🔍 Easy Search</h3>
          <p>Find the perfect car by type, model, and price</p>
        </div>
        <div className="feature-card">
          <h3>✅ Verified Owners</h3>
          <p>All car owners are verified with documents</p>
        </div>
        <div className="feature-card">
          <h3>💰 Best Prices</h3>
          <p>Competitive pricing and flexible rental options</p>
        </div>
      </section>
    </div>
  );
};

export default Home;
