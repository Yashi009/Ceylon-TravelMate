import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import axios from 'axios';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { User, Mail, Lock, UserCheck, Sparkles, ArrowRight, ChevronDown } from 'lucide-react';

const schema = yup.object({
    name: yup.string().required('Name is required'),
    email: yup.string().email('Invalid email address').required('Email is required'),
    password: yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
    role: yup.string().oneOf(['traveler', 'guide']).required('Role is required')
}).required();

const Register = () => {
    const [serverError, setServerError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: yupResolver(schema),
        defaultValues: { role: 'traveler' }
    });

    const onSubmit = async (data) => {
        setLoading(true);
        setServerError('');
        try {
            await axios.post('/api/auth/register', data);
            await signInWithEmailAndPassword(auth, data.email, data.password);
            navigate('/');
        } catch (err) {
            console.error(err);
            setServerError(err.response?.data?.error || 'Registration failed. Check your data.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-green-100 text-black font-sans selection:bg-zinc-800 selection:text-white pt-32 pb-20 flex items-center justify-center px-6">
            <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
                
                {/* --- Left Branding --- */}
                <div className="animate-fade-up">
                    <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-zinc-50 border border-zinc-100 text-[10px] font-bold uppercase tracking-widest text-[#10b981] mb-8">
                        <Sparkles size={12} /> Enrollment
                    </div>
                    <h1 className="text-6xl md:text-8xl font-medium tracking-tighter leading-none mb-10 text-black">
                        Begin Your <br />
                        <span className="italic underline decoration-zinc-100 underline-offset-8">Legacy</span>
                    </h1>
                    <p className="text-zinc-500 text-xl font-light leading-relaxed max-w-sm italic">
                        "The world is a book, and those who do not travel read only one page."
                    </p>
                </div>

                {/* --- Right Form --- */}
                <div className="animate-fade-up" style={{ animationDelay: '0.2s' }}>
                    <form 
                        onSubmit={handleSubmit(onSubmit)} 
                        className="bg-zinc-50/50 p-10 md:p-16 rounded-[4rem] border border-zinc-100 shadow-2xl shadow-black/5 space-y-6"
                    >
                        <h2 className="text-3xl font-medium tracking-tight mb-4">Create Account</h2>
                        
                        {serverError && (
                            <div className="p-4 rounded-2xl bg-red-50 text-red-600 text-sm font-medium border border-red-100 italic">
                                {serverError}
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-3">
                                <label className="text-[10px] font-bold uppercase tracking-widest ml-4 text-zinc-400">Identity</label>
                                <div className="relative">
                                    <User className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-300" size={18} />
                                    <input 
                                        type="text" 
                                        placeholder="Full Name" 
                                        className="w-full bg-white border-none rounded-2xl py-4 pl-16 pr-8 text-black placeholder:text-zinc-400 focus:ring-2 focus:ring-[#10b981]/10 transition-all font-light" 
                                        {...register('name')}
                                    />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-bold uppercase tracking-widest ml-4 text-zinc-400">Account Role</label>
                                <div className="relative group">
                                    <UserCheck className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-300 group-focus-within:text-[#10b981] transition-colors" size={18} />
                                    <select 
                                        className="w-full bg-white border border-transparent hover:border-zinc-200 shadow-[0_2px_10px_rgba(0,0,0,0.02)] rounded-2xl py-4 pl-16 pr-12 text-black focus:ring-4 focus:ring-[#10b981]/10 focus:border-[#10b981]/50 transition-all font-light appearance-none cursor-pointer outline-none"
                                        {...register('role')}
                                    >
                                        <option value="traveler">Traveler</option>
                                        <option value="guide">Guide</option>
                                    </select>
                                    <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-[#10b981] transition-colors pointer-events-none" size={18} />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <label className="text-[10px] font-bold uppercase tracking-widest ml-4 text-zinc-400">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-300" size={18} />
                                <input 
                                    type="email" 
                                    placeholder="name@example.com" 
                                    className="w-full bg-white border-none rounded-2xl py-4 pl-16 pr-8 text-black placeholder:text-zinc-400 focus:ring-2 focus:ring-[#10b981]/10 transition-all font-light" 
                                    {...register('email')}
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <label className="text-[10px] font-bold uppercase tracking-widest ml-4 text-zinc-400">Passphrase</label>
                            <div className="relative">
                                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-300" size={18} />
                                <input 
                                    type="password" 
                                    placeholder="••••••••" 
                                    className="w-full bg-white border-none rounded-2xl py-4 pl-16 pr-8 text-black placeholder:text-zinc-400 focus:ring-2 focus:ring-[#10b981]/10 transition-all font-light" 
                                    {...register('password')}
                                />
                            </div>
                        </div>

                        <div className="pt-6">
                            <button 
                                type="submit" 
                                disabled={loading}
                                className="w-full bg-[#10b981] hover:bg-[#0d9488] text-white font-bold py-6 rounded-3xl flex items-center justify-center gap-4 transition-all duration-500 shadow-xl shadow-[#10b981]/10 group disabled:opacity-50"
                            >
                                {loading ? 'Initializing...' : 'Confirm Registration'}
                                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                        </div>

                        <div className="text-center pt-8 border-t border-zinc-100">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                                Already Registered?{" "}
                                <Link to="/login" className="text-black hover:text-[#10b981] transition-colors">
                                    Member Entrance
                                </Link>
                            </p>
                        </div>
                    </form>
                </div>

            </div>
        </div>
    );
};

export default Register;
