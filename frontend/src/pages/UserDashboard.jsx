import { auth } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { Navigate, Link } from 'react-router-dom';
import { Palmtree, Map, Luggage, Clock, ArrowRight, Calendar, User, Activity, X, Info, ShieldCheck, Sparkles, UserCheck, RefreshCw } from 'lucide-react';
import { useState, useEffect } from 'react';
import DirectChat from '../components/DirectChat';


const UserDashboard = () => {
    const { user, loading } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [fetchingBookings, setFetchingBookings] = useState(true);
    const [viewingPackage, setViewingPackage] = useState(null);
    const [activeBooking, setActiveBooking] = useState(null);
    const [loadingPkg, setLoadingPkg] = useState(false);
    const [guideInfos, setGuideInfos] = useState({});
    const [chatBooking, setChatBooking] = useState(null);
    const [selectingGuideFor, setSelectingGuideFor] = useState(null);
    const [availableGuides, setAvailableGuides] = useState([]);
    const [assigningGuide, setAssigningGuide] = useState(false);
    const [guideLanguageFilter, setGuideLanguageFilter] = useState('English');


    const [inquiries, setInquiries] = useState([]);
    const [fetchingInquiries, setFetchingInquiries] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (user?.uid) {
                try {
                    const token = await auth.currentUser?.getIdToken();

                    // Fetch Bookings
                    const bookRes = await fetch(`/api/bookings/user/${user.uid}`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (bookRes.ok) {
                        const data = await bookRes.json();
                        setBookings(data);
                        data.forEach(booking => {
                            if (booking.guideId && !guideInfos[booking.guideId]) {
                                fetchGuideDetails(booking.guideId);
                            }
                        });
                    }

                    // Fetch Inquiries specific to this user
                    const inqRes = await fetch('/api/inquiries/user', {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (inqRes.ok) {
                        const userInquiries = await inqRes.json();
                        setInquiries(userInquiries);
                    }

                } catch (error) {
                    console.error("Error fetching data:", error);
                } finally {
                    setFetchingBookings(false);
                    setFetchingInquiries(false);
                }
            }
        };
        fetchData();
    }, [user]);

    const fetchGuideDetails = async (guideId) => {
        try {
            const res = await fetch(`/api/users/${guideId}`);
            if (res.ok) {
                const guideData = await res.json();
                setGuideInfos(prev => ({ ...prev, [guideId]: guideData }));
            }
        } catch (error) { console.error(error); }
    };

    const handleViewDetails = async (booking) => {
        setLoadingPkg(true);
        setActiveBooking(booking);

        // Handle custom packages that don't exist in the standard packages collection
        if (booking.packageId?.startsWith('custom-')) {
            setViewingPackage({
                id: booking.packageId,
                name: booking.packageName,
                description: `A bespoke journey curated specifically for you. Featuring ${booking.accommodation} accommodation, ${booking.vehicle} transport, and ${booking.food} culinary experiences over ${booking.days} days.`,
                duration: `${booking.days} Days`,
                locations: booking.locations || [],
                highlights: ["Personalized Itinerary", "Private Curator", "Bespoke Movements"],
                images: ["https://images.unsplash.com/photo-1525625232718-daec816012ef?auto=format&fit=crop&q=80"]
            });
            setLoadingPkg(false);
            return;
        }

        try {
            const res = await fetch(`/api/packages/${booking.packageId}`);
            if (res.ok) setViewingPackage(await res.json());
        } catch (error) { console.error(error); }
        finally { setLoadingPkg(false); }
    };

    const fetchGuidesByLanguage = async (lang) => {
        try {
            const res = await fetch(`/api/users/guides?language=${lang}`);
            if (res.ok) {
                setAvailableGuides(await res.json());
            }
        } catch (error) { console.error(error); }
    };

    const handleSelectGuideClick = async (booking) => {
        setSelectingGuideFor(booking);
        const lang = booking.language || 'English';
        setGuideLanguageFilter(lang);
        fetchGuidesByLanguage(lang);
    };

    const handleAssignGuide = async (guideId) => {
        if (!selectingGuideFor) return;
        setAssigningGuide(true);
        try {
            const token = await auth.currentUser?.getIdToken();
            const res = await fetch(`/api/bookings/${selectingGuideFor.id}/guide`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ guideId })
            });
            if (res.ok) {
                setBookings(prev => prev.map(b => b.id === selectingGuideFor.id ? { ...b, guideId } : b));
                if (activeBooking && activeBooking.id === selectingGuideFor.id) {
                    setActiveBooking(prev => ({ ...prev, guideId }));
                }
                fetchGuideDetails(guideId);
                setSelectingGuideFor(null);
            }
        } catch (error) { console.error(error); }
        finally { setAssigningGuide(false); }
    };

    const handleRemoveGuide = async (bookingId) => {
        if (!window.confirm("Are you sure you want to unassign the curator from this expedition?")) return;
        try {
            const token = await auth.currentUser?.getIdToken();
            const res = await fetch(`/api/bookings/${bookingId}/guide`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ guideId: null })
            });
            if (res.ok) {
                setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, guideId: null } : b));
                if (activeBooking && activeBooking.id === bookingId) {
                    setActiveBooking(prev => ({ ...prev, guideId: null }));
                }
            }
        } catch (error) { console.error("Error removing guide", error); }
    };

    const [extendingBooking, setExtendingBooking] = useState(null);
    const [extDays, setExtDays] = useState(1);
    const [extensionNotes, setExtensionNotes] = useState('');

    const handleExtend = async (booking) => {
        setLoadingPkg(true);
        try {
            const cost = extDays * 150;
            const response = await fetch('/api/payment/create-extension-session', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${await auth.currentUser.getIdToken()}`
                },
                body: JSON.stringify({
                    bookingId: booking.id,
                    packageName: booking.packageName,
                    additionalDays: extDays,
                    additionalCost: cost,
                    notes: extensionNotes
                })
            });
            const data = await response.json();
            if (data.url) window.location.href = data.url;
        } catch (error) { console.error(error); }
        finally { setLoadingPkg(false); }
    };


    const handleUpdateInquiryStatus = async (inqId, status) => {
        if (status === 'cancelled' && !window.confirm("Are you sure you want to cancel this request?")) return;
        setFetchingInquiries(true);
        try {
            const token = await auth.currentUser?.getIdToken();
            const res = await fetch(`/api/inquiries/${inqId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            });
            if (res.ok) {
                setInquiries(prev => prev.map(i => i.id === inqId ? { ...i, status } : i));
            }
        } catch (error) { console.error("Error updating inquiry", error); }
        finally { setFetchingInquiries(false); }
    };


    if (loading) return (
        <div className="min-h-screen bg-green-100 flex items-center justify-center">
            <div className="flex flex-col items-center gap-6">
                <div className="w-16 h-16 border-4 border-zinc-100 border-t-[#10b981] rounded-full animate-spin"></div>
                <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-400">Personalizing Space</p>
            </div>
        </div>
    );

    if (!user) return <Navigate to="/login" />;
    if (user.role !== 'traveler') return <Navigate to="/profile" />;

    return (
        <div className="min-h-screen bg-green-100 text-black font-sans selection:bg-zinc-800 selection:text-white pt-24 pb-32">
            <div className="max-w-7xl mx-auto px-6">

                {/* --- HEADER --- */}
                <div className="mb-20 animate-fade-up">
                    <div className="flex items-center gap-4 mb-4">
                        <span className="w-12 h-[1px] bg-zinc-200"></span>
                        <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#10b981]">Traveler Sanctuary</span>
                    </div>
                    <h1 className="text-5xl md:text-7xl font-medium tracking-tighter leading-none mb-6">
                        Ayubowan, <br />
                        <span className="">{user.profile?.name || 'Explorer'}</span>
                    </h1>
                    <p className="text-zinc-400 text-xl font-light">Explore your curated expeditions and island footprints.</p>
                </div>

                {/* --- STATS GRID --- */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-24 animate-fade-up" style={{ animationDelay: '0.1s' }}>
                    <div className="p-10 rounded-[3rem] bg-zinc-50 border border-zinc-100 group hover:shadow-xl transition-all duration-700">
                        <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#10b981] shadow-sm mb-12 group-hover:scale-110 transition-transform">
                            <Map size={24} />
                        </div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-400 mb-2">Saved Routes</p>
                        <p className="text-5xl font-medium tracking-tighter">03</p>
                    </div>

                    <div className="p-10 rounded-[3rem] bg-zinc-50 border border-zinc-100 group hover:shadow-xl transition-all duration-700">
                        <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#10b981] shadow-sm mb-12 group-hover:scale-110 transition-transform">
                            <Palmtree size={24} />
                        </div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-400 mb-2">Expeditions</p>
                        <p className="text-5xl font-medium tracking-tighter">{bookings.length < 10 ? `0${bookings.length}` : bookings.length}</p>
                    </div>

                    <div className="p-10 rounded-[3rem] bg-zinc-50 border border-zinc-100 group hover:shadow-xl transition-all duration-700">
                        <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#10b981] shadow-sm mb-12 group-hover:scale-110 transition-transform">
                            <Clock size={24} />
                        </div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-400 mb-2">Active Plans</p>
                        <p className="text-5xl font-medium tracking-tighter">
                            {bookings.filter(b => new Date(b.startDate) >= new Date()).length < 10 ? `0${bookings.filter(b => new Date(b.startDate) >= new Date()).length}` : bookings.filter(b => new Date(b.startDate) >= new Date()).length}
                        </p>
                    </div>

                    <div className="p-10 rounded-[3rem] bg-zinc-50 border border-zinc-100 group hover:shadow-xl transition-all duration-700">
                        <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#10b981] shadow-sm mb-12 group-hover:scale-110 transition-transform">
                            <Luggage size={24} />
                        </div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-400 mb-2">Destinations</p>
                        <p className="text-5xl font-medium tracking-tighter">12</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                    {/* --- BOOKINGS LIST --- */}
                    <div className="lg:col-span-8 animate-fade-up" style={{ animationDelay: '0.2s' }}>
                        <div className="p-10 md:p-16 rounded-[4rem] bg-white border border-zinc-100 shadow-2xl shadow-black/5">
                            <h2 className="text-3xl font-medium tracking-tight mb-12">Departure Board</h2>

                            <div className="space-y-12">
                                {fetchingBookings ? (
                                    <div className="flex items-center gap-4 text-zinc-300">
                                        <div className="w-5 h-5 border-2 border-t-[#10b981] rounded-full animate-spin"></div>
                                        <p className="text-lg font-light italic text-zinc-400">Retrieving dossiers...</p>
                                    </div>
                                ) : bookings.length === 0 ? (
                                    <div className="text-center py-20 border-2 border-dashed border-zinc-100 rounded-[3rem]">
                                        <Luggage size={48} className="mx-auto text-zinc-100 mb-6" />
                                        <p className="text-zinc-400 font-light text-xl mb-8">No footprints found yet.</p>
                                        <Link to="/packagecatalog" className="inline-flex items-center gap-4 px-10 py-5 bg-black text-white font-bold rounded-3xl text-[10px] uppercase tracking-widest hover:bg-zinc-800 transition-all">
                                            Begin Your First Expedition <ArrowRight size={16} />
                                        </Link>
                                    </div>
                                ) : (
                                    bookings.map((booking) => (
                                        <div key={booking.id} className="group flex flex-col md:flex-row md:items-center justify-between gap-8 pb-12 border-b border-zinc-50 last:border-0 last:pb-0">
                                            <div className="space-y-4">
                                                <div className="flex items-center gap-3">
                                                    <span className="w-2 h-2 rounded-full bg-[#10b981]"></span>
                                                    <h3
                                                        onClick={() => handleViewDetails(booking)}
                                                        className="text-2xl font-medium tracking-tight cursor-pointer hover:text-[#10b981] transition-colors"
                                                    >
                                                        {booking.packageName}
                                                    </h3>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-6 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                                                    <div className="flex items-center gap-2"><Calendar size={14} className="text-[#10b981]" /> {new Date(booking.startDate).toLocaleDateString()}</div>
                                                    <div className="flex items-center gap-2 border-l border-zinc-100 pl-6"><Activity size={14} className="text-[#10b981]" /> {booking.passengers} Pax</div>
                                                    <div className="flex items-center gap-2 border-l border-zinc-100 pl-6 bg-zinc-50 px-3 py-1 rounded-full text-black">{booking.days || 7} Days</div>
                                                </div>

                                                {booking.guideId ? (
                                                    guideInfos[booking.guideId] && (
                                                        <div className="flex flex-wrap items-center gap-4 py-2">
                                                            <div className="flex items-center gap-3 px-4 py-2 bg-zinc-50 rounded-2xl w-fit border border-zinc-100 group-hover:border-[#10b981]/20 transition-all">
                                                                <div className="w-6 h-6 rounded-full overflow-hidden grayscale group-hover:grayscale-0 transition-all">
                                                                    <img src={guideInfos[booking.guideId].profilePicture || ''} className="w-full h-full object-cover" />
                                                                </div>
                                                                <span className="text-[9px] font-bold text-black uppercase tracking-widest">Curator: {guideInfos[booking.guideId].name}</span>
                                                            </div>
                                                            <button
                                                                onClick={() => setChatBooking(booking)}
                                                                className="px-4 py-2 bg-black text-white rounded-2xl text-[8px] font-bold uppercase tracking-widest hover:bg-[#10b981] transition-all flex items-center gap-2 relative"
                                                            >
                                                                <Sparkles size={10} /> Chat
                                                                {booking.lastMessageAt > (booking.lastReadTravelerAt || 0) && booking.lastSenderId !== user.uid && (
                                                                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
                                                                )}
                                                            </button>
                                                            <button
                                                                onClick={() => handleViewDetails(booking)}
                                                                className="px-4 py-2 bg-zinc-50 text-black border border-zinc-100 rounded-2xl text-[8px] font-bold uppercase tracking-widest hover:bg-black hover:text-white transition-all flex items-center gap-2"
                                                            >
                                                                <Luggage size={10} /> {booking.extended ? 'View Dossier' : 'Extend'}
                                                            </button>
                                                            <button
                                                                onClick={(e) => { e.stopPropagation(); handleRemoveGuide(booking.id); }}
                                                                className="px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-2xl text-[8px] font-bold uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all flex items-center gap-2 ml-auto"
                                                            >
                                                                <X size={10} /> Remove
                                                            </button>
                                                        </div>
                                                    )
                                                ) : (
                                                    <div className="flex flex-wrap items-center gap-4 py-2">
                                                        <button
                                                            onClick={() => handleSelectGuideClick(booking)}
                                                            className="px-4 py-2 bg-black text-white rounded-2xl text-[8px] font-bold uppercase tracking-widest hover:bg-[#10b981] transition-all flex items-center gap-2"
                                                        >
                                                            <UserCheck size={10} /> Need Curator Assignment
                                                        </button>
                                                        <button
                                                            onClick={() => handleViewDetails(booking)}
                                                            className="px-4 py-2 bg-zinc-50 text-black border border-zinc-100 rounded-2xl text-[8px] font-bold uppercase tracking-widest hover:bg-black hover:text-white transition-all flex items-center gap-2"
                                                        >
                                                            <Luggage size={10} /> {booking.extended ? 'View Dossier' : 'Extend'}
                                                        </button>
                                                    </div>
                                                )}


                                            </div>

                                            <div className="flex items-center gap-12 md:text-right">
                                                <div>
                                                    <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-300 mb-1">Authorization</p>
                                                    <p className="text-xl font-medium text-[#10b981] tracking-tighter uppercase">{booking.status === 'confirmed' ? 'PAID' : booking.status}</p>
                                                </div>
                                                <div>
                                                    <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-300 mb-1">Total Cost</p>
                                                    <p className="text-3xl font-medium tracking-tighter">${booking.totalAmount}</p>
                                                </div>
                                                <button
                                                    onClick={() => handleViewDetails(booking)}
                                                    className="w-12 h-12 rounded-2xl bg-zinc-50 flex items-center justify-center text-zinc-300 hover:bg-[#10b981] hover:text-white transition-all group/btn shadow-sm"
                                                >
                                                    <Info size={20} className="group-hover/btn:rotate-12 transition-transform" />
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* --- CUSTOM REQUESTS --- */}
                        <div className="mt-16 p-10 md:p-16 rounded-[4rem] bg-zinc-50/50 border border-zinc-100 shadow-xl shadow-black/5 animate-fade-up">
                            <h2 className="text-3xl font-medium tracking-tight mb-12 flex items-center gap-4">
                                Personal Request Dossier
                                <span className="text-[10px] font-bold uppercase tracking-widest bg-black text-white px-4 py-1.5 rounded-full">Proposals</span>
                            </h2>

                            <div className="space-y-10">
                                {fetchingInquiries ? (
                                    <p className="text-zinc-400 font-light italic">Analyzing request channels...</p>
                                ) : inquiries.filter(i => i.type === 'custom_package_builder').length === 0 ? (
                                    <p className="text-zinc-400 font-light italic">No custom expeditions currently in review.</p>
                                ) : (
                                    inquiries.filter(i => i.type === 'custom_package_builder').map((inq) => (
                                        <div key={inq.id} className="group p-8 bg-white border border-zinc-100 rounded-[2.5rem] hover:shadow-xl transition-all duration-700">
                                            <div className="flex flex-col md:flex-row justify-between gap-8">
                                                <div className="space-y-4">
                                                    <div className="flex items-center gap-3">
                                                        <span className={`w-2 h-2 rounded-full ${inq.status === 'quoted' ? 'bg-[#10b981]' : 'bg-zinc-200 animate-pulse'}`}></span>
                                                        <h3 className="text-xl font-medium tracking-tight">{inq.subject}</h3>
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-6 text-[9px] font-bold uppercase tracking-widest text-zinc-400">
                                                        <span>{inq.details?.locations?.join(' → ')}</span>
                                                        <span className="border-l border-zinc-100 pl-6">{inq.details?.duration} Days</span>
                                                        <span className="border-l border-zinc-100 pl-6">{inq.details?.accommodation} Level</span>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-8">
                                                    {inq.status === 'quoted' ? (
                                                        <div className="flex flex-col items-end gap-6">
                                                            <div className="flex items-center gap-8">
                                                                <div className="text-right">
                                                                    <p className="text-[9px] font-bold uppercase tracking-widest text-[#10b981] mb-1">Authenticated Price</p>
                                                                    <p className="text-3xl font-medium tracking-tighter">${inq.quotedPrice}</p>
                                                                    {inq.suggestedDetails?.duration && inq.suggestedDetails.duration !== inq.details?.duration && (
                                                                        <p className="text-[8px] font-black uppercase text-orange-500 mt-1 italic">Suggested: {inq.suggestedDetails.duration} days</p>
                                                                    )}
                                                                </div>
                                                                <div className="flex flex-col gap-2">
                                                                    <Link
                                                                        to={`/custom-booking/${inq.id}`}
                                                                        className="px-8 py-3 bg-black text-white font-bold rounded-2xl text-[10px] uppercase tracking-widest hover:bg-[#10b981] transition-all flex items-center justify-center gap-3 group/btn"
                                                                    >
                                                                        Accept & Checkout
                                                                        <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                                                                    </Link>
                                                                    <button
                                                                        onClick={() => handleUpdateInquiryStatus(inq.id, 'cancelled')}
                                                                        className="px-8 py-2 bg-white text-zinc-400 border border-zinc-100 font-bold rounded-2xl text-[9px] uppercase tracking-widest hover:bg-red-50 hover:text-red-500 hover:border-red-100 transition-all flex items-center justify-center gap-3 group/btn"
                                                                    >
                                                                        Decline Proposal
                                                                        <X size={12} />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                            {inq.adminMessage && (
                                                                <div className="max-w-md p-6 bg-zinc-50 rounded-[2rem] border-l-4 border-[#10b981] text-xs text-zinc-600 leading-relaxed italic animate-fade-in">
                                                                    <span className="text-[8px] font-black uppercase tracking-widest text-zinc-400 block mb-2 not-italic">Message from Curator:</span>
                                                                    "{inq.adminMessage}"
                                                                </div>
                                                            )}
                                                        </div>
                                                    ) : (inq.status === 'cancelled' || inq.status === 'declined' || inq.status === 'rejected') ? (
                                                        <div className="text-right">
                                                            <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-300 mb-1">Dossier Status</p>
                                                            <div className="px-6 py-3 bg-red-50 border border-red-100 rounded-2xl text-[10px] font-black uppercase text-red-400 tracking-widest flex items-center gap-3">
                                                                <X size={14} />
                                                                Cancelled
                                                            </div>
                                                        </div>
                                                    ) : inq.status === 'closed' ? (
                                                        <div className="flex items-center gap-6">
                                                            <div className="text-right">
                                                                <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-300 mb-1">Dossier Status</p>
                                                                <div className="px-6 py-3 bg-[#10b981]/10 border border-[#10b981]/20 rounded-2xl text-[10px] font-black uppercase text-[#10b981] tracking-widest flex items-center gap-3">
                                                                    <ShieldCheck size={14} />
                                                                    Secured
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-3">
                                                                {/* Find the corresponding booking to allow chat/view directly */}
                                                                {(() => {
                                                                    const b = bookings.find(x => x.inquiryId === inq.id);
                                                                    if (b) {
                                                                        return (
                                                                            <>
                                                                                <button
                                                                                    onClick={() => handleViewDetails(b)}
                                                                                    className="w-12 h-12 rounded-2xl bg-zinc-50 flex items-center justify-center text-zinc-300 hover:bg-black hover:text-white transition-all shadow-sm"
                                                                                    title="View Bespoke Dossier"
                                                                                >
                                                                                    <Info size={18} />
                                                                                </button>
                                                                                {b.guideId && (
                                                                                    <button
                                                                                        onClick={() => setChatBooking(b)}
                                                                                        className="w-12 h-12 rounded-2xl bg-black text-white flex items-center justify-center hover:bg-[#10b981] transition-all shadow-xl"
                                                                                        title="Chat with Curator"
                                                                                    >
                                                                                        <Sparkles size={18} />
                                                                                    </button>
                                                                                )}
                                                                            </>
                                                                        );
                                                                    }
                                                                    return null;
                                                                })()}
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="text-right">
                                                            <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-300 mb-1">Protocol Status</p>
                                                            <div className="px-4 py-2 bg-zinc-50 border border-zinc-100 rounded-xl text-[10px] font-black uppercase text-zinc-400 tracking-widest flex items-center gap-2">
                                                                <RefreshCw size={12} className="animate-spin" />
                                                                Awaiting Curator Price
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>


                    {/* --- RECOMMENDATIONS --- */}
                    <div className="lg:col-span-4 space-y-8 animate-fade-up" style={{ animationDelay: '0.4s' }}>
                        <div className="p-10 rounded-[3rem] bg-zinc-50 border border-zinc-100 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none -rotate-12">
                                <Sparkles size={120} />
                            </div>
                            <h3 className="text-xl font-medium tracking-tight mb-8">Island Recommendations</h3>

                            <div className="space-y-10">
                                <div className="space-y-6">
                                    <div className="aspect-[16/10] rounded-[2.5rem] overflow-hidden grayscale hover:grayscale-0 transition-all duration-1000">
                                        <img src="https://images.unsplash.com/photo-1612862862126-865765df2ded?q=80&w=1074&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" alt="Sigiriya" />
                                    </div>
                                    <div className="space-y-2">
                                        <h4 className="text-lg font-medium">Sigiriya Heritage</h4>
                                        <p className="text-zinc-500 text-xs font-light leading-relaxed">Experience a private high-tea at the peak of the Lion's Rock fortress.</p>
                                    </div>
                                </div>
                                <Link to="/packagecatalog" className="w-full py-6 bg-black text-white font-bold rounded-3xl flex items-center justify-center gap-4 text-[11px] uppercase tracking-widest hover:bg-zinc-800 transition-all group/btn">
                                    Explore Reserve <ArrowRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- DOSSIER MODAL --- */}
            {viewingPackage && activeBooking && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-fade-in">
                    <div className="bg-white rounded-[4rem] w-full max-w-5xl max-h-[90vh] overflow-y-auto custom-scrollbar relative p-12 md:p-20 shadow-2xl">
                        <button
                            onClick={() => { setViewingPackage(null); setActiveBooking(null); }}
                            className="absolute top-12 right-12 text-zinc-300 hover:text-black transition-colors"
                        >
                            <X size={32} />
                        </button>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                            <div className="lg:col-span-7">
                                <div className="flex items-center gap-4 mb-6">
                                    <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#10b981]">Confirmed Expedition</span>
                                    <span className="w-8 h-[1px] bg-zinc-200"></span>
                                </div>
                                <h2 className="text-4xl md:text-6xl font-medium tracking-tighter leading-none mb-12">{activeBooking.packageName}</h2>

                                <div className="space-y-8 p-10 bg-zinc-50/50 rounded-[3rem] border border-zinc-100">
                                    <div className="grid grid-cols-2 gap-8">
                                        <div>
                                            <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 mb-2">Timeline</p>
                                            <p className="font-medium text-xl">{new Date(activeBooking.startDate).toLocaleDateString('en-US', { dateStyle: 'long' })}</p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 mb-2">Travel Party</p>
                                            <p className="font-medium text-xl">{activeBooking.passengers} Adults</p>
                                        </div>
                                    </div>
                                    <div className="pt-8 border-t border-zinc-100 grid grid-cols-2 gap-8">
                                        <div>
                                            <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 mb-2">Accommodation / Logistics</p>
                                            <p className="font-medium text-lg capitalize">{activeBooking.accommodation} Level / {activeBooking.vehicle}</p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 mb-2">Language Service</p>
                                            <p className="font-medium text-lg">{activeBooking.language || 'English'}</p>
                                        </div>
                                    </div>
                                </div>

                                {activeBooking.guideId ? (
                                    guideInfos[activeBooking.guideId] && (
                                        <div className="mt-8 flex items-center gap-6 p-8 bg-[#10b981]/5 rounded-[2.5rem] border border-[#10b981]/10">
                                            <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-sm grayscale">
                                                <img src={guideInfos[activeBooking.guideId].profilePicture || ''} className="w-full h-full object-cover" />
                                            </div>
                                            <div>
                                                <p className="text-[9px] font-bold uppercase tracking-widest text-[#10b981] mb-1">Assigned Curator</p>
                                                <p className="text-xl font-medium">{guideInfos[activeBooking.guideId].name}</p>
                                                <div className="flex items-center gap-4 mt-2">
                                                    <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-[0.2em]">{guideInfos[activeBooking.guideId].rating || '4.9'} Professional Rating</p>
                                                    <button
                                                        onClick={() => setChatBooking(activeBooking)}
                                                        className="flex items-center gap-2 text-[#10b981] text-[10px] font-bold uppercase tracking-widest border-b border-[#10b981]/30 hover:border-[#10b981] transition-all relative"
                                                    >
                                                        Open Channel
                                                        {activeBooking.lastMessageAt > (activeBooking.lastReadTravelerAt || 0) && activeBooking.lastSenderId !== user.uid && (
                                                            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                                                        )}
                                                    </button>
                                                    <button
                                                        onClick={() => handleRemoveGuide(activeBooking.id)}
                                                        className="flex items-center gap-2 text-red-500 text-[10px] font-bold uppercase tracking-widest border-b border-red-200 hover:border-red-500 transition-all ml-4"
                                                    >
                                                        Unassign Curator
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                ) : (
                                    <div className="mt-8 flex items-center gap-6 p-8 border border-zinc-100 border-dashed rounded-[2.5rem]">
                                        <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-sm flex items-center justify-center bg-zinc-50 text-zinc-300">
                                            <UserCheck size={28} />
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 mb-1">Pending Assignment</p>
                                            <p className="text-xl font-medium mb-3">No Curator Assigned Yet</p>
                                            <button
                                                onClick={() => { setViewingPackage(null); handleSelectGuideClick(activeBooking); }}
                                                className="px-6 py-2 bg-black text-white rounded-2xl text-[9px] font-bold uppercase tracking-widest hover:bg-[#10b981] transition-all flex items-center gap-2"
                                            >
                                                Assign Now
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="lg:col-span-5 flex flex-col pt-4">
                                <h4 className="text-[11px] font-bold uppercase tracking-[0.3em] text-zinc-300 mb-6">Briefing Narrative</h4>
                                <p className="text-zinc-500 font-light text-lg leading-relaxed mb-12 italic">"{viewingPackage.description}"</p>

                                <h4 className="text-[11px] font-bold uppercase tracking-[0.3em] text-zinc-300 mb-6">Expedition Landmarks</h4>
                                <div className="flex flex-wrap gap-3 mb-12">
                                    {viewingPackage.locations?.map((loc, idx) => (
                                        <span key={idx} className="px-4 py-2 bg-zinc-50 rounded-xl text-[10px] font-bold text-black uppercase tracking-widest border border-zinc-100">
                                            {loc.name}
                                        </span>
                                    ))}
                                </div>

                                {!activeBooking.extended && (
                                    <div className="mt-auto pt-10 border-t border-zinc-100 flex flex-col gap-10">
                                        <div className="p-8 rounded-3xl bg-zinc-50 border border-zinc-100 space-y-8">
                                            <div className="flex items-center justify-between">
                                                <h5 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Expedition Extension</h5>
                                                <div className="flex items-center gap-4 bg-white px-6 py-3 rounded-2xl border border-zinc-100">
                                                    <button onClick={() => setExtDays(Math.max(1, extDays - 1))} className="text-xl font-light hover:text-[#10b981]">-</button>
                                                    <span className="text-xl font-medium w-8 text-center">{extDays}</span>
                                                    <button onClick={() => setExtDays(Math.max(1, extDays + 1))} className="text-xl font-light hover:text-[#10b981]">+</button>
                                                </div>
                                            </div>

                                            <div className="space-y-4">
                                                <label className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 ml-2">Customization Request (Optional)</label>
                                                <textarea
                                                    value={extensionNotes}
                                                    onChange={(e) => setExtensionNotes(e.target.value)}
                                                    placeholder="Explain your goals for these extra days... (e.g., Visiting specific landmarks and clients)"
                                                    className="w-full bg-white border border-zinc-100 rounded-3xl p-6 text-sm font-light focus:ring-2 focus:ring-[#10b981]/10 outline-none resize-none h-32"
                                                />
                                            </div>

                                            <div className="flex items-center gap-8 pt-4 border-t border-zinc-100">
                                                <div className="flex-1">
                                                    <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Extension Premium</p>
                                                    <p className="text-2xl font-medium tracking-tighter">${extDays * 150}</p>
                                                </div>
                                                <button
                                                    onClick={() => handleExtend(activeBooking)}
                                                    className="px-10 py-5 bg-black text-white text-[10px] font-bold uppercase tracking-widest rounded-2xl hover:bg-[#10b981] transition-all flex items-center gap-4"
                                                >
                                                    Confirm Extension <ArrowRight size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="flex justify-between items-end mt-4 mt-auto">
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-1">Authorization Value</p>
                                        <p className="text-5xl font-medium tracking-tighter text-[#10b981]">${activeBooking.totalAmount}</p>
                                    </div>
                                    <div className="flex items-center gap-2 text-[#10b981]">
                                        <ShieldCheck size={20} />
                                        <span className="text-[9px] font-bold uppercase tracking-widest underline underline-offset-4 cursor-pointer">Verify Integrity</span>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Chat Modal */}
            {chatBooking && (
                <DirectChat
                    bookingId={chatBooking.id}
                    senderId={user.uid}
                    senderName={user.profile?.name || 'Traveler'}
                    recipientName={guideInfos[chatBooking.guideId]?.name || 'Guide'}
                    onClose={() => setChatBooking(null)}
                    userRole="traveler"
                />
            )}


            {/* Loading Mask */}
            {loadingPkg && (

                <div className="fixed inset-0 z-[110] bg-white/40 backdrop-blur-md flex items-center justify-center animate-fade-in">
                    <div className="w-12 h-12 border-4 border-[#10b981] border-t-transparent rounded-full animate-spin"></div>
                </div>
            )}

            {/* Guide Selection Modal */}
            {selectingGuideFor && (
                <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-fade-in">
                    <div className="bg-white rounded-[3rem] w-full max-w-2xl overflow-hidden relative p-12 custom-scrollbar">
                        <button onClick={() => setSelectingGuideFor(null)} className="absolute top-8 right-8 text-black/20 hover:text-black transition-colors">
                            <X size={24} />
                        </button>
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                            <h3 className="text-3xl font-medium tracking-tight">Select a Curator</h3>
                            <select
                                value={guideLanguageFilter}
                                onChange={(e) => {
                                    setGuideLanguageFilter(e.target.value);
                                    fetchGuidesByLanguage(e.target.value);
                                }}
                                className="bg-zinc-50 border border-zinc-100 rounded-2xl py-3 px-6 text-sm font-medium focus:ring-2 focus:ring-[#10b981]/10 outline-none appearance-none cursor-pointer"
                            >
                                <option>English</option>
                                <option>Russian</option>
                                <option>French</option>
                                <option>German</option>
                                <option>Chinese</option>
                            </select>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[60vh] overflow-y-auto pr-4 custom-scrollbar">
                            {availableGuides.length === 0 ? (
                                <p className="text-zinc-500 font-light text-lg">No curators available for {guideLanguageFilter} right now.</p>
                            ) : (
                                availableGuides.map(guide => (
                                    <div key={guide.id} className="p-6 rounded-3xl border border-zinc-100 flex flex-col items-center text-center gap-4 hover:border-[#10b981] transition-all cursor-pointer group" onClick={() => handleAssignGuide(guide.id)}>
                                        <div className="w-20 h-20 rounded-full overflow-hidden grayscale group-hover:grayscale-0 transition-all border-2 border-transparent group-hover:border-[#10b981]">
                                            {guide.profilePicture ? <img src={guide.profilePicture} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-zinc-50 flex items-center justify-center text-zinc-300"><UserCheck size={24} /></div>}
                                        </div>
                                        <div>
                                            <h4 className="text-lg font-medium">{guide.name}</h4>
                                            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#10b981]">{guide.rating} ⭐ Rating</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                        {assigningGuide && (
                            <div className="absolute inset-0 bg-white/50 backdrop-blur-sm flex items-center justify-center">
                                <div className="w-10 h-10 border-4 border-[#10b981] border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserDashboard;
