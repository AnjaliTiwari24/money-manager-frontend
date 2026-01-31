import React, { useState, useEffect } from 'react';
import { X, ArrowRightLeft } from 'lucide-react';

const CATEGORIES = ["Salary", "Fuel", "Movie", "Food", "Loan", "Medical", "Travel", "Shopping", "Other"];
const DIVISIONS = ["Office", "Personal"];

const TransactionModal = ({ isOpen, onClose, onSubmit, initialData, accounts = [] }) => {
    const [formData, setFormData] = useState({
        type: 'EXPENSE',
        amount: '',
        dateTime: '',
        description: '',
        category: 'Other',
        division: 'Personal',
        accountId: '',
        transferAccountId: ''
    });

    const [activeTab, setActiveTab] = useState('EXPENSE');

    useEffect(() => {
        if (initialData) {
            setFormData({
                ...initialData,
                dateTime: initialData.dateTime ? initialData.dateTime.slice(0, 16) : '',
                accountId: initialData.accountId || '',
                transferAccountId: initialData.transferAccountId || ''
            });
            setActiveTab(initialData.type);
        } else {
            // Default to first account if available
            const defaultAccount = accounts.length > 0 ? accounts[0].id : '';

            setFormData({
                type: activeTab,
                amount: '',
                dateTime: new Date().toISOString().slice(0, 16),
                description: '',
                category: 'Other',
                division: 'Personal',
                accountId: defaultAccount,
                transferAccountId: ''
            });
        }
    }, [initialData, isOpen, activeTab, accounts]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        setFormData(prev => ({ ...prev, type: tab }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Validation
        if (!formData.accountId) {
            alert("Please select an account.");
            return;
        }

        if (activeTab === 'TRANSFER') {
            if (!formData.transferAccountId) {
                alert("Please select a destination account.");
                return;
            }
            if (formData.accountId === formData.transferAccountId) {
                alert("Source and Destination accounts cannot be the same.");
                return;
            }
        }

        onSubmit({ ...formData, type: activeTab });
    };

    if (!isOpen) return null;

    const getTabClass = (tab, colorClass) => `
        flex-1 py-3 font-medium transition-colors flex items-center justify-center gap-2
        ${activeTab === tab ? `${colorClass} border-b-2 bg-opacity-10` : 'text-gray-500 hover:bg-gray-50'}
        ${activeTab === tab && tab === 'INCOME' ? 'border-green-600 bg-green-50' : ''}
        ${activeTab === tab && tab === 'EXPENSE' ? 'border-red-500 bg-red-50' : ''}
        ${activeTab === tab && tab === 'TRANSFER' ? 'border-blue-500 bg-blue-50 text-blue-600' : ''}
    `;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden transform transition-all scale-100">

                {/* Header */}
                <div className="flex justify-between items-center p-5 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-800">
                        {initialData ? 'Edit Transaction' : 'New Transaction'}
                    </h2>
                    <button onClick={onClose} className="p-2 bg-gray-100 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-200 transition">
                        <X size={20} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-100">
                    <button className={getTabClass('INCOME', 'text-green-600')} onClick={() => handleTabChange('INCOME')}>
                        Income
                    </button>
                    <button className={getTabClass('EXPENSE', 'text-red-500')} onClick={() => handleTabChange('EXPENSE')}>
                        Expense
                    </button>
                    <button className={getTabClass('TRANSFER', 'text-blue-500')} onClick={() => handleTabChange('TRANSFER')}>
                        <ArrowRightLeft size={16} /> Transfer
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">

                    {/* Amount */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Amount</label>
                        <div className="relative">
                            <span className="absolute left-3 top-2.5 text-gray-500 font-bold">₹</span>
                            <input
                                type="number"
                                name="amount"
                                step="1"
                                required
                                value={formData.amount}
                                onChange={handleChange}
                                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                                placeholder="0"
                            />
                        </div>
                    </div>

                    {/* ACCOUNTS SELECTION */}
                    <div className="grid grid-cols-1 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                {activeTab === 'TRANSFER' ? 'From Account' : 'Account'}
                            </label>
                            <select
                                name="accountId"
                                value={formData.accountId}
                                onChange={handleChange}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                            >
                                <option value="" disabled>Select Account</option>
                                {accounts.map(acc => (
                                    <option key={acc.id} value={acc.id}>{acc.name} (₹{acc.balance})</option>
                                ))}
                            </select>
                        </div>

                        {activeTab === 'TRANSFER' && (
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">To Account</label>
                                <select
                                    name="transferAccountId"
                                    value={formData.transferAccountId}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                                >
                                    <option value="" disabled>Select Destination</option>
                                    {accounts.filter(a => a.id !== formData.accountId).map(acc => (
                                        <option key={acc.id} value={acc.id}>{acc.name} (₹{acc.balance})</option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>

                    {/* Date & Time */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Date & Time</label>
                        <input
                            type="datetime-local"
                            name="dateTime"
                            required
                            value={formData.dateTime}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                        <input
                            type="text"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder={activeTab === 'TRANSFER' ? 'e.g. ATM Withdrawal' : 'e.g. Grocery Shopping'}
                        />
                    </div>

                    {/* Category (Hidden for Transfer) */}
                    {activeTab !== 'TRANSFER' && (
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Category</label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                            >
                                {CATEGORIES.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Division (Hidden for Transfer) */}
                    {activeTab !== 'TRANSFER' && (
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Division</label>
                            <div className="flex space-x-4">
                                {DIVISIONS.map(div => (
                                    <label key={div} className="flex items-center space-x-2 cursor-pointer p-2 rounded hover:bg-gray-50">
                                        <input
                                            type="radio"
                                            name="division"
                                            value={div}
                                            checked={formData.division === div}
                                            onChange={handleChange}
                                            className="text-blue-600 focus:ring-blue-500"
                                        />
                                        <span>{div}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className={`w-full py-3 px-4 rounded-xl text-white font-bold text-lg shadow-lg transition-transform active:scale-95
                            ${activeTab === 'INCOME' ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700' : ''}
                            ${activeTab === 'EXPENSE' ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700' : ''}
                            ${activeTab === 'TRANSFER' ? 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700' : ''}
                        `}
                    >
                        {initialData ? 'Update Transaction' : 'Save Transaction'}
                    </button>

                </form>
            </div>
        </div>
    );
};

export default TransactionModal;
