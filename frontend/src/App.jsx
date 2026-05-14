import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import UserDashboard from './pages/UserDashboard';
import GuideDashboard from './pages/GuideDashboard';
import PackageCatalog from './pages/PackageCatalog';
import PackageDetails from './pages/PackageDetails';
import CustomPackageBuilder from './pages/CustomPackageBuilder';
import BookingFlow from './pages/BookingFlow';
import CustomBookingFlow from './pages/CustomBookingFlow';
import PaymentSuccess from './pages/PaymentSuccess';
import Contact from './pages/Contact';
import About from './pages/About';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';

const Chatbot = lazy(() => import('./components/Chatbot'));

function App() {
  return (
    <div className="flex flex-col min-h-screen">
      <ScrollToTop />
      <Navbar />
      <main className="flex-grow">
        <Routes>
          <Route path="/payment-success/*" element={<PaymentSuccess />} />
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/user-dashboard" element={<UserDashboard />} />
          <Route path="/guide-dashboard" element={<GuideDashboard />} />
          <Route path="/packagecatalog" element={<PackageCatalog />} />
          <Route path="/packagecatalog/:id" element={<PackageDetails />} />
          <Route path="/custom-package" element={<CustomPackageBuilder />} />
          <Route path="/book/:packageId" element={<BookingFlow />} />
          <Route path="/custom-booking/:inquiryId" element={<CustomBookingFlow />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </main>
      <Footer />
      <Suspense fallback={<div>Loading...</div>}>
        <Chatbot />
      </Suspense>
    </div>
  );
}

export default App;
