import React from 'react';
import { Sprout } from 'lucide-react';

const SharedFooter = () => {
  return (
    <footer className="bg-gradient-to-r from-green-900 to-emerald-900 text-white py-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <Sprout size={20} />
              <span className="text-lg font-semibold">ಅಕ್ಷಯ ಕೃಷಿ</span>
            </div>
            <p className="text-green-200 text-xs sm:text-sm">
              Climate intelligence for sustainable agriculture in Karnataka
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-1 text-sm">Contact</h3>
            <p className="text-green-200 text-xs sm:text-sm">
              CHANDU K.S<br />
              Student at DSATM
            </p>
          </div>
        </div>
        <div className="border-t border-green-700 pt-3 text-center">
          <p className="text-sm text-green-300">
            © 2025 Akshaya Krishi. Climate Change Affecting Global Food Security – Karnataka Focus
          </p>
          <p className="text-xs text-green-400 mt-2">
            AI-Powered Dashboard for Sustainable Agriculture
          </p>
        </div>
      </div>
    </footer>
  );
};

export default SharedFooter;
