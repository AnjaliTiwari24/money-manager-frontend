import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ArrowUp, ArrowDown, Repeat, Grid, Bell, Wallet } from 'lucide-react';
import SendMoneyModal from './SendMoneyModal';
import RequestMoneyModal from './RequestMoneyModal';
import CurrencyConverterModal from './CurrencyConverterModal';

const Dashboard = ({ transactions, user, accounts = [], onDataRefresh }) => {
    const [view, setView] = useState('Month'); // 'Month', 'Week', 'Year'
    const [sendModalOpen, setSendModalOpen] = useState(false);
    const [requestModalOpen, setRequestModalOpen] = useState(false);
    const [currencyModalOpen, setCurrencyModalOpen] = useState(false);

    const calculateTotals = (timeframe) => {
        // Logic to aggregate data based on timeframe
        // This is a simplified version. For production, use date-fns or moment.

        const now = new Date();
        let filtered = [];

        if (timeframe === 'Month') {
            filtered = transactions.filter(t => {
                const d = new Date(t.dateTime);
                return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
            });
        } else if (timeframe === 'Week') {
            // Simple week check (current week)
            const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
            filtered = transactions.filter(t => new Date(t.dateTime) >= startOfWeek);
        } else if (timeframe === 'Year') {
            filtered = transactions.filter(t => new Date(t.dateTime).getFullYear() === now.getFullYear());
        }

        const income = filtered
            .filter(t => t.type === 'INCOME')
            .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

        const expense = filtered
            .filter(t => t.type === 'EXPENSE')
            .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

        return { income, expense };
    };

    const { income, expense } = useMemo(() => calculateTotals(view), [transactions, view]);

    // Data for chart based on view
    const chartData = useMemo(() => {
        const data = [];
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth();

        if (view === 'Year') {
            // Show all 12 months for the current year
            for (let i = 0; i < 12; i++) {
                const monthName = new Date(currentYear, i).toLocaleString('default', { month: 'short' });

                const monthTransactions = transactions.filter(t => {
                    const tDate = new Date(t.dateTime);
                    return tDate.getMonth() === i && tDate.getFullYear() === currentYear;
                });

                const inc = monthTransactions
                    .filter(t => t.type === 'INCOME')
                    .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

                const exp = monthTransactions
                    .filter(t => t.type === 'EXPENSE')
                    .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

                data.push({ name: monthName, Income: inc, Expense: exp });
            }
        } else if (view === 'Month') {
            // Show days of the month (or we could do weeks, but days is clearer for "This Month")
            // Let's do days to show trend better
            const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

            for (let i = 1; i <= daysInMonth; i++) {
                const dayTransactions = transactions.filter(t => {
                    const tDate = new Date(t.dateTime);
                    return tDate.getDate() === i &&
                        tDate.getMonth() === currentMonth &&
                        tDate.getFullYear() === currentYear;
                });

                const inc = dayTransactions
                    .filter(t => t.type === 'INCOME')
                    .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

                const exp = dayTransactions
                    .filter(t => t.type === 'EXPENSE')
                    .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

                // Only push if there's data to avoid 31 bars of empty space? 
                // No, standard is to show all days for context.
                data.push({ name: `${i}`, Income: inc, Expense: exp });
            }
        } else if (view === 'Week') {
            // Show Mon-Sun for current week
            // Find Monday of this week
            const day = now.getDay();
            const diff = now.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
            const monday = new Date(now.setDate(diff));
            monday.setHours(0, 0, 0, 0);

            for (let i = 0; i < 7; i++) {
                const d = new Date(monday);
                d.setDate(monday.getDate() + i);
                const dayName = d.toLocaleString('default', { weekday: 'short' });

                const dayTransactions = transactions.filter(t => {
                    const tDate = new Date(t.dateTime);
                    return tDate.getDate() === d.getDate() &&
                        tDate.getMonth() === d.getMonth() &&
                        tDate.getFullYear() === d.getFullYear();
                });

                const inc = dayTransactions
                    .filter(t => t.type === 'INCOME')
                    .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

                const exp = dayTransactions
                    .filter(t => t.type === 'EXPENSE')
                    .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

                data.push({ name: dayName, Income: inc, Expense: exp });
            }
        }

        return data;
    }, [transactions, view]);

    const getChartTitle = () => {
        if (view === 'Year') return 'Income vs Expense (This Year)';
        if (view === 'Month') return 'Income vs Expense (This Month)';
        return 'Income vs Expense (This Week)';
    };

    const totalBalance = income - expense;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-yellow-100 border-2 border-yellow-200">
                        <img src="/plant_icon.png" alt="User" className="w-full h-full object-cover" />
                    </div>
                    <div>
                        <p className="text-gray-500 text-sm">Welcome,</p>
                        <h2 className="text-xl font-bold text-gray-800">{user?.username || 'User'}</h2>
                    </div>
                </div>
                <button className="p-2 bg-gray-50 rounded-full hover:bg-gray-100 transition-colors relative">
                    <Bell size={20} className="text-gray-600" />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
            </div>

            {/* Credit Card Balance */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-yellow-300 to-yellow-500 p-6 shadow-lg text-gray-800">
                <div className="flex justify-between items-start mb-8">
                    <div>
                        <p className="font-semibold">{user?.username || 'Card Holder'}</p>
                    </div>
                    <p className="font-bold text-sm tracking-wider opacity-80">Platinum Card</p>
                </div>

                <div className="mb-8 flex items-center gap-4">
                    <div className="w-12 h-8 bg-yellow-200 rounded opacity-50 flex items-center justify-center border border-yellow-400">
                        <div className="w-8 h-5 border border-gray-600 rounded-sm"></div>
                    </div>
                    <p className="text-xl font-mono tracking-widest opacity-80">062 **** **** 09</p>
                </div>

                <div className="flex justify-between items-end">
                    <div>
                        <p className="text-3xl font-bold">₹{totalBalance.toLocaleString()}</p>
                    </div>
                    <span className="font-bold text-xl italic opacity-80">VISA</span>
                </div>

                {/* Decorative circle */}
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white opacity-20 rounded-full blur-xl"></div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-4 gap-4">
                <button onClick={() => setSendModalOpen(true)} className="flex flex-col items-center gap-2 group">
                    <div className="w-14 h-14 rounded-2xl bg-cyan-400 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform cursor-pointer">
                        <ArrowUp size={24} />
                    </div>
                    <span className="text-xs font-medium text-gray-600">Send</span>
                </button>
                <button onClick={() => setRequestModalOpen(true)} className="flex flex-col items-center gap-2 group">
                    <div className="w-14 h-14 rounded-2xl bg-orange-400 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform cursor-pointer">
                        <ArrowDown size={24} />
                    </div>
                    <span className="text-xs font-medium text-gray-600">Request</span>
                </button>
                <button onClick={() => setCurrencyModalOpen(true)} className="flex flex-col items-center gap-2 group">
                    <div className="w-14 h-14 rounded-2xl bg-pink-400 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform cursor-pointer">
                        <Repeat size={24} />
                    </div>
                    <span className="text-xs font-medium text-gray-600">Currency</span>
                </button>
                <button className="flex flex-col items-center gap-2 group">
                    <div className="w-14 h-14 rounded-2xl bg-purple-500 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform cursor-pointer">
                        <Grid size={24} />
                    </div>
                    <span className="text-xs font-medium text-gray-600">Others</span>
                </button>
            </div>

            {/* Recent Activity (New Section) */}
            <div className="bg-white rounded-xl shadow-sm p-4">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-gray-800">Recent Activity</h3>
                    <button className="text-yellow-500 text-sm font-semibold hover:text-yellow-600">View All</button>
                </div>
                <div className="space-y-4">
                    {transactions.slice(0, 3).map((t) => (
                        <div key={t.id} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${t.type === 'INCOME' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                    <Wallet size={18} />
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-800">{t.description || t.category}</p>
                                    <p className="text-xs text-gray-500">{new Date(t.dateTime).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <span className={`font-bold ${t.type === 'INCOME' ? 'text-green-600' : 'text-red-600'}`}>
                                {t.type === 'INCOME' ? '+' : '-'} ₹{t.amount}
                            </span>
                        </div>
                    ))}
                    {transactions.length === 0 && <p className="text-gray-400 text-sm text-center">No recent activity</p>}
                </div>
            </div>

            {/* Chart (Existing) */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-gray-800">Analytics</h3>
                    <select
                        value={view}
                        onChange={(e) => setView(e.target.value)}
                        className="border rounded px-2 py-1 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                        <option value="Month">Month</option>
                        <option value="Week">Week</option>
                        <option value="Year">Year</option>
                    </select>
                </div>
                <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} interval={view === 'Month' ? 5 : 0} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                            <Tooltip cursor={{ fill: 'transparent' }} />
                            <Bar dataKey="Income" fill="#10B981" radius={[4, 4, 0, 0]} barSize={view === 'Month' ? 10 : 20} />
                            <Bar dataKey="Expense" fill="#EF4444" radius={[4, 4, 0, 0]} barSize={view === 'Month' ? 10 : 20} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Modals */}
            <SendMoneyModal isOpen={sendModalOpen} onClose={() => setSendModalOpen(false)} accounts={accounts} user={user} onSuccess={onDataRefresh} />
            <RequestMoneyModal isOpen={requestModalOpen} onClose={() => setRequestModalOpen(false)} user={user} />
            <CurrencyConverterModal isOpen={currencyModalOpen} onClose={() => setCurrencyModalOpen(false)} />
        </div>
    );
};

export default Dashboard;
