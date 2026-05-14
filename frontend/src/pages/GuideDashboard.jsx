import { auth } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { Users, Star, DollarSign, Briefcase, Calendar, MapPin, Mail, User, X, Info, Search, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import { useState, useEffect } from 'react';
import DirectChat from '../components/DirectChat';


const GuideDashboard = () => {
    const { user, loading } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [fetchingBookings, setFetchingBookings] = useState(true);
    const [viewingPackage, setViewingPackage] = useState(null);
    const [loadingPkg, setLoadingPkg] = useState(false);
    const [chatBooking, setChatBooking] = useState(null);


    useEffect(() => {
        const fetchBookings = async () => {
            if (user?.uid) {
                try {
                    const token = await auth.currentUser?.getIdToken();
                    const res = await fetch(`/api/bookings/guide/${user.uid}`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (res.ok) {
                        const data = await res.json();
                        setBookings(data);
                    }
                } catch (error) { console.error(error); }
                finally { setFetchingBookings(false); }
            }
        };
        fetchBookings();
    }, [user]);

    const handleViewPackage = async (packageId) => {
        setLoadingPkg(true);
        try {
            const res = await fetch(`/api/packages/${packageId}`);
            if (res.ok) setViewingPackage(await res.json());
        } catch (error) { console.error(error); }
        finally { setLoadingPkg(false); }
    };

    if (loading) return (
        <div className="min-h-screen bg-green-100 flex items-center justify-center">
            <div className="flex flex-col items-center gap-6">
                <div className="w-16 h-16 border-4 border-zinc-100 border-t-[#10b981] rounded-full animate-spin"></div>
                <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-400">Loading Curator Space</p>
            </div>
        </div>
    );

    if (!user) return <Navigate to="/login" />;
    if (user.role !== 'guide') return <Navigate to="/profile" />;

    const totalEarnings = bookings.reduce((sum, b) => sum + (b.totalAmount * 0.1), 0);

    return (
        <div className="min-h-screen bg-green-100 text-black font-sans selection:bg-zinc-800 selection:text-white pt-24 pb-32">
            <div className="max-w-7xl mx-auto px-6">
                
                {/* --- HEADER --- */}
                <div className="mb-20 animate-fade-up">
                    <div className="flex items-center gap-4 mb-4">
                        <span className="w-12 h-[1px] bg-zinc-200"></span>
                        <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#10b981]">Elite Host Access</span>
                    </div>
                    <h1 className="text-5xl md:text-7xl font-medium tracking-tighter leading-none mb-6">
                        Curator <br />
                        <span className="italic underline decoration-zinc-100 underline-offset-8">Station</span>
                    </h1>
                    <p className="text-zinc-400 text-xl font-light">Oversee your island assignments and professional performance.</p>
                </div>

                {/* --- STATS GRID --- */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-24 animate-fade-up" style={{ animationDelay: '0.1s' }}>
                    <div className="p-10 rounded-[3rem] bg-zinc-50 border border-zinc-100 group hover:shadow-xl transition-all duration-700">
                        <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#10b981] shadow-sm mb-12 group-hover:scale-110 transition-transform">
                            <Briefcase size={24} />
                        </div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-400 mb-2">Total Assignments</p>
                        <p className="text-5xl font-medium tracking-tighter">{bookings.length < 10 ? `0${bookings.length}` : bookings.length}</p>
                    </div>

                    <div className="p-10 rounded-[3rem] bg-zinc-50 border border-zinc-100 group hover:shadow-xl transition-all duration-700">
                        <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#10b981] shadow-sm mb-12 group-hover:scale-110 transition-transform">
                            <Users size={24} />
                        </div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-400 mb-2">Upcoming Pax</p>
                        <p className="text-5xl font-medium tracking-tighter">
                            {bookings.filter(b => new Date(b.startDate) >= new Date()).reduce((sum, b) => sum + b.passengers, 0) < 10 ? `0${bookings.filter(b => new Date(b.startDate) >= new Date()).reduce((sum, b) => sum + b.passengers, 0)}` : bookings.filter(b => new Date(b.startDate) >= new Date()).reduce((sum, b) => sum + b.passengers, 0)}
                        </p>
                    </div>

                    <div className="p-10 rounded-[3rem] bg-zinc-50 border border-zinc-100 group hover:shadow-xl transition-all duration-700">
                        <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#10b981] shadow-sm mb-12 group-hover:scale-110 transition-transform">
                            <Star size={24} />
                        </div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-400 mb-2">Service Rating</p>
                        <p className="text-5xl font-medium tracking-tighter">{user.profile?.rating || '4.8'}</p>
                    </div>

                    <div className="p-10 rounded-[3rem] bg-zinc-50 border border-zinc-100 group hover:shadow-xl transition-all duration-700">
                        <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#10b981] shadow-sm mb-12 group-hover:scale-110 transition-transform">
                            <TrendingUp size={24} />
                        </div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-400 mb-2">Authorization Yield</p>
                        <p className="text-5xl font-medium tracking-tighter text-[#10b981]">${totalEarnings.toFixed(0)}</p>
                    </div>
                </div>

                {/* --- ASSIGNMENTS BOARD --- */}
                <div className="animate-fade-up" style={{ animationDelay: '0.2s' }}>
                    <div className="p-10 md:p-16 rounded-[4rem] bg-white border border-zinc-100 shadow-2xl shadow-black/5">
                        <div className="flex justify-between items-center mb-16">
                            <h2 className="text-3xl font-medium tracking-tight">Assignment Ledger</h2>
                            <div className="flex items-center gap-3 px-4 py-2 bg-zinc-50 rounded-full border border-zinc-100 text-[10px] font-bold uppercase tracking-widest">
                                <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse"></span>
                                {bookings.length} Verified Records
                            </div>
                        </div>

                        <div className="space-y-16">
                            {fetchingBookings ? (
                                <p className="text-zinc-400 font-light italic">Syncing with island network...</p>
                            ) : bookings.length === 0 ? (
                                <div className="text-center py-20 border-2 border-dashed border-zinc-100 rounded-[3rem]">
                                    <Calendar size={48} className="mx-auto text-zinc-100 mb-6" />
                                    <p className="text-zinc-400 font-light text-xl">No active departures assigned.</p>
                                </div>
                            ) : (
                                bookings.map((booking) => (
                                    <div key={booking.id} className="group flex flex-col xl:flex-row xl:items-center justify-between gap-12 pb-16 last:pb-0 border-b border-zinc-50 last:border-0 transition-all">
                                        
                                        <div className="flex-1 space-y-6">
                                            <div className="space-y-2">
                                                <h3 
                                                    onClick={() => handleViewPackage(booking.packageId)}
                                                    className="text-3xl font-medium tracking-tighter cursor-pointer hover:text-[#10b981] transition-colors"
                                                >
                                                    {booking.packageName}
                                                </h3>
                                                <div className="flex flex-wrap gap-6 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                                                    <span className="flex items-center gap-2 text-[#10b981] bg-[#10b981]/5 px-3 py-1 rounded-full"><Calendar size={14} /> {new Date(booking.startDate).toLocaleDateString()}</span>
                                                    <span className="flex items-center gap-2 py-1"><Users size={14} /> {booking.passengers} Pax Group</span>
                                                    <button 
                                                        onClick={() => handleViewPackage(booking.packageId)}
                                                        className="flex items-center gap-2 text-black hover:text-[#10b981] transition-colors underline underline-offset-4"
                                                    >
                                                        <Search size={14} /> Review Briefing
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-10 bg-zinc-50/50 rounded-[3rem] border border-zinc-100 group-hover:border-[#10b981]/20 transition-all duration-500">
                                                <div className="space-y-4">
                                                    <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-300">Primary Contact</p>
                                                    <div className="space-y-1">
                                                        <p className="text-xl font-medium tracking-tight flex items-center gap-3">
                                                            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center border border-zinc-200"><User size={14} className="text-[#10b981]" /></div>
                                                            {booking.userName}
                                                        </p>
                                                        <p className="text-sm font-light text-zinc-400 ml-11">{booking.userEmail}</p>
                                                    </div>
                                                    <button 
                                                        onClick={() => setChatBooking(booking)}
                                                        className="mt-4 ml-11 px-6 py-2 bg-black text-white rounded-2xl text-[9px] font-bold uppercase tracking-widest hover:bg-[#10b981] transition-all flex items-center gap-2 w-fit relative"
                                                    >
                                                        <Mail size={12} /> Contact Traveler
                                                        {booking.lastMessageAt > (booking.lastReadGuideAt || 0) && booking.lastSenderId !== user.uid && (
                                                            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
                                                        )}
                                                    </button>
                                                </div>


                                                <div className="space-y-4">
                                                    <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-300">Expedition Metadata</p>
                                                    <div className="flex flex-wrap gap-2">
                                                        <span className="px-4 py-2 bg-white rounded-xl text-[9px] font-bold border border-zinc-100 uppercase tracking-widest">{booking.accommodation}</span>
                                                        <span className="px-4 py-2 bg-white rounded-xl text-[9px] font-bold border border-zinc-100 uppercase tracking-widest text-[#10b981]">{booking.vehicle}</span>
                                                        <span className="px-4 py-2 bg-white rounded-xl text-[9px] font-bold border border-zinc-100 uppercase tracking-widest">{booking.food}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-row xl:flex-col justify-between items-end border-t xl:border-t-0 xl:border-l border-zinc-100 pt-8 xl:pt-4 xl:pl-16 min-w-[200px] gap-8">
                                            <div className="md:text-right">
                                                <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-300 mb-1">Authorization</p>
                                                <div className="flex items-center md:justify-end gap-2 text-[#10b981] font-medium tracking-tighter text-xl uppercase">
                                                    <ShieldCheck size={18} />
                                                    {booking.status}
                                                </div>
                                            </div>
                                            <div className="md:text-right">
                                                <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-300 mb-1">Curator Commission</p>
                                                <p className="text-5xl font-medium tracking-tighter leading-none">${(booking.totalAmount * 0.1).toFixed(0)}</p>
                                                <p className="text-[8px] font-bold uppercase tracking-widest text-zinc-400 mt-2">Verified Yield</p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* --- ASSIGNMENT BRIEFING MODAL --- */}
            {viewingPackage && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-fade-in">
                    <div className="bg-white rounded-[4rem] w-full max-w-4xl max-h-[90vh] overflow-y-auto custom-scrollbar relative p-12 md:p-20 shadow-2xl">
                        <button 
                            onClick={() => setViewingPackage(null)}
                            className="absolute top-12 right-12 text-zinc-300 hover:text-black transition-colors"
                        >
                            <X size={32} />
                        </button>

                        <div className="flex items-center gap-4 mb-6 text-[#10b981]">
                            <Sparkles size={16} />
                            <span className="text-[10px] font-bold uppercase tracking-[0.4em]">Official Briefing</span>
                        </div>
                        <h2 className="text-4xl md:text-6xl font-medium tracking-tighter leading-none mb-12">{viewingPackage.title}</h2>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                            <div className="p-8 rounded-[2rem] bg-zinc-50 border border-zinc-100 space-y-1">
                                <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-400">Timeline</p>
                                <p className="text-2xl font-medium tracking-tight">{viewingPackage.days} Days</p>
                            </div>
                            <div className="p-8 rounded-[2rem] bg-zinc-50 border border-zinc-100 space-y-1">
                                <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-400">Expedition Value</p>
                                <p className="text-2xl font-medium tracking-tight">${viewingPackage.price}</p>
                            </div>
                            <div className="p-8 rounded-[2rem] bg-[#10b981]/5 border border-[#10b981]/10 space-y-1">
                                <p className="text-[9px] font-bold uppercase tracking-widest text-[#10b981]">Managed Access</p>
                                <p className="text-2xl font-medium tracking-tight">Full Security</p>
                            </div>
                        </div>

                        <div className="space-y-12">
                            <div>
                                <h4 className="text-[11px] font-bold uppercase tracking-[0.3em] text-zinc-300 mb-6">Narrative Dossier</h4>
                                <p className="text-zinc-500 font-light text-xl leading-relaxed italic">"{viewingPackage.description}"</p>
                            </div>

                            <div>
                                <h4 className="text-[11px] font-bold uppercase tracking-[0.3em] text-zinc-300 mb-6">Planned Geography</h4>
                                <div className="flex flex-wrap gap-3 mb-12">
                                    {viewingPackage.locations?.map((loc, idx) => (
                                        <span key={idx} className="px-5 py-2 bg-black text-white rounded-xl text-[10px] font-bold uppercase tracking-widest">
                                            {loc.name}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {viewingPackage.images && viewingPackage.images.length > 0 && (
                                <div className="grid grid-cols-3 gap-4 h-48">
                                    {viewingPackage.images.slice(0, 3).map((img, idx) => (
                                        <div key={idx} className="h-full rounded-[2rem] overflow-hidden grayscale hover:grayscale-0 transition-all duration-700">
                                            <img src={img} className="w-full h-full object-cover" />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="mt-16 pt-10 border-t border-zinc-100 flex justify-end">
                            <button 
                                onClick={() => setViewingPackage(null)}
                                className="px-12 py-5 bg-black text-white font-bold rounded-3xl text-[10px] uppercase tracking-widest hover:bg-zinc-800 transition-all"
                            >
                                Finish Review
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Chat Modal */}
            {chatBooking && (
                <DirectChat 
                    bookingId={chatBooking.id}
                    senderId={user.uid}
                    senderName={user.profile?.name || 'Guide'}
                    recipientName={chatBooking.userName || 'Traveler'}
                    onClose={() => setChatBooking(null)}
                    userRole="guide"
                />

            )}

            {/* Loading Mask */}
            {loadingPkg && (

                <div className="fixed inset-0 z-[110] bg-white/40 backdrop-blur-md flex items-center justify-center animate-fade-in">
                    <div className="w-12 h-12 border-4 border-[#10b981] border-t-transparent rounded-full animate-spin"></div>
                </div>
            )}
        </div>
    );
};

export default GuideDashboard;
