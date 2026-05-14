import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { ShieldAlert, LogIn, Palmtree } from 'lucide-react';

const schema = yup.object({
    email: yup.string().email('Invalid email address').required('Email is required'),
    password: yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
}).required();

const AdminLogin = () => {
    const [serverError, setServerError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: yupResolver(schema)
    });

    const onSubmit = async (data) => {
        setLoading(true);
        setServerError('');
        try {
            const userCredential = await signInWithEmailAndPassword(auth, data.email, data.password);

            navigate('/dashboard');
        } catch (err) {
            console.error(err);
            if (err.code?.includes('auth/')) {
                setServerError('Invalid credentials or you are not an administrator.');
            } else {
                setServerError('Authentication failed. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50">
            <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl border border-gray-100 relative z-10">
                <div className="flex flex-col items-center mb-8 text-center">
                    <div className="flex items-center gap-3 mb-6 cursor-default">
                        <div className="relative group p-2">
                            <Palmtree size={32} className="text-[#10b981] group-hover:rotate-12 transition-transform duration-300" />
                            <div className="absolute top-1 right-1 w-2 h-2 bg-[#10b981] rounded-full shadow-sm"></div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-2xl font-black tracking-tighter uppercase leading-none text-gray-900">Ceylon</span>
                            <div className="h-5 w-[2px] bg-gray-200"></div>
                            <span className="text-[10px] font-bold tracking-[0.2em] uppercase leading-none text-gray-400">TravelMate</span>
                        </div>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Admin Login</h1>
                    <p className="text-sm text-gray-500 mt-2">Sign in to access the control panel</p>
                </div>

                {serverError && (
                    <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-sm animate-fade-in">
                        <ShieldAlert size={18} />
                        <p>{serverError}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="email">
                            Email Address
                        </label>
                        <input
                            id="email"
                            type="email"
                            autoComplete="off"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#10b981] focus:border-[#10b981] transition-all text-gray-900 text-sm outline-none shadow-sm"
                            placeholder="admin@example.com"
                            {...register('email')}
                        />
                        {errors.email && <p className="text-red-500 text-xs mt-2 ml-1 font-medium">{errors.email.message}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="password">
                            Password
                        </label>
                        <input
                            id="password"
                            type="password"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#10b981] focus:border-[#10b981] transition-all text-gray-900 text-sm outline-none shadow-sm"
                            placeholder="••••••••"
                            {...register('password')}
                        />
                        {errors.password && <p className="text-red-500 text-xs mt-2 ml-1 font-medium">{errors.password.message}</p>}
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-[#10b981] hover:bg-[#059669] text-white font-semibold py-3.5 rounded-xl transition-all shadow-md shadow-[#10b981]/25 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-4"
                    >
                        {loading ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            'Sign In'
                        )}
                    </button>
                </form>
            </div>
            
            <div className="fixed bottom-6 text-center text-xs text-gray-400 w-full font-medium">
                &copy; {new Date().getFullYear()} Ceylon TravelMate. All rights reserved.
            </div>
        </div>
    );
};

export default AdminLogin;
