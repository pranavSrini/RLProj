import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="not-found">
      <h1>404</h1>
      <p>Page not found</p>
      <p className="not-found-hint">The page you're looking for doesn't exist.</p>
      <Link to="/customers" className="btn btn-primary">
        Go to Customers
      </Link>
    </div>
  );
}
