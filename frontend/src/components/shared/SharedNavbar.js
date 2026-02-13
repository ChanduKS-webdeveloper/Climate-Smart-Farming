import React, { useState } from 'react';
import { Sprout, ChevronDown, Menu, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';

const SharedNavbar = ({ onHomeClick }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginDropdownOpen, setLoginDropdownOpen] = useState(false);
  const [signupDropdownOpen, setSignupDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const { user, login } = useAuth();

  const handleRoleClick = async (role) => {
    setLoginDropdownOpen(false);
    setMobileMenuOpen(false);

    if (role === 'farmer') {
      if (user && user.role === 'farmer') {
        navigate('/farmer');
      } else {
        navigate('/farmer/login');
      }
      return;
    }

    if (role === 'researcher') {
      if (user && user.role === 'researcher') {
        navigate('/researcher');
      } else {
        navigate('/researcher/login');
      }
      return;
    }

    if (role === 'guest') {
      if (user && user.role === 'guest') {
        navigate('/guest');
        return;
      }
      try {
        const res = await login('guest', { email: '', password: '' });
        if (res && res.ok) {
          navigate('/guest');
        }
      } catch (err) {
        console.error('Guest login from navbar failed', err);
      }
    }
  };

  return (
    <nav className="fixed top-0 w-full bg-white/95 backdrop-blur-sm shadow-sm z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo/Brand with back arrow */}
          <div className="flex items-center">
            <button
              type="button"
              className="flex items-center space-x-2 cursor-pointer"
              onClick={onHomeClick}
            >
              <Sprout className="text-green-600" size={28} />
              <div className="hidden sm:flex flex-col leading-tight text-left">
                <span className="text-xs font-semibold text-gray-500">Akshaya Krishi</span>
                <span className="text-base font-semibold text-gray-800">ಅಕ್ಷಯ ಕೃಷಿ</span>
              </div>
            </button>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <button
              onClick={onHomeClick}
              className="text-gray-700 hover:text-green-600 transition-colors"
            >
              Home
            </button>
            <a href="#about" className="text-gray-700 hover:text-green-600 transition-colors">
              About
            </a>
            <a href="#features" className="text-gray-700 hover:text-green-600 transition-colors">
              Features
            </a>


            {/* Login Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setLoginDropdownOpen(!loginDropdownOpen);
                  setSignupDropdownOpen(false);
                }}
                className="flex items-center space-x-1 text-gray-700 hover:text-green-600 transition-colors"
              >
                <span>Login</span>
                <ChevronDown size={16} />
              </button>
              {loginDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 border border-gray-100">
                  <button
                    type="button"
                    onClick={() => handleRoleClick('farmer')}
                    className="w-full text-left px-4 py-2 text-gray-700 hover:bg-green-50"
                  >
                    Farmer
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRoleClick('researcher')}
                    className="w-full text-left px-4 py-2 text-gray-700 hover:bg-green-50"
                  >
                    Researcher
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRoleClick('guest')}
                    className="w-full text-left px-4 py-2 text-gray-700 hover:bg-green-50"
                  >
                    Guest
                  </button>
                </div>
              )}
            </div>

            {/* Signup Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setSignupDropdownOpen(!signupDropdownOpen);
                  setLoginDropdownOpen(false);
                }}
                className="flex items-center space-x-1 bg-green-600 text-white px-6 py-2 rounded-full hover:bg-green-700 transition-colors font-medium"
              >
                <span>Signup</span>
                <ChevronDown size={16} />
              </button>
              {signupDropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-lg shadow-lg py-2 border border-gray-100">
                  <button
                    type="button"
                    onClick={() => {
                      setSignupDropdownOpen(false);
                      setMobileMenuOpen(false);
                      navigate('/farmer/signup');
                    }}
                    className="w-full text-left px-4 py-2 text-gray-700 hover:bg-green-50"
                  >
                    Farmer Signup
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSignupDropdownOpen(false);
                      setMobileMenuOpen(false);
                      navigate('/researcher/signup');
                    }}
                    className="w-full text-left px-4 py-2 text-gray-700 hover:bg-green-50"
                  >
                    Researcher Signup
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-gray-700"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4">
            <div className="flex flex-col space-y-3">
              <button
                onClick={() => { onHomeClick(); setMobileMenuOpen(false); }}
                className="text-gray-700 hover:text-green-600 transition-colors text-left"
              >
                Home
              </button>
              <a href="#about" className="text-gray-700 hover:text-green-600 transition-colors">
                About
              </a>
              <a href="#features" className="text-gray-700 hover:text-green-600 transition-colors">
                Features
              </a>
              <button
                type="button"
                onClick={() => handleRoleClick('farmer')}
                className="text-left text-gray-700 hover:text-green-600 transition-colors"
              >
                Farmer
              </button>
              <button
                type="button"
                onClick={() => handleRoleClick('researcher')}
                className="text-left text-gray-700 hover:text-green-600 transition-colors"
              >
                Researcher
              </button>
              <button
                type="button"
                onClick={() => handleRoleClick('guest')}
                className="text-left text-gray-700 hover:text-green-600 transition-colors"
              >
                Guest
              </button>
              <button
                className="bg-green-600 text-white px-6 py-2 rounded-full hover:bg-green-700 transition-colors font-medium w-full"
                type="button"
                onClick={() => {
                  setSignupDropdownOpen(false);
                  setMobileMenuOpen(false);
                  navigate('/farmer/signup');
                }}
              >
                Farmer Signup
              </button>
              <button
                className="mt-2 bg-white text-green-700 border border-green-600 px-6 py-2 rounded-full hover:bg-green-50 transition-colors font-medium w-full"
                type="button"
                onClick={() => {
                  setSignupDropdownOpen(false);
                  setMobileMenuOpen(false);
                  navigate('/researcher/signup');
                }}
              >
                Researcher Signup
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default SharedNavbar;
