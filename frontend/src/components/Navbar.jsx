import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Palmtree, Menu, X, User, ChevronDown, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NavLink = ({ to, children, onClick, darkText }) => (
    <Link
        to={to}
        onClick={onClick}
        className={`${darkText ? 'text-black hover:text-black/70' : 'text-white hover:text-white/70'} transition-all duration-300 text-sm font-medium tracking-wide relative group`}
    >
        {children}
        <span className={`absolute -bottom-1 left-0 w-0 h-0.5 ${darkText ? 'bg-black' : 'bg-white'} transition-all duration-300 group-hover:w-full`}></span>
    </Link>
);

const Navbar = () => {
    const { user, logout, loading } = useAuth();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const location = useLocation();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const closeMenu = () => setIsMenuOpen(false);

    // Determine if we need dark text (e.g., on white background pages when not scrolled)
    const routesWithWhiteBg = ['/packagecatalog', '/about', '/contact', '/payment-success', '/login', '/register', '/user-dashboard', '/guide-dashboard', '/profile'];
    const isDarkTextNeeded = !isScrolled && (routesWithWhiteBg.includes(location.pathname) || location.pathname.startsWith('/book/') || location.pathname.startsWith('/packagecatalog/'));
    const textColorClass = isDarkTextNeeded ? 'text-black' : 'text-white';
    const logoColorClass = isDarkTextNeeded ? 'text-black' : 'text-white';
    const logoSubColorClass = isDarkTextNeeded ? 'text-black/60' : 'text-white/60';
    const logoSeparatorClass = isDarkTextNeeded ? 'bg-black/20' : 'bg-white/20';
    const logoDotClass = isDarkTextNeeded ? 'bg-black' : 'bg-white';

    return (
        <header
            className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${isScrolled ? 'bg-black/40 backdrop-blur-lg py-3 outline-none' : 'bg-transparent py-6'}`}>
            <div className="max-w-8xl mx-auto px-6 md:px-12">
                <div className="flex items-center justify-between">
                    {/* --- LOGO --- */}
                    <Link to="/" className="flex items-center gap-2 group">
                        <div className="relative">
                            <Palmtree className={`w-6 h-6 md:w-8 md:h-8 ${logoColorClass} group-hover:rotate-12 transition-transform duration-300`} />
                            <div className={`absolute -top-0.5 -right-0.5 w-1.5 h-1.5 md:w-2 md:h-2 ${logoDotClass} rounded-full`}></div>
                        </div>
                        <div className="flex items-center gap-2 md:gap-3">
                            <span className={`${logoColorClass} text-xl md:text-2xl font-black tracking-tighter uppercase leading-none`}>Ceylon</span>
                            <div className={`h-4 md:h-6 w-[1px] ${logoSeparatorClass}`}></div>
                            <span className={`${logoSubColorClass} text-[9px] md:text-[11px] font-bold tracking-[0.2em] uppercase leading-none`}>TravelMate</span>
                        </div>
                    </Link>

                    {/* --- DESKTOP NAV --- */}
                    <div className="hidden lg:flex items-center gap-10">
                        <NavLink to="/" darkText={isDarkTextNeeded}>Home</NavLink>
                        <NavLink to="/packagecatalog" darkText={isDarkTextNeeded}>Packages</NavLink>
                        <NavLink to="/about" darkText={isDarkTextNeeded}>About Us</NavLink>
                        <NavLink to="/contact" darkText={isDarkTextNeeded}>Contact Us</NavLink>
                    </div>

                    {/* --- RIGHT ACTIONS --- */}
                    <div className="hidden lg:flex items-center gap-6">
                        <Link
                            to="/packagecatalog"
                            className={`${isDarkTextNeeded ? 'bg-black text-white' : 'bg-white text-black'} px-8 py-2.5 rounded-full text-sm font-bold hover:opacity-90 transition-all duration-300 shadow-lg hover:shadow-xl`}
                        >
                            Book Now
                        </Link>

                        {!loading && (
                            user ? (
                                <div className="relative group">
                                    <button className={`flex items-center justify-center w-10 h-10 rounded-full ${isDarkTextNeeded ? 'bg-white border-black/10 text-black' : 'bg-black border-white/20 text-white'} hover:opacity-80 transition-all duration-300 overflow-hidden`}>
                                        {user.profile?.profilePicture || user.photoURL ? (
                                            <img src={user.profile?.profilePicture || user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                                        ) : (
                                            <User className="w-5 h-5" />
                                        )}
                                    </button>

                                    {/* Dropdown Menu */}
                                    <div className="absolute right-0 mt-3 w-56 bg-black/90 backdrop-blur-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform origin-top-right scale-95 group-hover:scale-100 z-50 rounded-2xl overflow-hidden border border-white/10">
                                        <div className="p-5 border-b border-white/10">
                                            <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold mb-1">
                                                {user.role === 'admin' ? 'Admin Account' : user.role === 'guide' ? 'Guider Account' : 'Traveler Account'}
                                            </p>
                                            <p className="text-sm font-bold text-white truncate">{user.profile?.name || user.displayName || 'Account'}</p>
                                        </div>
                                        <div className="py-2">
                                            <Link
                                                to={user.role === 'guide' ? "/guide-dashboard" : "/user-dashboard"}
                                                className="flex items-center gap-3 px-5 py-3 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                                            >
                                                <LayoutDashboard className="w-4 h-4" />
                                                Dashboard
                                            </Link>
                                            <Link
                                                to="/profile"
                                                className="flex items-center gap-3 px-5 py-3 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                                            >
                                                <User className="w-4 h-4" />
                                                Profile
                                            </Link>
                                            <div className="my-2 border-t border-white/10"></div>
                                            <button
                                                onClick={logout}
                                                className="flex w-full items-center gap-3 px-5 py-3 text-sm font-bold text-red-400 hover:bg-red-500/10 transition-colors"
                                            >
                                                <LogOut className="w-4 h-4" />
                                                Logout
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <Link
                                    to="/login"
                                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${isDarkTextNeeded ? 'bg-white border text-black border-black/10 hover:bg-black/5' : 'bg-black border border-white/20 text-white hover:bg-white/10'}`}
                                >
                                    <User className="w-5 h-5" />
                                </Link>
                            )
                        )}
                    </div>

                    {/* --- MOBILE MENU BUTTON --- */}
                    <div className="lg:hidden">
                        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className={`${textColorClass} p-2`}>
                            <Menu className="w-6 h-6" />
                        </button>
                    </div>
                </div>
            </div>

            {/* --- MOBILE MENU --- */}
            <div
                className={`lg:hidden fixed top-0 left-0 w-full h-screen bg-black z-50 transform transition-transform duration-500 ease-in-out ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex items-center justify-between h-20 px-6 border-b border-white/10">
                    <Link to="/" onClick={closeMenu} className="flex items-center gap-2">
                        <Palmtree className="w-7 h-7 text-white" />
                        <span className="text-white text-lg font-bold uppercase">Ceylon TravelMate</span>
                    </Link>
                    <button onClick={closeMenu} className="text-white">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="flex flex-col items-center justify-center h-[calc(100vh-80px)] space-y-8">
                    <NavLink to="/" onClick={closeMenu}>Home</NavLink>
                    <NavLink to="/packagecatalog" onClick={closeMenu}>Packages</NavLink>
                    <NavLink to="/about" onClick={closeMenu}>About Us</NavLink>
                    <NavLink to="/contact" onClick={closeMenu}>Contact Us</NavLink>

                    {!loading && (
                        user ? (
                            <div className="flex flex-col items-center gap-6 pt-8">
                                <Link to="/profile" onClick={closeMenu} className="flex flex-col items-center gap-4 group">
                                    <div className="w-20 h-20 rounded-full border-2 border-white/20 overflow-hidden bg-white/5">
                                        {user.profile?.profilePicture || user.photoURL ? (
                                            <img src={user.profile?.profilePicture || user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                                        ) : (
                                            <User className="w-10 h-10 text-white/50" />
                                        )}
                                    </div>
                                    <span className="text-white font-medium group-hover:text-white/70 transition-colors">Profile</span>
                                </Link>
                                <button onClick={() => { logout(); closeMenu(); }} className="text-red-400 font-bold uppercase tracking-widest text-[10px]">
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-6 pt-4">
                                <Link to="/login" onClick={closeMenu} className="bg-white text-black px-10 py-3 rounded-full font-bold">Sign In</Link>
                            </div>
                        )
                    )}
                </div>
            </div>
        </header>
    );
};

export default Navbar;