import React, { useState } from 'react';
import InventorySystem from './InventorySystem';
import POSSystem from './POSSystem';
import SalesHistory from './SalesHistory';
import { Package, ShoppingCart, FileText } from 'lucide-react';

function App() {
  const [currentPage, setCurrentPage] = useState('pos');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Bar */}
      <nav className="bg-white border-b-4 border-green-500 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3">
              <div className="bg-green-500 p-3 rounded-lg">
                <Package size={32} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Imbento System</h1>
                <p className="text-sm text-gray-500">Inventory & POS</p>
              </div>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => setCurrentPage('pos')}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
                  currentPage === 'pos'
                    ? 'bg-green-500 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <ShoppingCart size={20} />
                Point of Sale
              </button>
              
              <button
                onClick={() => setCurrentPage('sales')}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
                  currentPage === 'sales'
                    ? 'bg-green-500 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <FileText size={20} />
                Sales History
              </button>
              
              <button
                onClick={() => setCurrentPage('inventory')}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
                  currentPage === 'inventory'
                    ? 'bg-green-500 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Package size={20} />
                Inventory
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div>
        {currentPage === 'pos' && <POSSystem />}
        {currentPage === 'sales' && <SalesHistory />}
        {currentPage === 'inventory' && <InventorySystem />}
      </div>
    </div>
  );
}

export default App;