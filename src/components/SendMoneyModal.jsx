import React, { useState } from 'react';
import { X } from 'lucide-react';
import api from '../api/axiosConfig';

const SendMoneyModal = ({ isOpen, onClose, accounts, user, onSuccess }) => {
    const [formData, setFormData] = useState({
        recipientAccountId: '', // Now this will be the User Account ID (like ACC...)
        fromAccountId: '',
        amount: '',
        description: '',
        currency: 'INR'
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [recipientInfo, setRecipientInfo] = useState(null);

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // Fetch recipient user info by their Account ID (ACC...)
    const handleRecipientIdChange = async (e) => {
        const accountId = e.target.value;
        setFormData(prev => ({ ...prev, recipientAccountId: accountId }));
        setRecipientInfo(null);

        if (accountId.startsWith('ACC')) {
            try {
                const response = await api.get(`/auth/user/account-id/${accountId}`);
                setRecipientInfo(response.data);
            } catch (error) {
                setMessage('Recipient not found with this Account ID');
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        if (!recipientInfo) {
            setMessage('Please enter a valid recipient Account ID');
            setLoading(false);
            return;
        }

        try {
            // Fetch recipient's first account
            const recipientAccountsRes = await api.get(`/accounts/user/${recipientInfo.id}`);
            if (recipientAccountsRes.data.length === 0) {
                setMessage('Recipient has no accounts');
                setLoading(false);
                return;
            }

            const transfer = {
                fromUserId: user.id,
                toUserId: recipientInfo.id,
                fromAccountId: formData.fromAccountId,
                toAccountId: recipientAccountsRes.data[0].id, // Use recipient's first account
                amount: parseFloat(formData.amount),
                currency: formData.currency,
                description: formData.description,
                status: 'PENDING'
            };

            const response = await api.post('/transfers/send', transfer);
            setMessage('Money sent successfully!');
            setTimeout(() => {
                onClose();
                if (onSuccess) onSuccess(); // Refresh data in parent
                setFormData({
                    recipientAccountId: '',
                    fromAccountId: '',
                    amount: '',
                    description: '',
                    currency: 'INR'
                });
                setRecipientInfo(null);
            }, 1500);
        } catch (error) {
            setMessage('Error sending money: ' + (error.response?.data?.message || error.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                <div className="flex justify-between items-center p-6 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-800">Send Money</h2>
                    <button onClick={onClose} className="p-2 bg-gray-100 rounded-full text-gray-500 hover:text-gray-700">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">From Account</label>
                        <select
                            name="fromAccountId"
                            value={formData.fromAccountId}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-400 outline-none"
                        >
                            <option value="">Select Account</option>
                            {accounts.map(acc => (
                                <option key={acc.id} value={acc.id}>{acc.name} (₹{acc.balance})</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Recipient Account ID (ACC...)</label>
                        <input
                            type="text"
                            name="recipientAccountId"
                            value={formData.recipientAccountId}
                            onChange={handleRecipientIdChange}
                            placeholder="e.g. ACC17698458088001158"
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-400 outline-none"
                        />
                        {recipientInfo && (
                            <p className="text-xs text-green-600 mt-1">✓ Found: {recipientInfo.username}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Amount</label>
                        <div className="relative">
                            <span className="absolute left-3 top-2.5 text-gray-500">₹</span>
                            <input
                                type="number"
                                name="amount"
                                value={formData.amount}
                                onChange={handleChange}
                                placeholder="0"
                                step="1"
                                required
                                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-400 outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Currency</label>
                        <select
                            name="currency"
                            value={formData.currency}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-400 outline-none"
                        >
                            <option value="INR">INR (₹)</option>
                            <option value="USD">USD ($)</option>
                            <option value="EUR">EUR (€)</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                        <input
                            type="text"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="e.g., Loan repayment"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-400 outline-none"
                        />
                    </div>

                    {message && (
                        <div className={`p-3 rounded-lg text-sm ${message.includes('successfully') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {message}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 bg-gradient-to-r from-cyan-400 to-cyan-500 text-white font-bold rounded-xl hover:from-cyan-500 hover:to-cyan-600 disabled:opacity-50"
                    >
                        {loading ? 'Sending...' : 'Send Money'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default SendMoneyModal;
