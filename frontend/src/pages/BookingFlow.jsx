import { auth } from '../lib/firebase';
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Users, Car, Palmtree, UserCheck, CreditCard, ChevronRight, ChevronLeft, CalendarClock, ShieldCheck, Eye, X, Utensils, CheckCircle2 } from 'lucide-react';

const STEPS = [
    { id: 1, title: 'Trip Details' },
    { id: 2, title: 'Travel Options' },
    { id: 3, title: 'Guide Selection' },
    { id: 4, title: 'Review & Pay' }
];

const PRICING_DEFAULT = {
    accommodations: { standard: 0, luxury: 150, premium: 300 },
    vehicles: { car: 30, tuktuk: 15, bus: 80 },
    foods: { none: 0, local: 20, international: 50 }
};

const BookingFlow = () => {
    const { packageId } = useParams();
    const navigate = useNavigate();
    const { user, loading: authLoading } = useAuth();
    const [pkg, setPkg] = useState(null);
    const [pricing, setPricing] = useState(PRICING_DEFAULT);

    // Initial check
    if (!authLoading && !user) return <Navigate to="/login" replace />;

    // Stepper State
    const [currentStep, setCurrentStep] = useState(1);
    const [loading, setLoading] = useState(true);
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);

    // Form State
    const [passengers, setPassengers] = useState(1);
    const [startDate, setStartDate] = useState('');
    const [accommodation, setAccommodation] = useState('standard');
    const [vehicle, setVehicle] = useState('car');
    const [food, setFood] = useState('local');
    const [language, setLanguage] = useState('English');
    const [selectedGuide, setSelectedGuide] = useState(null);
    const [viewingGuide, setViewingGuide] = useState(null);
    const [guides, setGuides] = useState([]);

    useEffect(() => {
        const fetchPackageAndPricing = async () => {
            try {
                const [pkgRes, pricingRes] = await Promise.all([
                    fetch(`/api/packages/${packageId}`),
                    fetch('/api/settings/pricing')
                ]);

                if (pkgRes.ok) setPkg(await pkgRes.json());
                if (pricingRes.ok) setPricing(await pricingRes.json());
            } catch (error) {
                console.error("Error fetching data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchPackageAndPricing();
    }, [packageId]);

    useEffect(() => {
        if (currentStep === 3) {
            const fetchGuides = async () => {
                try {
                    const res = await fetch(`/api/users/guides?language=${language}`);
                    if (res.ok) setGuides(await res.json());
                } catch (e) { console.error(e); }
            };
            setSelectedGuide(null);
            fetchGuides();
        }
    }, [currentStep, language]);

    const handleNext = () => { if (currentStep < 4) setCurrentStep(currentStep + 1); window.scrollTo(0, 0); };
    const handlePrev = () => { if (currentStep > 1) setCurrentStep(currentStep - 1); window.scrollTo(0, 0); };

    const handlePayment = async () => {
        try {
            setIsProcessingPayment(true);
            if (!user) {
                alert("Please log in to continue booking.");
                setIsProcessingPayment(false);
                return;
            }
            const token = await auth.currentUser.getIdToken();
            const payload = {
                packageId: pkg.id,
                packageName: pkg.title,
                totalCalculated,
                passengers,
                startDate,
                days: pkg.days,
                accommodation,
                vehicle,
                food,
                language,
                guideId: selectedGuide
            };
            const response = await fetch('/api/payment/create-checkout-session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(payload)
            });


            if (!response.ok) throw new Error('Payment initialization failed');
            const data = await response.json();
            if (data.url) {
                sessionStorage.setItem('recentBookingPayload', JSON.stringify(payload));
                window.location.href = data.url;
            }
        } catch (error) {
            console.error(error);
            alert("Payment could not be started.");
            setIsProcessingPayment(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-green-100 flex items-center justify-center">
            <div className="flex flex-col items-center gap-6">
                <div className="w-16 h-16 border-4 border-zinc-100 border-t-[#10b981] rounded-full animate-spin"></div>
                <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-400">Loading Experience</p>
            </div>
        </div>
    );

    if (!pkg) return <div className="min-h-screen bg-green-100 pt-32 text-center text-xl font-medium">Experience Not Found</div>;

    const basePrice = pkg.price;
    const days = pkg.days;
    const additionalAccommodation = pricing.accommodations[accommodation] * days;
    const vehiclePrice = pricing.vehicles[vehicle] * days;
    const foodPrice = pricing.foods[food] * days * passengers;
    const totalCalculated = (basePrice * passengers) + additionalAccommodation + vehiclePrice + foodPrice;

    return (
        <div className="min-h-screen bg-green-100 text-black font-sans selection:bg-zinc-800 selection:text-white pt-24 pb-32">
            <div className="max-w-6xl mx-auto px-6">

                {/* --- HEADER --- */}
                <div className="mb-20 animate-fade-up">
                    <div className="flex items-center gap-4 mb-4">
                        <span className="w-12 h-[1px] bg-zinc-200"></span>
                        <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#10b981]">Reservations</span>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-medium tracking-tighter text-black mb-6">
                        Configure Your <br />
                        <span className="italic underline decoration-zinc-100 underline-offset-8">Bespoke</span> Journey
                    </h1>
                    <p className="text-zinc-400 text-lg font-light">{pkg.title} / {pkg.days} Days Exclusive</p>
                </div>

                {/* --- STEPS --- (Simplified Editorial Style) */}
                <div className="flex flex-wrap gap-8 md:gap-16 mb-24 animate-fade-up" style={{ animationDelay: '0.1s' }}>
                    {STEPS.map((step) => (
                        <div key={step.id} className="flex items-center gap-4 shrink-0">
                            <div className={`w-10 h-10 rounded-full border flex items-center justify-center text-[11px] font-bold transition-all duration-500 ${currentStep >= step.id ? 'bg-[#10b981] border-[#10b981] text-white' : 'bg-transparent border-zinc-100 text-zinc-300'}`}>
                                {currentStep > step.id ? <CheckCircle2 size={16} /> : `0${step.id}`}
                            </div>
                            <span className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors duration-500 ${currentStep >= step.id ? 'text-black' : 'text-zinc-300'}`}>
                                {step.title}
                            </span>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                    
                    {/* --- MAIN CONFIGURATOR --- */}
                    <div className="lg:col-span-8 animate-fade-up" style={{ animationDelay: '0.2s' }}>
                        
                        {/* STEP 1: TRIP DETAILS */}
                        {currentStep === 1 && (
                            <div className="space-y-12">
                                <div className="p-10 md:p-16 rounded-[4rem] bg-zinc-50/50 border border-zinc-100 shadow-2xl shadow-black/5">
                                    <h3 className="text-3xl font-medium tracking-tight mb-12">Travel Party</h3>
                                    <div className="flex flex-col md:flex-row items-center gap-12">
                                        <div className="flex items-center gap-8">
                                            <button 
                                                onClick={() => setPassengers(Math.max(1, passengers - 1))}
                                                className="w-16 h-16 rounded-3xl bg-white border border-zinc-100 flex items-center justify-center text-2xl font-light hover:border-[#10b981] transition-all"
                                            >-</button>
                                            <div className="flex flex-col items-center">
                                                <span className="text-5xl font-medium tracking-tighter">{passengers}</span>
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Guests</span>
                                            </div>
                                            <button 
                                                onClick={() => setPassengers(passengers + 1)}
                                                className="w-16 h-16 rounded-3xl bg-white border border-zinc-100 flex items-center justify-center text-2xl font-light hover:border-[#10b981] transition-all"
                                            >+</button>
                                        </div>
                                        <div className="flex-1 text-zinc-500 font-light text-lg leading-relaxed md:pl-12 md:border-l border-zinc-200">
                                            Pricing is dynamically adjusted based on the size of your party for optimal transport and hospitality.
                                        </div>
                                    </div>
                                </div>

                                <div className="p-10 md:p-16 rounded-[4rem] bg-zinc-50/50 border border-zinc-100 shadow-2xl shadow-black/5">
                                    <h3 className="text-3xl font-medium tracking-tight mb-12 whitespace-nowrap">Timeline Selection</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-bold uppercase tracking-widest ml-4 text-zinc-400">Descent Start Date</label>
                                            <div className="relative">
                                                <CalendarClock className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-300 pointer-events-none" size={20} />
                                                <input 
                                                    type="date" 
                                                    value={startDate}
                                                    onChange={(e) => setStartDate(e.target.value)}
                                                    min={new Date().toISOString().split('T')[0]}
                                                    className="w-full bg-white border-zinc-100 rounded-3xl py-6 pl-16 pr-8 text-lg font-light focus:ring-2 focus:ring-[#10b981]/10 outline-none"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-4 opacity-100">
                                            <label className="text-[10px] font-bold uppercase tracking-widest ml-4 text-zinc-400">Expedition Conclusion</label>
                                            <div className={`w-full py-6 px-10 rounded-3xl border border-dashed text-lg font-light flex items-center gap-4 ${startDate ? 'bg-[#10b981]/5 border-[#10b981]/20 text-[#10b981]' : 'bg-white border-zinc-100 text-zinc-300'}`}>
                                                {startDate ? (() => {
                                                    const start = new Date(startDate);
                                                    start.setDate(start.getDate() + pkg.days - 1);
                                                    return start.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
                                                })() : 'Awaiting initialization'}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* STEP 2: TRAVEL OPTIONS */}
                        {currentStep === 2 && (
                            <div className="space-y-12">
                                <div className="p-10 md:p-16 rounded-[4rem] bg-zinc-50/50 border border-zinc-100 shadow-2xl shadow-black/5">
                                    <div className="flex items-center justify-between mb-12">
                                        <h3 className="text-3xl font-medium tracking-tight">Living Standards</h3>
                                        <Palmtree className="text-zinc-200" size={32} />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        {Object.keys(pricing.accommodations).map((type) => (
                                            <button 
                                                key={type} 
                                                onClick={() => setAccommodation(type)}
                                                className={`p-10 rounded-[2.5rem] text-left transition-all duration-500 border-2 ${accommodation === type ? 'bg-white border-[#10b981] shadow-xl' : 'bg-transparent border-zinc-100 hover:border-zinc-200'}`}
                                            >
                                                <h5 className="text-xl font-medium capitalize mb-2">{type}</h5>
                                                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-6">+${pricing.accommodations[type]}/day</p>
                                                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${accommodation === type ? 'border-[#10b981]' : 'border-zinc-200'}`}>
                                                    {accommodation === type && <div className="w-2.5 h-2.5 bg-[#10b981] rounded-full"></div>}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="p-10 md:p-16 rounded-[4rem] bg-zinc-50/50 border border-zinc-100 shadow-2xl shadow-black/5">
                                    <div className="flex items-center justify-between mb-12">
                                        <h3 className="text-3xl font-medium tracking-tight">Movement Selection</h3>
                                        <Car className="text-zinc-200" size={32} />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        {Object.keys(pricing.vehicles).map((type) => (
                                            <button 
                                                key={type} 
                                                onClick={() => setVehicle(type)}
                                                className={`p-10 rounded-[2.5rem] text-left transition-all duration-500 border-2 ${vehicle === type ? 'bg-white border-[#10b981] shadow-xl' : 'bg-transparent border-zinc-100 hover:border-zinc-200'}`}
                                            >
                                                <h5 className="text-xl font-medium capitalize mb-2">{type}</h5>
                                                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-6">+${pricing.vehicles[type]}/day</p>
                                                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${vehicle === type ? 'border-[#10b981]' : 'border-zinc-200'}`}>
                                                    {vehicle === type && <div className="w-2.5 h-2.5 bg-[#10b981] rounded-full"></div>}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* STEP 3: GUIDE MATCHING */}
                        {currentStep === 3 && (
                            <div className="space-y-12">
                                <div className="p-10 md:p-16 rounded-[4rem] bg-zinc-50/50 border border-zinc-100 shadow-2xl shadow-black/5">
                                    <h3 className="text-3xl font-medium tracking-tight mb-12">Linguistics</h3>
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-bold uppercase tracking-widest ml-4 text-zinc-400">Preferred Conversation</label>
                                        <select 
                                            value={language}
                                            onChange={(e) => setLanguage(e.target.value)}
                                            className="w-full bg-white border border-zinc-100 rounded-3xl py-6 px-10 text-xl font-light focus:ring-2 focus:ring-[#10b981]/10 outline-none appearance-none cursor-pointer"
                                        >
                                            <option>English</option>
                                            <option>Russian</option>
                                            <option>French</option>
                                            <option>German</option>
                                            <option>Chinese</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="p-10 md:p-16 rounded-[4rem] bg-zinc-50/50 border border-zinc-100 shadow-2xl shadow-black/5">
                                    <h3 className="text-3xl font-medium tracking-tight mb-12">Local Curators</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto max-h-[500px] pr-4 custom-scrollbar">
                                        {guides.length === 0 ? (
                                            <div className="col-span-full py-12 px-10 border-2 border-dashed border-zinc-100 rounded-3xl text-center flex flex-col items-center gap-6">
                                                <UserCheck size={40} className="text-zinc-100" />
                                                <p className="text-zinc-400 font-light text-lg">Platform mapping suggest default curated guide assignment.</p>
                                            </div>
                                        ) : (
                                            guides.map((guide) => (
                                                <div 
                                                    key={guide.id}
                                                    onClick={() => setSelectedGuide(guide.id)}
                                                    className={`p-8 rounded-3xl border-2 transition-all duration-500 cursor-pointer flex items-center gap-6 ${selectedGuide === guide.id ? 'bg-white border-[#10b981] shadow-xl' : 'bg-transparent border-zinc-100'}`}
                                                >
                                                    <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 border-2 border-white shadow-md grayscale hover:grayscale-0 transition-all duration-500">
                                                        {guide.profilePicture ? <img src={guide.profilePicture} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-zinc-100 flex items-center justify-center text-zinc-300"><UserCheck size={24} /></div>}
                                                    </div>
                                                    <div className="flex-1">
                                                        <h5 className="font-medium text-lg leading-tight mb-1">{guide.name}</h5>
                                                        <p className="text-[10px] font-bold uppercase tracking-widest text-[#10b981]">Rating: {guide.rating} ⭐</p>
                                                    </div>
                                                    {selectedGuide === guide.id && <ShieldCheck className="text-[#10b981]" size={24} />}
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* STEP 4: REVIEW */}
                        {currentStep === 4 && (
                            <div className="p-10 md:p-16 rounded-[4rem] bg-zinc-50/50 border border-zinc-100 shadow-2xl shadow-black/5">
                                <h3 className="text-3xl font-medium tracking-tight mb-12">Declaration</h3>
                                <div className="space-y-6">
                                    <div className="flex justify-between items-end pb-6 border-b border-zinc-100">
                                        <div className="space-y-1">
                                            <h5 className="font-medium text-lg">Base Expedition</h5>
                                            <p className="text-[10px] uppercase font-bold tracking-widest text-zinc-400">{pkg.days} Days / {passengers} Pax</p>
                                        </div>
                                        <span className="text-2xl font-light">${basePrice * passengers}</span>
                                    </div>
                                    <div className="flex justify-between items-end pb-6 border-b border-zinc-100">
                                        <div className="space-y-1">
                                            <h5 className="font-medium text-lg capitalize">{accommodation} Living</h5>
                                            <p className="text-[10px] uppercase font-bold tracking-widest text-zinc-400">Total Selection</p>
                                        </div>
                                        <span className="text-2xl font-light">+${additionalAccommodation}</span>
                                    </div>
                                    <div className="flex justify-between items-end pb-6 border-b border-zinc-100">
                                        <div className="space-y-1">
                                            <h5 className="font-medium text-lg capitalize">{vehicle} Transport</h5>
                                            <p className="text-[10px] uppercase font-bold tracking-widest text-zinc-400">Private Managed</p>
                                        </div>
                                        <span className="text-2xl font-light">+${vehiclePrice}</span>
                                    </div>
                                    <div className="flex justify-between items-end pb-6 border-b border-zinc-100">
                                        <div className="space-y-1">
                                            <h5 className="font-medium text-lg capitalize">{food} Culinary</h5>
                                            <p className="text-[10px] uppercase font-bold tracking-widest text-zinc-400">Full Experience</p>
                                        </div>
                                        <span className="text-2xl font-light">+${foodPrice}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                    </div>

                    {/* --- SIDEBAR SUMMARY --- */}
                    <div className="lg:col-span-4 animate-fade-up" style={{ animationDelay: '0.4s' }}>
                        <div className="p-10 rounded-[3rem] bg-black text-white shadow-2xl shadow-black/20 sticky top-32">
                            <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-white/40 mb-10">Expedition Statement</h4>
                            
                            <div className="space-y-8 mb-16">
                                <div className="flex justify-between items-start">
                                    <span className="text-white/60 font-light">Subtotal</span>
                                    <span className="text-xl font-medium">${totalCalculated}</span>
                                </div>
                                <div className="flex justify-between items-start">
                                    <span className="text-white/60 font-light">Service Fee</span>
                                    <span className="text-xl font-medium text-[#10b981]">Managed</span>
                                </div>
                                <div className="pt-8 border-t border-white/10 flex justify-between items-end">
                                    <span className="text-2xl font-medium tracking-tight">Total</span>
                                    <span className="text-5xl font-medium tracking-tighter text-[#10b981]">${totalCalculated}</span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {currentStep < 4 ? (
                                    <button 
                                        onClick={handleNext}
                                        disabled={currentStep === 1 && startDate === ''}
                                        className="w-full bg-[#10b981] hover:bg-[#0d9488] text-white font-bold py-6 rounded-3xl flex items-center justify-center gap-4 transition-all duration-500 disabled:opacity-30 disabled:grayscale group"
                                    >
                                        Next Step
                                        <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                    </button>
                                ) : (
                                    <button 
                                        onClick={handlePayment}
                                        disabled={isProcessingPayment}
                                        className="w-full bg-[#10b981] hover:bg-[#0d9488] text-white font-bold py-6 rounded-3xl flex items-center justify-center gap-4 transition-all duration-500 disabled:opacity-30 group"
                                    >
                                        {isProcessingPayment ? 'Processing...' : 'Finalize Reservation'}
                                        <CreditCard size={18} />
                                    </button>
                                )}
                                
                                <button 
                                    onClick={handlePrev}
                                    className={`w-full py-6 rounded-3xl text-white/40 font-bold uppercase tracking-widest text-[10px] hover:text-white transition-colors ${currentStep === 1 ? 'hidden' : 'block'}`}
                                >
                                    Previous Step
                                </button>
                            </div>

                            <p className="mt-10 text-[10px] text-white/30 text-center leading-relaxed font-medium tracking-wide">
                                Secure processing provided by Stripe Gateway. <br /> Private data is encrypted.
                            </p>
                        </div>
                    </div>

                </div>
            </div>

            {/* Guide Profile Modal */}
            {viewingGuide && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-fade-in">
                    <div className="bg-white rounded-[3rem] w-full max-w-lg overflow-hidden relative p-12">
                        <button onClick={() => setViewingGuide(null)} className="absolute top-8 right-8 text-black/20 hover:text-black transition-colors">
                            <X size={24} />
                        </button>
                        <div className="flex flex-col items-center gap-6">
                            <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-zinc-50 shadow-xl grayscale">
                                {viewingGuide.profilePicture ? <img src={viewingGuide.profilePicture} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-zinc-100 flex items-center justify-center text-zinc-300"><UserCheck size={24} /></div>}
                            </div>
                            <div className="text-center">
                                <h3 className="text-3xl font-medium tracking-tight mb-2">{viewingGuide.name}</h3>
                                <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#10b981]">Elite Local Curator</p>
                            </div>
                            <div className="w-full grid grid-cols-2 gap-4 mt-8">
                                <div className="p-6 rounded-3xl bg-zinc-50 border border-zinc-100 font-light">
                                    <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 mb-2">Experience</p>
                                    <p className="text-lg">{viewingGuide.experienceLevel || '10+ Years'}</p>
                                </div>
                                <div className="p-6 rounded-3xl bg-zinc-50 border border-zinc-100 font-light">
                                    <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 mb-2">Rating</p>
                                    <p className="text-lg">{viewingGuide.rating} / 5.0</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => { setSelectedGuide(viewingGuide.id); setViewingGuide(null); }}
                                className="w-full bg-black text-white font-bold py-6 rounded-3xl mt-4"
                            >
                                Assign This Curator
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BookingFlow;
