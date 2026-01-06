import React from 'react';
import './App.css';
import LandingPage from './landingpage/LandingPage';
import { Routes, Route, Navigate } from 'react-router-dom';
import InsuranceRoutes from './Routes/DropdownRoutes';

function App(): React.ReactElement {
  return (
    <>
      <Routes>
        {/* Your home or main landing page */}
        <Route path="/" element={<LandingPage />} />
        
        {/* All insurance-related routes */}
        <Route path="/insurance/*" element={<InsuranceRoutes />} />
        
        {/* Catch-all route for unmatched paths */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
