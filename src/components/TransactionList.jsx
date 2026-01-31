import React, { useState } from 'react';
import { Edit2, Trash2 } from 'lucide-react';
// Native Date used below

const TransactionList = ({ transactions, onEdit, onDelete }) => {
    const [filterDivision, setFilterDivision] = useState('All');
    const [filterCategory, setFilterCategory] = useState('All');

    const filteredTransactions = transactions.filter(t => {
        return (filterDivision === 'All' || t.division === filterDivision) &&
            (filterCategory === 'All' || t.category === filterCategory);
    });

    const isEditable = (dateString) => {
        const transactionDate = new Date(dateString);
        const now = new Date();
        // Calculate difference in hours
        const diffInHours = Math.abs(now - transactionDate) / 36e5;
        return diffInHours <= 12;
    };

    return (
        <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Transaction History</h2>

            {/* Filters */}
            <div className="flex space-x-4 mb-4">
                <select
                    value={filterDivision}
                    onChange={(e) => setFilterDivision(e.target.value)}
                    className="border rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                    <option value="All">All Divisions</option>
                    <option value="Office">Office</option>
                    <option value="Personal">Personal</option>
                </select>

                <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="border rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                    <option value="All">All Categories</option>
                    <option value="Salary">Salary</option>
                    <option value="Fuel">Fuel</option>
                    <option value="Movie">Movie</option>
                    <option value="Food">Food</option>
                    <option value="Loan">Loan</option>
                    <option value="Medical">Medical</option>
                    <option value="Travel">Travel</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Other">Other</option>
                </select>
            </div>

            {/* List */}
            <div className="space-y-4">
                {filteredTransactions.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No transactions found.</p>
                ) : (
                    filteredTransactions.map(transaction => (
                        <div key={transaction.id} className="flex justify-between items-center p-4 border rounded-lg hover:shadow-sm transition-shadow">
                            <div>
                                <div className="font-semibold text-gray-800">{transaction.description}</div>
                                <div className="text-sm text-gray-500">
                                    {new Date(transaction.dateTime).toLocaleString()} • {transaction.category} • {transaction.division}
                                </div>
                            </div>
                            <div className="flex items-center space-x-4">
                                <span className={`font-bold ${transaction.type === 'INCOME' ? 'text-green-600' : 'text-red-600'}`}>
                                    {transaction.type === 'INCOME' ? '+' : '-'} ₹{transaction.amount}
                                </span>

                                {isEditable(transaction.dateTime) && (
                                    <button onClick={() => onEdit(transaction)} className="text-blue-500 hover:text-blue-700">
                                        <Edit2 size={18} />
                                    </button>
                                )}

                                <button onClick={() => onDelete(transaction.id)} className="text-red-500 hover:text-red-700">
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default TransactionList;
