import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';

export default function Signup({ setUser }) {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/auth/signup', { username, email, password });
            // After successful signup, redirect to login
            navigate('/', { state: { message: 'Account created successfully. Please log in.' } });
        } catch (err) {
            setError(err.response?.data?.error || 'Signup failed');
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-black relative overflow-hidden font-sans">

            {/* Background Effects */}
            <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-purple-600/30 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[100px] pointer-events-none"></div>

            <div className="relative z-10 w-full max-w-md p-8 bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl">

                {/* Toggle Pill */}
                <div className="flex bg-black/40 rounded-full p-1 mb-8 w-fit mx-auto border border-white/5">
                    <button
                        onClick={() => navigate('/')}
                        className="px-6 py-2 rounded-full text-sm font-medium text-gray-400 hover:text-white transition-colors"
                    >
                        Sign in
                    </button>
                    <button
                        className="px-6 py-2 rounded-full text-sm font-medium bg-gray-800 text-white shadow-lg"
                    >
                        Sign up
                    </button>
                </div>

                <h2 className="text-3xl font-bold text-white mb-2 text-center">Create an account</h2>
                <p className="text-gray-400 text-center mb-8 text-sm">Enter your details to get started</p>

                {error && (
                    <div className="p-3 mb-6 text-sm text-red-200 bg-red-500/20 border border-red-500/30 rounded-lg text-center">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <input
                            type="text"
                            placeholder="Name"
                            className="w-full p-3.5 bg-black/40 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/30 transition-all"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            className="w-full p-3.5 bg-black/40 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/30 transition-all"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <input
                            type="password"
                            placeholder="Password"
                            className="w-full p-3.5 bg-black/40 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/30 transition-all"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full py-3.5 mt-2 bg-white text-black rounded-xl font-bold text-lg hover:bg-gray-200 transition-transform active:scale-[0.98] shadow-lg shadow-white/10"
                    >
                        Create an account
                    </button>
                </form>

                <div className="mt-8 flex items-center justify-between gap-4">
                    <div className="h-[1px] w-full bg-white/10"></div>
                    <span className="text-xs text-gray-500 whitespace-nowrap uppercase tracking-wider">Or sign in with</span>
                    <div className="h-[1px] w-full bg-white/10"></div>
                </div>

                <div className="mt-6 flex gap-4">
                    <button className="flex-1 py-2.5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition flex items-center justify-center">
                        {/* Google Icon Placeholder */}
                        <span className="text-white font-medium">Google</span>
                    </button>
                    <button className="flex-1 py-2.5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition flex items-center justify-center">
                        {/* Apple Icon Placeholder */}
                        <span className="text-white font-medium">Apple</span>
                    </button>
                </div>

                <p className="mt-8 text-center text-xs text-gray-500">
                    By creating an account, you agree to our Terms & Service
                </p>
            </div>
        </div>
    );
}
