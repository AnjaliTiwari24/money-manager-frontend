import React, { useState } from 'react';
import { X } from 'lucide-react';

const CurrencyConverterModal = ({ isOpen, onClose }) => {
    const [amount, setAmount] = useState('');
    const [selectedCurrency, setSelectedCurrency] = useState('INR');
    const [calculatedAmount, setCalculatedAmount] = useState('');

    // Hardcoded exchange rates
    const currencies = {
        INR: { symbol: '₹', name: 'Indian Rupee', rate: 1 },
        USD: { symbol: '$', name: 'US Dollar', rate: 0.012 },
        EUR: { symbol: '€', name: 'Euro', rate: 0.011 },
        GBP: { symbol: '£', name: 'British Pound', rate: 0.0095 }
    };

    const handleAmountChange = (e) => {
        const value = e.target.value;
        setAmount(value);
        
        if (value && parseFloat(value) > 0) {
            const converted = (parseFloat(value) * currencies[selectedCurrency].rate).toFixed(2);
            setCalculatedAmount(converted);
        } else {
            setCalculatedAmount('');
        }
    };

    const handleCurrencyChange = (currencyCode) => {
        setSelectedCurrency(currencyCode);
        
        if (amount && parseFloat(amount) > 0) {
            const converted = (parseFloat(amount) * currencies[currencyCode].rate).toFixed(2);
            setCalculatedAmount(converted);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                <div className="flex justify-between items-center p-6 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-800">Currency Calculator</h2>
                    <button onClick={onClose} className="p-2 bg-gray-100 rounded-full text-gray-500 hover:text-gray-700">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Input Amount in INR */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Amount in INR</label>
                        <div className="relative">
                            <span className="absolute left-3 top-2.5 text-gray-600 font-bold">₹</span>
                            <input
                                type="number"
                                value={amount}
                                onChange={handleAmountChange}
                                placeholder="Enter amount"
                                step="0.01"
                                className="w-full pl-8 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-pink-400 outline-none text-lg"
                            />
                        </div>
                    </div>

                    {/* Currency Selection */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">Convert To</label>
                        <div className="grid grid-cols-2 gap-3">
                            {Object.entries(currencies).map(([code, details]) => (
                                <button
                                    key={code}
                                    onClick={() => handleCurrencyChange(code)}
                                    className={`p-4 rounded-xl border-2 transition-all ${
                                        selectedCurrency === code
                                            ? 'border-pink-400 bg-pink-50'
                                            : 'border-gray-200 bg-white hover:border-pink-200'
                                    }`}
                                >
                                    <div className="text-2xl font-bold">{details.symbol}</div>
                                    <div className="text-xs font-semibold text-gray-700 mt-1">{code}</div>
                                    <div className="text-xs text-gray-500">{details.name}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Result */}
                    {amount && calculatedAmount && (
                        <div className="p-4 bg-gradient-to-r from-pink-50 to-pink-100 rounded-xl border-2 border-pink-200">
                            <p className="text-xs text-gray-600 mb-2">Calculated Amount</p>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold text-gray-800">{calculatedAmount}</p>
                                    <p className="text-sm text-gray-600">{currencies[selectedCurrency].name}</p>
                                </div>
                                <div className="text-4xl">{currencies[selectedCurrency].symbol}</div>
                            </div>
                        </div>
                    )}

                    <button
                        onClick={onClose}
                        className="w-full py-3 bg-gradient-to-r from-pink-400 to-pink-500 text-white font-bold rounded-xl hover:from-pink-500 hover:to-pink-600 transition-all"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CurrencyConverterModal;
