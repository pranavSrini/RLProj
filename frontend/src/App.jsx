import { Routes, Route, Link } from 'react-router-dom';
import CustomerList from './components/CustomerList';
import CustomerDetail from './components/CustomerDetail';
import Dashboard from './components/Dashboard';
import Statistics from './components/Statistics';
import NotFound from './components/NotFound';
import './App.css';

function App() {
  return (
    <div className="app">
      <nav className="nav">
        <Link to="/dashboard" className="nav-brand">Customer & Address Manager</Link>
        <div className="nav-links">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/customers">Customers</Link>
        </div>
      </nav>
      <main className="main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/customers" element={<CustomerList />} />
          <Route path="/customers/:id" element={<CustomerDetail />} />
          <Route path="/statistics" element={<Statistics />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
