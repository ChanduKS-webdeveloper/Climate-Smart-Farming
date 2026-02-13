import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import SharedNavbar from '../components/shared/SharedNavbar';
import SharedFooter from '../components/shared/SharedFooter';

const MainLayout = () => {
  const navigate = useNavigate();

  const handleHomeClick = () => {
    // Force navigation to home and scroll to top
    window.location.href = '/';
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <SharedNavbar onHomeClick={handleHomeClick} />
      <main className="flex-grow-1 pt-16" id="main-content">
        <div className="container-fluid py-4">
          <Outlet />
        </div>
      </main>
      <SharedFooter />
    </div>
  );
};

export default MainLayout;
