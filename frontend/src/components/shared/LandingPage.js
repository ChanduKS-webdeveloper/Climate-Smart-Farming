import React, { useState } from 'react';
import { 
  CloudRain,
  Droplets,
  ChevronDown,
  Satellite,
  Brain,
  Shield,
  Database
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const LandingPage = ({ onLogin, onSignup, authError }) => {
  const navigate = useNavigate();
  const features = [
    { 
      label: 'Climate Intelligence', 
      icon: CloudRain, 
      color: 'from-blue-500 to-blue-600',
      description: 'Real-time weather monitoring and climate analysis for informed decision-making'
    },
    { 
      label: 'AI-Powered Predictions', 
      icon: Brain, 
      color: 'from-purple-500 to-purple-600',
      description: 'Machine learning models for crop yield forecasting and risk assessment'
    },
    { 
      label: 'Satellite Monitoring', 
      icon: Satellite, 
      color: 'from-green-500 to-green-600',
      description: 'NDVI vegetation index and remote sensing for crop health tracking'
    },
    { 
      label: 'Risk Management', 
      icon: Shield, 
      color: 'from-red-500 to-red-600',
      description: 'Comprehensive risk assessment and early warning systems for farmers'
    },
    { 
      label: 'Water Optimization', 
      icon: Droplets, 
      color: 'from-cyan-500 to-cyan-600',
      description: 'Smart irrigation scheduling and water resource management tools'
    },
    { 
      label: 'Data-Driven Advisory', 
      icon: Database, 
      color: 'from-orange-500 to-orange-600',
      description: 'Personalized crop recommendations and climate-resilient strategies'
    }
  ];

  const scrollToFeatures = () => {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToLoginSection = () => {
    document.getElementById('farmer-login')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section 
        id="home"
        className="relative min-h-screen flex items-center justify-center pt-16 hero-bg-animated"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url('https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=1920&q=80')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed'
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
          {/* Main Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white mb-6 animate-fade-in">
            ಅಕ್ಷಯ ಕೃಷಿ
          </h1>
          
          {/* Tagline */}
          <p className="text-xl sm:text-2xl lg:text-3xl text-yellow-100 mb-8 animate-slide-up max-w-4xl mx-auto leading-relaxed">
            ಶಾಶ್ವತ ಇಳುವರಿ, ಸುಸ್ಥಿರ ಭವಿಷ್ಯ — ಕರ್ನಾಟಕದ ಭೂಮಿಗೆ ಹವಾಮಾನ ಜಾಣ್ಮೆ
          </p>

          <p className="text-lg sm:text-xl text-green-100 mb-12 animate-slide-up max-w-3xl mx-auto">
            Sustainable Yield, Resilient Future — Climate Intelligence for Karnataka's Land
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-slide-up">
            <button 
              onClick={scrollToFeatures}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-full text-base font-semibold shadow-lg transform hover:scale-105 transition-all duration-200 w-56"
            >
              Explore Features
            </button>
            <button
              type="button"
              onClick={scrollToLoginSection}
              className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 px-6 py-3 rounded-full text-base font-semibold shadow-lg transform hover:scale-105 transition-all duration-200 w-56 text-center"
            >
              Get Started
            </button>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <ChevronDown className="text-white" size={32} />
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 bg-gradient-to-br from-green-50 via-yellow-50 to-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-gray-800 mb-4">
              Key Features
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Comprehensive climate-smart agriculture solutions powered by AI
            </p>
          </div>

          {/* Feature Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map(({ label, icon: Icon, color, description }, index) => (
              <div 
                key={index}
                className="bg-white rounded-md shadow hover:shadow-md transition-all duration-300 overflow-hidden group"
              >
                <div className={`h-1 bg-gradient-to-r ${color}`}></div>
                <div className="p-4">
                  <div className={`w-10 h-10 rounded-md bg-gradient-to-r ${color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="text-white" size={24} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    {label}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-800 mb-6">
                About Akshaya Krishi
              </h2>
              <p className="text-lg text-gray-600 mb-4">
                A comprehensive climate intelligence platform designed specifically for Karnataka's agricultural landscape.
              </p>
              <p className="text-lg text-gray-600 mb-4">
                We combine real-time weather data, satellite imagery, and AI-powered analytics to help farmers make informed decisions and build climate resilience.
              </p>
              <div className="grid grid-cols-2 gap-4 mt-8">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-3xl font-bold text-green-600">8+</div>
                  <div className="text-sm text-gray-600">Smart Modules</div>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <div className="text-3xl font-bold text-yellow-600">24/7</div>
                  <div className="text-sm text-gray-600">Monitoring</div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <img 
                  src="https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&q=80" 
                  alt="Farmer in field"
                  className="rounded-lg shadow-md w-full h-48 object-cover"
                />
                <img 
                  src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&q=80" 
                  alt="Rice paddy field"
                  className="rounded-lg shadow-md w-full h-64 object-cover"
                />
              </div>
              <div className="space-y-4 mt-8">
                <img 
                  src="https://images.unsplash.com/photo-1560493676-04071c5f467b?w=400&q=80" 
                  alt="Green crops"
                  className="rounded-lg shadow-md w-full h-64 object-cover"
                />
                <img 
                  src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=400&q=80" 
                  alt="Agricultural landscape"
                  className="rounded-lg shadow-md w-full h-48 object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Login & Role Selection Section */}
      <section id="farmer-login" className="py-20 bg-gradient-to-br from-green-50 via-emerald-50 to-yellow-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-3">Login & Get Started</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Choose how you want to explore ಅಕ್ಷಯ ಕೃಷಿ – as a Farmer, Researcher, or Guest.
            </p>
            {authError && (
              <p className="mt-4 text-sm text-red-600 bg-red-50 inline-block px-4 py-2 rounded-full">
                {authError}
              </p>
            )}
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Farmer */}
            <RoleCard
              id="farmer-login"
              title="Farmer"
              subtitle="Personalized climate intelligence for your district and crops."
              accent="from-green-500 to-green-600"
              onLoginClick={() => navigate('/farmer/login')}
              onSignupClick={() => navigate('/farmer/signup')}
            />

            {/* Researcher */}
            <RoleCard
              id="researcher-login"
              title="Researcher"
              subtitle="Advanced analytics, multi-year NDVI, and composite risk indices."
              accent="from-blue-500 to-indigo-600"
              onLoginClick={() => navigate('/researcher/login')}
              onSignupClick={() => navigate('/researcher/signup')}
            />

            {/* Guest */}
            <GuestRoleCard
              id="guest-login"
              title="Guest Access"
              subtitle="Explore climate and NDVI overviews without creating an account."
              accent="from-yellow-400 to-orange-500"
              onContinue={async () => {
                if (!onLogin) return;
                const res = await onLogin('guest', { email: '', password: '' });
                if (res && res.ok) navigate('/guest');
              }}
            />
          </div>
        </div>
      </section>
    </div>
  );
};

const RoleCard = ({ id, title, subtitle, accent, onLoginClick, onSignupClick }) => {
  return (
    <div
      id={id}
      className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300 border border-green-100"
    >
      <div className={`h-1.5 bg-gradient-to-r ${accent}`} />
      <div className="p-6 space-y-4">
        <div>
          <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
          <p className="text-sm text-gray-600 mt-1">{subtitle}</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 mt-2">
          <button
            type="button"
            onClick={onLoginClick}
            className="flex-1 inline-flex justify-center items-center px-4 py-2 rounded-full text-sm font-semibold bg-green-600 text-white hover:bg-green-700 transition-colors"
          >
            Login
          </button>
          {onSignupClick && (
            <button
              type="button"
              onClick={onSignupClick}
              className="flex-1 inline-flex justify-center items-center px-4 py-2 rounded-full text-sm font-semibold border border-green-600 text-green-700 hover:bg-green-50 transition-colors"
            >
              Signup
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const GuestRoleCard = ({ id, title, subtitle, accent, onContinue }) => {
  return (
    <div
      id={id}
      className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300 border border-yellow-100"
    >
      <div className={`h-1.5 bg-gradient-to-r ${accent}`} />
      <div className="p-6 space-y-4">
        <div>
          <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
          <p className="text-sm text-gray-600 mt-1">{subtitle}</p>
        </div>
        <p className="text-xs text-gray-500">
          No signup required. You’ll see high-level climate and vegetation overviews only.
        </p>
        <button
          type="button"
          onClick={onContinue}
          className="w-full inline-flex justify-center items-center px-4 py-2 rounded-full text-sm font-semibold bg-yellow-500 text-gray-900 hover:bg-yellow-600 transition-colors mt-2"
        >
          Continue as Guest
        </button>
      </div>
    </div>
  );
};

export default LandingPage;
