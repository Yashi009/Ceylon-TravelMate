import React from 'react';
import { useNavigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import { 
    LayoutDashboard, 
    Users, 
    MapPin, 
    Briefcase, 
    Settings, 
    LogOut, 
    Palmtree,
    Mail,
    Calendar,
    Sparkles
} from 'lucide-react';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('/login');
        } catch (error) {
            console.error('Error logging out:', error);
        }
    };

    const navItems = [
        { id: 'overview', icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        { id: 'users', icon: Users, label: 'Users', path: '/dashboard/users' },
        { id: 'guides', icon: Briefcase, label: 'Guiders', path: '/dashboard/guides' },
        { id: 'packages', icon: MapPin, label: 'Packages', path: '/dashboard/packages' },
        { id: 'bookings', icon: Calendar, label: 'Bookings', path: '/dashboard/bookings' },
        { id: 'inquiries', icon: Mail, label: 'Inquiries', path: '/dashboard/inquiries' },
        { id: 'recommendations', icon: Sparkles, label: 'Builder Insights', path: '/dashboard/recommendations' },
        { id: 'settings', icon: Settings, label: 'Settings', path: '/dashboard/settings' },
    ];

    return (
        <div className="flex h-screen bg-zinc-50 font-sans selection:bg-black selection:text-white">
            {/* --- SIDEBAR --- */}
            <aside className="w-72 bg-white border-r border-zinc-200 flex flex-col h-full shrink-0">
                <div className="p-10 pb-6">
                    <div className="flex items-center gap-3">
                        <div className="relative group p-2">
                            <Palmtree size={24} className="text-black group-hover:rotate-12 transition-transform duration-300" />
                            <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-black rounded-full shadow-sm"></div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-xl font-black tracking-tighter uppercase leading-none text-black">Ceylon</span>
                            <div className="h-4 w-[1px] bg-zinc-200"></div>
                            <span className="text-[9px] font-bold tracking-[0.2em] uppercase leading-none text-zinc-400">TravelMate</span>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 px-6 space-y-2 mt-8">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path || (item.id === 'overview' && location.pathname === '/dashboard');
                        return (
                            <NavLink
                                key={item.id}
                                to={item.path}
                                end={item.id === 'overview'}
                                className={`flex items-center gap-4 px-6 py-4 rounded-2xl text-[13px] font-bold uppercase tracking-widest transition-all duration-300 ${isActive
                                    ? 'bg-black text-white shadow-xl shadow-black/10'
                                    : 'text-zinc-400 hover:text-black hover:bg-zinc-50'}`}
                            >
                                <item.icon size={18} />
                                {item.label}
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="p-8">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-[13px] font-bold uppercase tracking-widest text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-all border border-transparent hover:border-rose-100"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* --- MAIN CONTENT --- */}
            <main className="flex-1 flex flex-col h-screen overflow-hidden">
                {/* --- HEADER --- */}
                <header className="h-24 bg-white border-b border-zinc-200 px-10 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-4">
                        <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-300 underline decoration-zinc-100 underline-offset-8">Administrative Console</span>
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="flex flex-col text-right">
                            <p className="text-xs font-bold text-black uppercase tracking-widest">Admin Control</p>
                            <p className="text-[10px] text-zinc-400 font-medium">Administrator Access</p>
                        </div>
                        <div className="w-12 h-12 bg-zinc-50 rounded-2xl flex items-center justify-center text-black border border-zinc-100 italic font-bold">
                            AD
                        </div>
                    </div>
                </header>

                {/* --- CONTENT AREA --- */}
                <section className="flex-1 overflow-y-auto p-10 custom-scrollbar">
                    <div className="max-w-7xl mx-auto h-full">
                        <Outlet />
                    </div>
                </section>
            </main>
        </div>
    );
};

export default AdminDashboard;
