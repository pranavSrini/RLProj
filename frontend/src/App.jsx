import { Routes, Route, Link } from 'react-router-dom';
import CustomerList from './components/CustomerList';
import CustomerDetail from './components/CustomerDetail';
import './App.css';

function App() {
  return (
    <div className="app">
      <nav className="nav">
        <Link to="/customers" className="nav-brand">Customer & Address Manager</Link>
      </nav>
      <main className="main">
        <Routes>
          <Route path="/" element={<CustomerList />} />
          <Route path="/customers" element={<CustomerList />} />
          <Route path="/customers/:id" element={<CustomerDetail />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
