import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Users,
    Briefcase,
    MapPin,
    DollarSign,
    TrendingUp,
    MoreVertical,
    ArrowRight,
    Loader2
} from 'lucide-react';
import { auth } from '../lib/firebase';

const StatCard = ({ title, value, icon: Icon, trend, trendUp }) => (
    <div className="bg-white rounded-2xl p-8 border border-zinc-200 shadow-sm hover:shadow-md transition-all group">
        <div className="flex justify-between items-start mb-10">
            <div className="w-12 h-12 rounded-xl bg-zinc-50 flex items-center justify-center text-black group-hover:bg-black group-hover:text-white transition-all duration-300">
                <Icon size={20} />
            </div>
            <div className={`flex items-center gap-1 text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-widest ${trendUp ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                {trend}
                {trendUp ? <TrendingUp size={10} /> : <TrendingUp size={10} className="rotate-180" />}
            </div>
        </div>
        <div>
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 mb-2">{title}</h3>
            <div className="text-3xl font-bold tracking-tight text-black">{value}</div>
        </div>
    </div>
);

const DashboardOverview = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({ totalRevenue: 0, totalUsers: 0, totalGuides: 0, totalPackages: 0 });
    const [recentUsers, setRecentUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const user = auth.currentUser;
                if (!user) return;
                const token = await user.getIdToken();
                const res = await fetch('/api/dashboard/stats', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setStats(data.stats);
                    setRecentUsers(data.recentUsers);
                }
            } catch (error) {
                console.error("Dashboard synchronization failure:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return (
        <div className="h-full flex flex-col items-center justify-center p-20 gap-4">
            <Loader2 className="animate-spin text-black" size={40} />
            <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-400">Synchronizing Console</p>
        </div>
    );

    return (
        <div className="space-y-10 animate-fade-in font-sans">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-black mb-1">Dashboard Overview</h1>
                <p className="text-sm text-zinc-500 font-medium tracking-wide">Monitor platform activity and manage recent registrations.</p>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                <StatCard title="Total Revenue" value={`$${stats.totalRevenue.toLocaleString()}`} icon={DollarSign} trend="+12.5%" trendUp={true} />
                <StatCard title="Total Users" value={stats.totalUsers.toLocaleString()} icon={Users} trend="+34" trendUp={true} />
                <StatCard title="Active Guides" value={stats.totalGuides.toLocaleString()} icon={Briefcase} trend="+2" trendUp={true} />
                <StatCard title="Tour Packages" value={stats.totalPackages.toLocaleString()} icon={MapPin} trend="+5" trendUp={true} />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 pb-10">
                {/* Recent Users Table */}
                <div className="xl:col-span-2 bg-white border border-zinc-200 shadow-sm rounded-2xl p-8">
                    <div className="flex items-center justify-between mb-10">
                        <h2 className="text-lg font-bold tracking-tight text-black uppercase">Recent Users</h2>
                        <button onClick={() => navigate('/dashboard/users')} className="text-[10px] px-6 py-3 bg-black hover:bg-zinc-800 rounded-full text-white font-bold uppercase tracking-widest transition-all">
                            View All Users
                        </button>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full text-left whitespace-nowrap">
                            <thead>
                                <tr className="border-b border-zinc-100 text-[9px] text-zinc-400 font-black uppercase tracking-[0.2em]">
                                    <th className="pb-6 px-4">User</th>
                                    <th className="pb-6 px-4">Role</th>
                                    <th className="pb-6 px-4">Joined</th>
                                    <th className="pb-6 px-4">Status</th>
                                    <th className="pb-6 px-4 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-50">
                                {recentUsers.map((user, idx) => (
                                    <tr key={idx} className="group hover:bg-zinc-50 transition-colors">
                                        <td className="py-5 px-4">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center font-bold text-[10px] text-black border border-zinc-200 uppercase">
                                                    {user.name ? user.name.split(' ').map(n => n[0]).join('') : 'U'}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-bold text-black">{user.name}</div>
                                                    <div className="text-[10px] text-zinc-400 font-medium lowercase italic">{user.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-5 px-4">
                                            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-600">{user.role}</span>
                                        </td>
                                        <td className="py-5 px-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                                            {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                        </td>
                                        <td className="py-5 px-4 text-left">
                                            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border ${user.status === 'Active' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                                                <div className={`w-1.5 h-1.5 rounded-full ${user.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                                                <span className="text-[9px] font-black uppercase tracking-widest">{user.status}</span>
                                            </div>
                                        </td>
                                        <td className="py-5 px-4 text-right">
                                            <button 
                                                onClick={() => navigate(user.role === 'Guide' ? '/dashboard/guides' : '/dashboard/users')}
                                                className="text-zinc-300 hover:text-black transition-colors"
                                            >
                                                <ArrowRight size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Info Card */}
                <div className="bg-black rounded-2xl p-8 flex flex-col justify-between shadow-xl shadow-black/10 text-white relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-5 -rotate-12 transform group-hover:rotate-0 transition-transform duration-700">
                        <TrendingUp size={160} />
                    </div>
                    
                    <div className="relative z-10 space-y-6">
                        <div className="w-14 h-14 bg-zinc-800 rounded-xl flex items-center justify-center border border-zinc-700">
                            <TrendingUp className="text-white" size={24} />
                        </div>
                        <div className="space-y-3">
                            <h3 className="text-2xl font-bold tracking-tight uppercase italic">Platform <span className="text-zinc-500 not-italic">Pulse</span></h3>
                            <p className="text-xs text-zinc-400 leading-relaxed font-medium uppercase tracking-[0.2em]">Infrastructure is performing at peak capacity. Global presence is optimized.</p>
                        </div>
                    </div>

                    <div className="relative z-10 space-y-3 mt-12">
                        <button className="w-full bg-white hover:bg-zinc-100 text-black font-bold py-5 rounded-xl text-[10px] uppercase tracking-widest transition-all flex items-center justify-between px-8 group/btn shadow-2xl shadow-white/5">
                            Detailed Metrics
                            <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardOverview;
