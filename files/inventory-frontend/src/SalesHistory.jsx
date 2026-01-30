import React, { useState, useEffect } from 'react';
import { Calendar, DollarSign, TrendingUp, FileText, Eye, Search, Filter } from 'lucide-react';

const SALES_URL = 'http://localhost/imbento/files/api.php/sales';

export default function SalesHistory() {
  const [sales, setSales] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSale, setSelectedSale] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('all'); // all, today, week, month

  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    try {
      const response = await fetch(SALES_URL);
      const data = await response.json();
      setSales(data);
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching sales:', error);
      setIsLoading(false);
    }
  };

  const filterSalesByDate = (sale) => {
    const saleDate = new Date(sale.created_at);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    switch (dateFilter) {
      case 'today':
        return saleDate >= today;
      case 'week':
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);
        return saleDate >= weekAgo;
      case 'month':
        const monthAgo = new Date(today);
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        return saleDate >= monthAgo;
      default:
        return true;
    }
  };

  const filteredSales = sales
    .filter(sale => 
      sale.transaction_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.cashier.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter(filterSalesByDate);

  const totalRevenue = filteredSales.reduce((sum, sale) => sum + parseFloat(sale.total), 0);
  const totalTransactions = filteredSales.length;
  const averageTransaction = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

  const viewSaleDetails = (sale) => {
    setSelectedSale({
      ...sale,
      items: JSON.parse(sale.items)
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-green-500 border-t-transparent"></div>
          <p className="text-lg text-gray-600 mt-4 font-medium">Loading sales...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium uppercase">Total Revenue</p>
                <p className="text-4xl font-bold text-gray-800 mt-2">${totalRevenue.toFixed(2)}</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <DollarSign size={28} className="text-green-500" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium uppercase">Total Sales</p>
                <p className="text-4xl font-bold text-gray-800 mt-2">{totalTransactions}</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <TrendingUp size={28} className="text-green-500" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium uppercase">Avg Transaction</p>
                <p className="text-4xl font-bold text-gray-800 mt-2">${averageTransaction.toFixed(2)}</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <FileText size={28} className="text-green-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8 border border-gray-200">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by transaction ID or cashier..."
                className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none transition-colors"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <Filter size={20} className="text-gray-400" />
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none transition-colors font-medium"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">Last 7 Days</option>
                <option value="month">Last 30 Days</option>
              </select>
            </div>
          </div>
        </div>

        {/* Sales Table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-green-500 text-white">
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase">Transaction ID</th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase">Date & Time</th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase">Items</th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase">Subtotal</th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase">Tax</th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase">Total</th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase">Payment</th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase">Cashier</th>
                  <th className="px-6 py-4 text-center text-sm font-bold uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredSales.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="px-6 py-12 text-center">
                      <FileText size={48} className="mx-auto text-gray-300 mb-3" />
                      <p className="text-lg text-gray-400 font-medium">
                        {searchTerm || dateFilter !== 'all' ? 'No sales found' : 'No sales yet'}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredSales.map((sale) => (
                    <tr key={sale.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-bold text-green-600">{sale.transaction_id}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {new Date(sale.created_at).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {JSON.parse(sale.items).length} item(s)
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-800">
                        ${parseFloat(sale.subtotal).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        ${parseFloat(sale.tax).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-base font-bold text-green-600">
                        ${parseFloat(sale.total).toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold uppercase">
                          {sale.payment_method}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">{sale.cashier}</td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => viewSaleDetails(sale)}
                          className="text-green-600 hover:text-green-700 hover:bg-green-50 p-2 rounded-lg transition-colors mx-auto block"
                          title="View Details"
                        >
                          <Eye size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Sale Details Modal */}
      {selectedSale && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b-2 border-green-500 p-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-800">Sale Details</h2>
              <button
                onClick={() => setSelectedSale(null)}
                className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              <div className="mb-6 pb-6 border-b border-gray-200">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500 font-medium">Transaction ID</p>
                    <p className="text-lg font-bold text-green-600">{selectedSale.transaction_id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 font-medium">Date & Time</p>
                    <p className="text-base font-semibold text-gray-800">
                      {new Date(selectedSale.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 font-medium">Cashier</p>
                    <p className="text-base font-semibold text-gray-800">{selectedSale.cashier}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 font-medium">Payment Method</p>
                    <p className="text-base font-semibold text-gray-800 uppercase">{selectedSale.payment_method}</p>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="font-bold text-lg mb-4 text-gray-800">Items Purchased</h3>
                <div className="space-y-2">
                  {selectedSale.items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-800">{item.name}</p>
                        <p className="text-sm text-gray-600">${parseFloat(item.price).toFixed(2)} × {item.quantity}</p>
                      </div>
                      <p className="font-bold text-gray-800">
                        ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t-2 border-gray-300 pt-4 space-y-2">
                <div className="flex justify-between text-gray-700">
                  <span className="font-medium">Subtotal:</span>
                  <span className="font-semibold">${parseFloat(selectedSale.subtotal).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span className="font-medium">Tax (12%):</span>
                  <span className="font-semibold">${parseFloat(selectedSale.tax).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-gray-800 pt-2 border-t border-gray-300">
                  <span>Total:</span>
                  <span className="text-green-600">${parseFloat(selectedSale.total).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-700 pt-2">
                  <span className="font-medium">Amount Paid:</span>
                  <span className="font-semibold">${parseFloat(selectedSale.amount_paid).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-green-600">
                  <span>Change:</span>
                  <span>${parseFloat(selectedSale.change_amount).toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => setSelectedSale(null)}
                className="w-full mt-6 bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-3 rounded-lg transition-colors font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}