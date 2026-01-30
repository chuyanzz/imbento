import React, { useState, useEffect } from 'react';
import { Plus, Minus, Trash2, ShoppingCart, DollarSign, Printer, Check, Search, X } from 'lucide-react';

const API_URL = 'http://localhost/imbento/files/api.php';
const SALES_URL = 'http://localhost/imbento/files/api.php/sales';

export default function POSSystem() {
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [amountPaid, setAmountPaid] = useState('');
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastTransaction, setLastTransaction] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setItems(data.filter(item => parseInt(item.quantity) > 0)); // Only show in-stock items
    } catch (error) {
      console.error('Error fetching items:', error);
    }
  };

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addToCart = (item) => {
    const existing = cart.find(c => c.id === item.id);
    if (existing) {
      if (existing.quantity < parseInt(item.quantity)) {
        setCart(cart.map(c => 
          c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
        ));
      } else {
        alert('Not enough stock available!');
      }
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  const updateQuantity = (id, change) => {
    const item = items.find(i => i.id === id);
    setCart(cart.map(c => {
      if (c.id === id) {
        const newQty = c.quantity + change;
        if (newQty <= 0) return null;
        if (newQty > parseInt(item.quantity)) {
          alert('Not enough stock available!');
          return c;
        }
        return { ...c, quantity: newQty };
      }
      return c;
    }).filter(Boolean));
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(c => c.id !== id));
  };

  const clearCart = () => {
    if (window.confirm('Clear all items from cart?')) {
      setCart([]);
      setAmountPaid('');
    }
  };

  const subtotal = cart.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);
  const tax = subtotal * 0.12; // 12% tax
  const total = subtotal + tax;
  const change = parseFloat(amountPaid || 0) - total;

  const processPayment = async () => {
    if (cart.length === 0) {
      alert('Cart is empty!');
      return;
    }

    if (parseFloat(amountPaid || 0) < total) {
      alert('Insufficient payment!');
      return;
    }

    setIsProcessing(true);

    try {
      const saleData = {
        items: cart.map(item => ({
          id: item.id,
          name: item.name,
          price: parseFloat(item.price),
          quantity: item.quantity
        })),
        subtotal: subtotal,
        tax: tax,
        total: total,
        payment_method: 'cash',
        amount_paid: parseFloat(amountPaid),
        change_amount: change,
        cashier: 'Admin'
      };

      const response = await fetch(SALES_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(saleData)
      });

      const result = await response.json();

      if (result.success) {
        setLastTransaction({
          ...result,
          ...saleData,
          date: new Date()
        });
        setShowReceipt(true);
        setCart([]);
        setAmountPaid('');
        fetchItems(); // Refresh inventory
      } else {
        alert('Payment failed: ' + (result.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error processing payment:', error);
      alert('Payment failed! Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const printReceipt = () => {
    window.print();
  };

  const closeReceipt = () => {
    setShowReceipt(false);
    setLastTransaction(null);
  };

  if (showReceipt && lastTransaction) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg p-8 border-2 border-green-500">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500 rounded-full mb-4">
                <Check size={32} className="text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-800 mb-2">Payment Successful!</h2>
              <p className="text-gray-600">Transaction ID: {lastTransaction.transaction_id}</p>
              <p className="text-sm text-gray-500">{lastTransaction.date.toLocaleString()}</p>
            </div>

            <div className="border-t-2 border-dashed border-gray-300 pt-6 mb-6">
              <h3 className="font-bold text-lg mb-4 text-gray-800">Items Purchased:</h3>
              {lastTransaction.items.map((item, index) => (
                <div key={index} className="flex justify-between mb-2 text-gray-700">
                  <span>{item.name} x {item.quantity}</span>
                  <span className="font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="border-t-2 border-gray-300 pt-4 space-y-2">
              <div className="flex justify-between text-gray-700">
                <span>Subtotal:</span>
                <span className="font-semibold">${lastTransaction.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Tax (12%):</span>
                <span className="font-semibold">${lastTransaction.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xl font-bold text-gray-800 pt-2 border-t border-gray-300">
                <span>Total:</span>
                <span>${lastTransaction.total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-700 pt-2">
                <span>Amount Paid:</span>
                <span className="font-semibold">${lastTransaction.amount_paid.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-green-600">
                <span>Change:</span>
                <span>${lastTransaction.change_amount.toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-8 flex gap-3">
              <button
                onClick={printReceipt}
                className="flex-1 bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg flex items-center justify-center gap-2 transition-colors font-semibold"
              >
                <Printer size={20} />
                Print Receipt
              </button>
              <button
                onClick={closeReceipt}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-3 rounded-lg transition-colors font-semibold"
              >
                New Transaction
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Products Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 mb-6">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search products..."
                  className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <ShoppingCart size={24} className="text-green-500" />
                Available Products
              </h2>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-h-[600px] overflow-y-auto">
                {filteredItems.length === 0 ? (
                  <div className="col-span-full text-center py-12">
                    <p className="text-gray-400 font-medium">No products available</p>
                  </div>
                ) : (
                  filteredItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => addToCart(item)}
                      className="bg-gray-50 hover:bg-green-50 border-2 border-gray-200 hover:border-green-500 rounded-lg p-4 text-left transition-all"
                    >
                      <h3 className="font-bold text-gray-800 mb-2 truncate">{item.name}</h3>
                      <p className="text-2xl font-bold text-green-600 mb-1">${parseFloat(item.price).toFixed(2)}</p>
                      <p className="text-sm text-gray-500">Stock: {item.quantity}</p>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Cart Section */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 sticky top-24">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    <ShoppingCart size={24} className="text-green-500" />
                    Cart
                  </h2>
                  {cart.length > 0 && (
                    <button
                      onClick={clearCart}
                      className="text-red-600 hover:text-red-700 text-sm font-semibold"
                    >
                      Clear All
                    </button>
                  )}
                </div>
                <p className="text-sm text-gray-500">{cart.length} item(s)</p>
              </div>

              <div className="p-4 max-h-[300px] overflow-y-auto">
                {cart.length === 0 ? (
                  <div className="text-center py-8">
                    <ShoppingCart size={48} className="mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-400 font-medium">Cart is empty</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {cart.map((item) => (
                      <div key={item.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <h4 className="font-bold text-gray-800 text-sm">{item.name}</h4>
                            <p className="text-green-600 font-semibold">${parseFloat(item.price).toFixed(2)}</p>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-red-600 hover:text-red-700 ml-2"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              className="bg-white hover:bg-gray-200 border border-gray-300 rounded p-1 transition-colors"
                            >
                              <Minus size={16} />
                            </button>
                            <span className="font-bold text-gray-800 w-8 text-center">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              className="bg-white hover:bg-gray-200 border border-gray-300 rounded p-1 transition-colors"
                            >
                              <Plus size={16} />
                            </button>
                          </div>
                          <span className="font-bold text-gray-800">
                            ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {cart.length > 0 && (
                <>
                  <div className="p-6 border-t border-gray-200 space-y-2">
                    <div className="flex justify-between text-gray-700">
                      <span>Subtotal:</span>
                      <span className="font-semibold">${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-700">
                      <span>Tax (12%):</span>
                      <span className="font-semibold">${tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-2xl font-bold text-gray-800 pt-2 border-t-2 border-gray-300">
                      <span>Total:</span>
                      <span className="text-green-600">${total.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="p-6 border-t border-gray-200">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Amount Paid
                    </label>
                    <div className="relative mb-4">
                      <DollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                      <input
                        type="number"
                        value={amountPaid}
                        onChange={(e) => setAmountPaid(e.target.value)}
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none transition-colors text-lg font-semibold"
                      />
                    </div>

                    {amountPaid && parseFloat(amountPaid) >= total && (
                      <div className="bg-green-50 border-2 border-green-500 rounded-lg p-3 mb-4">
                        <p className="text-sm text-gray-600">Change:</p>
                        <p className="text-2xl font-bold text-green-600">${change.toFixed(2)}</p>
                      </div>
                    )}

                    <button
                      onClick={processPayment}
                      disabled={isProcessing || !amountPaid || parseFloat(amountPaid) < total}
                      className="w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-6 py-4 rounded-lg flex items-center justify-center gap-2 transition-colors font-bold text-lg"
                    >
                      {isProcessing ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                          Processing...
                        </>
                      ) : (
                        <>
                          <Check size={24} />
                          Complete Payment
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}