import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    MapPin, 
    ChevronRight, 
    ChevronLeft, 
    Check, 
    Palmtree, 
    Car, 
    Utensils, 
    Clock, 
    Users, 
    Send,
    Star,
    Sparkles,
    Calendar
} from 'lucide-react';
import { auth } from '../lib/firebase';
import CustomPackageMap from '../components/CustomPackageMap';

const CustomPackageBuilder = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [recommendations, setRecommendations] = useState({});
    const [pricing, setPricing] = useState(null);

    const [formData, setFormData] = useState({
        locations: [],
        highlights: {}, // location -> [highlights]
        accommodation: 'standard',
        vehicle: 'car',
        culinary: 'local',
        duration: 7,
        guests: 2,
        startDate: '',
        requirements: ''
    });

    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                const res = await fetch('/api/recommendations');
                if (res.ok) {
                    const data = await res.json();
                    setRecommendations(data);
                }
            } catch (error) {
                console.error("Error fetching recommendations:", error);
            }
        };

        const fetchPricing = async () => {
            try {
                const res = await fetch('/api/settings/pricing');
                if (res.ok) {
                    const data = await res.json();
                    setPricing(data);
                }
            } catch (error) {
                console.error("Error fetching pricing:", error);
            }
        };

        fetchRecommendations();
        fetchPricing();
    }, []);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [step, success]);

    const calculateEstimate = () => {
        let total = 200; // Base trip planning & admin fee (future: move to DB)
        
        // Destination costs (logistics/distance)
        total += formData.locations.length * 75;

        // Dynamic rates from database or fallbacks
        const accommodationRates = pricing?.accommodations || { standard: 120, luxury: 280, premium: 550 };
        const vehicleRates = pricing?.vehicles || { tuktuk: 30, car: 80, bus: 150 };
        const culinaryRates = pricing?.foods || { none: 0, local: 45, international: 90 };

        const dailyRate = (accommodationRates[formData.accommodation] || 0) + 
                          (vehicleRates[formData.vehicle] || 0) + 
                          ((culinaryRates[formData.culinary] || 0) * formData.guests);
        
        total += dailyRate * formData.duration;
        
        // Multi-guest logistics
        if (formData.guests > 2) {
            total += (formData.guests - 2) * 40 * formData.duration;
        }

        return Math.round(total);
    };

    const estimate = calculateEstimate();


    const steps = [
        { id: 1, title: 'Destinations', icon: <MapPin size={20} /> },
        { id: 2, title: 'Experiences', icon: <Star size={20} /> },
        { id: 3, title: 'Comforts', icon: <Palmtree size={20} /> },
        { id: 4, title: 'Final Details', icon: <Clock size={20} /> }
    ];

    const toggleLocation = (loc) => {
        setFormData(prev => {
            const exists = prev.locations.includes(loc);
            if (exists) {
                const newHighlights = { ...prev.highlights };
                delete newHighlights[loc];
                return {
                    ...prev,
                    locations: prev.locations.filter(l => l !== loc),
                    highlights: newHighlights
                };
            } else {
                return {
                    ...prev,
                    locations: [...prev.locations, loc],
                    highlights: { ...prev.highlights, [loc]: [] }
                };
            }
        });
    };

    const toggleHighlight = (loc, highlight) => {
        setFormData(prev => {
            const current = prev.highlights[loc] || [];
            const exists = current.includes(highlight);
            return {
                ...prev,
                highlights: {
                    ...prev.highlights,
                    [loc]: exists ? current.filter(h => h !== highlight) : [...current, highlight]
                }
            };
        });
    };

    const handleBack = () => setStep(step - 1);
    const handleNext = () => setStep(step + 1);

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const user = auth.currentUser;
            const inquiryData = {
                firstName: user?.displayName?.split(' ')[0] || 'Traveler',
                lastName: user?.displayName?.split(' ').slice(1).join(' ') || '',
                email: user?.email || 'guest@example.com',
                subject: 'Custom Package Request',
                message: `
                    Custom Journey Requested:
                    - Locations: ${formData.locations.join(', ')}
                    - Highlights: ${Object.entries(formData.highlights).map(([l, h]) => `${l}: ${h.join(', ')}`).join('\n')}
                    - Accommodation: ${formData.accommodation}
                    - Vehicle: ${formData.vehicle}
                    - Culinary Preference: ${formData.culinary}
                    - Duration: ${formData.duration} Days
                    - Guests: ${formData.guests}
                    - Target Start Date: ${formData.startDate}
                    - Initial Estimate (Builder): $${estimate}
                    - Extra Requirements: ${formData.requirements}
                `,
                type: 'custom_package_builder',
                details: formData
            };

            const res = await fetch('http://localhost:5007/api/inquiries', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(inquiryData)
            });

            if (res.ok) {
                setSuccess(true);
                setTimeout(() => navigate('/packagecatalog'), 3000);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen bg-green-100 flex items-center justify-center p-6">
                <div className="max-w-md w-full text-center space-y-8 animate-fade-in">
                    <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-xl">
                        <Check size={48} strokeWidth={3} />
                    </div>
                    <h2 className="text-4xl font-bold tracking-tight text-black">Inquiry Sent</h2>
                    <p className="text-zinc-500 text-lg">Your custom journey is being curated by our specialists. We'll contact you within 24 hours.</p>
                    <div className="pt-4">
                        <div className="h-1 w-full bg-zinc-100 overflow-hidden rounded-full">
                            <div className="h-full bg-emerald-500 animate-progress"></div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-green-100 pt-32 pb-32 font-sans text-black selection:bg-zinc-800 selection:text-white">
            <div className="max-w-7xl mx-auto px-6">
                
                {/* --- HERO HEADER --- */}
                <div className="flex flex-col md:flex-row justify-between items-end gap-12 mb-24 animate-fade-up">
                    <div className="max-w-xl">
                        <div className="flex items-center gap-4 mb-6">
                            <span className="w-12 h-[1px] bg-zinc-200"></span>
                            <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#10b981]">Bespoke Planning</span>
                        </div>
                        <h1 className="text-6xl md:text-8xl font-normal tracking-tighter leading-none mb-4">
                            Signature <br />
                            <span className="italic underline underline-offset-[12px] decoration-zinc-100">Curation</span>
                        </h1>
                    </div>
                    <div className="md:text-right pb-2">
                        <div className="bg-zinc-50 border border-zinc-100 p-6 rounded-[2rem] inline-flex items-center gap-6 shadow-sm">
                            <div className="text-left">
                                <p className="text-[8px] font-medium uppercase tracking-[0.4em] text-zinc-400 mb-1">Live Estimate</p>
                                <p className="text-3xl font-normal tracking-tighter">${estimate}</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-[#10b981] flex items-center justify-center text-black">
                                <Sparkles size={18} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- STEPPER NAVBAR --- */}
                <div className="flex items-center justify-center gap-4 mb-24 animate-fade-up overflow-x-auto pb-6 scrollbar-hide" style={{ animationDelay: '0.1s' }}>
                    {steps.map((s, idx) => (
                        <React.Fragment key={s.id}>
                            <button 
                                onClick={() => step > s.id && setStep(s.id)}
                                className={`flex items-center gap-4 px-8 py-4 rounded-full transition-all duration-500 whitespace-nowrap ${step === s.id ? 'bg-[#18181b] text-white shadow-xl' : step > s.id ? 'bg-zinc-50 text-zinc-600 hover:bg-zinc-100 border border-zinc-100' : 'text-zinc-200'}`}
                            >
                                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-medium border ${step === s.id ? 'bg-white text-black border-white' : 'border-current'}`}>{s.id}</span>
                                <span className="text-[10px] font-medium uppercase tracking-[0.3em]">{s.title}</span>
                            </button>
                            {idx < steps.length - 1 && <div className="w-8 h-[1px] bg-zinc-100"></div>}
                        </React.Fragment>
                    ))}
                </div>

                {/* --- MAIN BUILDER INTERFACE --- */}
                <div className="animate-fade-up" style={{ animationDelay: '0.2s' }}>
                    
                    {step === 1 && (
                        <div className="space-y-16 animate-fade-up">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 border-b border-zinc-50 pb-12">
                                <div className="max-w-xl">
                                    <h2 className="text-4xl md:text-5xl font-normal tracking-tighter mb-4">Initial Landscapes</h2>
                                    <p className="text-zinc-400 font-light text-xl italic">Define the geography of your soul's retreat. Select all regions that resonate.</p>
                                </div>
                                <div className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#10b981]">
                                    {formData.locations.length} Selected
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                                {/* Scrollable List of Locations */}
                                <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 h-fit">
                                    {Object.keys(recommendations).map(loc => (
                                        <button 
                                            key={loc}
                                            onClick={() => toggleLocation(loc)}
                                            className={`group relative p-8 rounded-[3rem] border transition-all duration-700 text-left overflow-hidden ${formData.locations.includes(loc) ? 'border-[#10b981] bg-[#10b981] text-[#18181b] shadow-xl' : 'border-zinc-100 bg-zinc-50 hover:border-zinc-300'} `}
                                        >
                                            <div className="relative z-10 flex flex-col justify-between h-32">
                                                <div className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-700 ${formData.locations.includes(loc) ? 'bg-[#18181b] text-white border-[#18181b]' : 'border-zinc-200'}`}>
                                                    {formData.locations.includes(loc) ? <Check size={18} strokeWidth={2.5} /> : <MapPin size={16} className="text-zinc-200" />}
                                                </div>
                                                <div>
                                                    <span className="text-xl font-normal tracking-tighter leading-none block mb-1">{loc}</span>
                                                    <p className={`text-[8px] font-medium uppercase tracking-[0.2em] ${formData.locations.includes(loc) ? 'text-[#18181b]/50' : 'text-zinc-300'}`}>
                                                        {recommendations[loc]?.length || 0} Hidden Gems
                                                    </p>
                                                </div>
                                            </div>
                                            <div className={`absolute -bottom-20 -right-20 w-80 h-80 rounded-full blur-[100px] transition-all duration-1000 ${formData.locations.includes(loc) ? 'bg-white/20' : 'bg-black/5 opacity-0 group-hover:opacity-100'}`}></div>
                                        </button>
                                    ))}
                                </div>

                                {/* Floating/Sticky Map View */}
                                <div className="lg:col-span-5">
                                    <div className="sticky top-32 h-[500px] md:h-[650px] rounded-[3.5rem] overflow-hidden border border-zinc-100 shadow-2xl bg-zinc-50">
                                        <CustomPackageMap selectedLocations={formData.locations} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-16">
                            <div className="max-w-xl border-b border-zinc-50 pb-12">
                                <h2 className="text-4xl md:text-5xl font-normal tracking-tighter mb-4">Deep Incursions</h2>
                                <p className="text-zinc-400 font-light text-xl italic">Curate the specifics. Which memories shall we engineer for you?</p>
                            </div>

                            {formData.locations.length === 0 ? (
                                <div className="py-40 text-center space-y-8 bg-zinc-50 rounded-[4rem] border border-dashed border-zinc-100">
                                    <MapPin size={48} className="mx-auto text-zinc-100" />
                                    <p className="text-[10px] font-bold tracking-[0.5em] uppercase text-zinc-300">Geographic Data Required</p>
                                    <button onClick={() => setStep(1)} className="px-8 py-3 bg-black text-white rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-[#10b981] transition-all">Define Your Regions</button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                                    <div className="lg:col-span-7 space-y-24">
                                        {formData.locations.map(loc => (
                                            <div key={loc} className="animate-fade-up">
                                                <div className="flex items-center gap-6 mb-12">
                                                    <div className="w-12 h-[1px] bg-zinc-200"></div>
                                                    <h4 className="text-[10px] font-medium uppercase tracking-[0.5em] text-zinc-600">
                                                        {loc} <span className="text-[#10b981]">Encounters</span>
                                                    </h4>
                                                </div>
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                                     {recommendations[loc]?.map(h => (
                                                         <button 
                                                             key={h}
                                                             onClick={() => toggleHighlight(loc, h)}
                                                             className={`p-8 rounded-[2rem] border transition-all duration-500 text-left group ${formData.highlights[loc]?.includes(h) ? 'bg-[#10b981] text-[#18181b] border-[#10b981] shadow-xl scale-105' : 'bg-white text-zinc-500 border-zinc-100 hover:border-zinc-300'}`}
                                                         >
                                                             <div className="flex justify-between items-start mb-4">
                                                                 <div className={`w-2 h-2 rounded-full transition-all ${formData.highlights[loc]?.includes(h) ? 'bg-[#18181b]' : 'bg-zinc-200'}`}></div>
                                                                 {formData.highlights[loc]?.includes(h) && <Star size={12} className="text-[#18181b]" />}
                                                             </div>
                                                             <span className="text-[11px] font-medium uppercase tracking-widest leading-relaxed block">{h}</span>
                                                         </button>
                                                     ))}
                                                 </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="lg:col-span-5">
                                        <div className="sticky top-32 h-[500px] md:h-[650px] rounded-[3.5rem] overflow-hidden border border-zinc-100 shadow-2xl bg-zinc-50">
                                            <CustomPackageMap selectedLocations={formData.locations} />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-24">
                            <div className="max-w-xl border-b border-zinc-50 pb-12">
                                <h2 className="text-4xl md:text-5xl font-normal tracking-tighter mb-4">Material Philosophies</h2>
                                <p className="text-zinc-400 font-light text-xl italic">How should the physical world greet you? Define your comfort protocols.</p>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                                {/* Accommodation */}
                                <div className="space-y-12">
                                    <div className="flex flex-col gap-2">
                                        <span className="text-[10px] font-medium uppercase tracking-[0.5em] text-[#10b981]">Sleep</span>
                                        <h4 className="text-3xl font-normal tracking-tighter">Residencies</h4>
                                    </div>
                                    <div className="space-y-4">
                                        {(() => {
                                            const rates = { standard: 120, luxury: 280, premium: 550 };
                                            const icons = { standard: <Palmtree size={18}/>, luxury: <Star size={18}/>, premium: <Sparkles size={18}/> };
                                            return ['standard', 'luxury', 'premium'].map(type => (
                                                <button 
                                                    key={type}
                                                    onClick={() => setFormData({...formData, accommodation: type})}
                                                    className={`w-full p-6 rounded-[2rem] border transition-all duration-700 text-left flex items-center justify-between group ${formData.accommodation === type ? 'bg-[#10b981] text-[#18181b] border-[#10b981] shadow-2xl' : 'bg-zinc-50 text-zinc-600 border-zinc-50 hover:border-zinc-200'}`}
                                                >
                                                    <div className="flex items-center gap-5">
                                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${formData.accommodation === type ? 'bg-[#18181b] text-white' : 'bg-white'}`}>
                                                            {icons[type]}
                                                        </div>
                                                        <div>
                                                            <span className="text-[10px] font-medium uppercase tracking-[0.2em] block mb-0.5">{type}</span>
                                                            <span className="text-[8px] font-medium opacity-60 italic">${rates[type]}/Night</span>
                                                        </div>
                                                    </div>
                                                    {formData.accommodation === type && <div className="w-1.5 h-1.5 rounded-full bg-[#18181b]"></div>}
                                                </button>
                                            ));
                                        })()}
                                    </div>
                                </div>

                                {/* Transport */}
                                <div className="space-y-12">
                                    <div className="flex flex-col gap-2">
                                        <span className="text-[10px] font-bold uppercase tracking-[0.5em] text-[#10b981]">Flow</span>
                                        <h4 className="text-3xl font-medium tracking-tighter">Movement</h4>
                                    </div>
                                    <div className="space-y-4">
                                        {(() => {
                                            const rates = { tuktuk: 30, car: 80, bus: 150 };
                                            return ['tuktuk', 'car', 'bus'].map(type => (
                                                <button 
                                                    key={type}
                                                    onClick={() => setFormData({...formData, vehicle: type})}
                                                    className={`w-full p-6 rounded-[2rem] border transition-all duration-700 text-left flex items-center justify-between group ${formData.vehicle === type ? 'bg-[#10b981] text-black border-[#10b981] shadow-2xl' : 'bg-zinc-50 text-zinc-400 border-zinc-50 hover:border-zinc-200'}`}
                                                >
                                                    <div className="flex items-center gap-5">
                                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${formData.vehicle === type ? 'bg-black text-white' : 'bg-white'}`}>
                                                            <Car size={18} />
                                                        </div>
                                                        <div>
                                                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] block mb-0.5">{type}</span>
                                                            <span className="text-[8px] font-bold opacity-40 italic">${rates[type]}/Day</span>
                                                        </div>
                                                    </div>
                                                    {formData.vehicle === type && <div className="w-1.5 h-1.5 rounded-full bg-black"></div>}
                                                </button>
                                            ));
                                        })()}
                                    </div>
                                </div>

                                {/* Culinary */}
                                <div className="space-y-12">
                                    <div className="flex flex-col gap-2">
                                        <span className="text-[10px] font-bold uppercase tracking-[0.5em] text-[#10b981]">Taste</span>
                                        <h4 className="text-3xl font-medium tracking-tighter">Protocols</h4>
                                    </div>
                                    <div className="space-y-4">
                                        {(() => {
                                            const rates = { none: 0, local: 45, international: 90 };
                                            return ['none', 'local', 'international'].map(type => (
                                                <button 
                                                    key={type}
                                                    onClick={() => setFormData({...formData, culinary: type})}
                                                    className={`w-full p-6 rounded-[2rem] border transition-all duration-700 text-left flex items-center justify-between group ${formData.culinary === type ? 'bg-[#10b981] text-black border-[#10b981] shadow-2xl' : 'bg-zinc-50 text-zinc-400 border-zinc-50 hover:border-zinc-200'}`}
                                                >
                                                    <div className="flex items-center gap-5">
                                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${formData.culinary === type ? 'bg-black text-white' : 'bg-white'}`}>
                                                            <Utensils size={18} />
                                                        </div>
                                                        <div>
                                                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] block mb-0.5">{type}</span>
                                                            <span className="text-[8px] font-bold opacity-40 italic">${rates[type]}/Pax/Day</span>
                                                        </div>
                                                    </div>
                                                    {formData.culinary === type && <div className="w-1.5 h-1.5 rounded-full bg-black"></div>}
                                                </button>
                                            ));
                                        })()}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 4 && (
                        <div className="space-y-24">
                            <div className="max-w-xl border-b border-zinc-50 pb-12">
                                <h2 className="text-4xl md:text-5xl font-medium tracking-tighter mb-4">Logistical Frame</h2>
                                <p className="text-zinc-400 font-light text-xl italic">The final coordinates. When and with whom shall we begin?</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-300 ml-2">Orbit Duration</label>
                                    <div className="relative group">
                                        <Clock className="absolute left-8 top-1/2 -translate-y-1/2 text-zinc-200 group-focus-within:text-[#10b981] transition-colors" size={18} />
                                        <input 
                                            type="number" 
                                            value={formData.duration}
                                            onChange={(e) => setFormData({...formData, duration: e.target.value})}
                                            className="w-full bg-zinc-50 border border-zinc-50 p-8 pl-20 rounded-[2rem] font-medium text-lg focus:bg-white focus:border-zinc-200 transition-all outline-none"
                                            placeholder="Days"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <label className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-300 ml-2">Exploration Party</label>
                                    <div className="relative group">
                                        <Users className="absolute left-8 top-1/2 -translate-y-1/2 text-zinc-200 group-focus-within:text-[#10b981] transition-colors" size={18} />
                                        <input 
                                            type="number" 
                                            value={formData.guests}
                                            onChange={(e) => setFormData({...formData, guests: e.target.value})}
                                            className="w-full bg-zinc-50 border border-zinc-50 p-8 pl-20 rounded-[2rem] font-medium text-lg focus:bg-white focus:border-zinc-200 transition-all outline-none"
                                            placeholder="Guests"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <label className="text-[10px] font-medium uppercase tracking-[0.4em] text-zinc-500 ml-2">Commencement</label>
                                    <div className="relative group">
                                        <Calendar className="absolute left-8 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-[#10b981] transition-colors" size={18} />
                                        <input 
                                            type="date" 
                                            value={formData.startDate}
                                            onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                                            className="w-full bg-zinc-50 border border-zinc-50 p-8 pl-20 rounded-[2rem] font-normal text-lg focus:bg-white focus:border-zinc-200 transition-all outline-none"
                                        />
                                    </div>
                                </div>
                                <div className="md:col-span-3 space-y-4">
                                    <label className="text-[10px] font-medium uppercase tracking-[0.4em] text-zinc-500 ml-2">Signature Requests</label>
                                    <textarea 
                                        rows="6"
                                        value={formData.requirements}
                                        onChange={(e) => setFormData({...formData, requirements: e.target.value})}
                                        className="w-full bg-zinc-50 border border-zinc-50 p-10 rounded-[3rem] font-light text-xl italic focus:bg-white focus:border-zinc-200 transition-all outline-none resize-none shadow-inner"
                                        placeholder="Any specific architectural desires, dietary philosophies, or private dreams..."
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* --- GLOBAL NAVIGATION --- */}
                    <div className="mt-32 pt-24 border-t border-zinc-50 flex flex-col md:flex-row justify-between items-center gap-12">
                        <button 
                            onClick={handleBack}
                            className={`flex items-center gap-6 text-[10px] font-bold uppercase tracking-[0.4em] transition-all ${step === 1 ? 'opacity-0 pointer-events-none' : 'text-zinc-300 hover:text-black'}`}
                        >
                            <ChevronLeft size={16} /> Previous Protocol
                        </button>

                        <div className="flex items-center gap-12">
                            <button 
                                onClick={() => navigate('/packagecatalog')}
                                className="text-zinc-200 hover:text-zinc-400 text-[10px] font-bold uppercase tracking-[0.4em] transition-all"
                            >
                                Dissolve Journey
                            </button>
                            
                            {step < 4 ? (
                                <button 
                                    onClick={handleNext}
                                    disabled={step === 1 && formData.locations.length === 0}
                                    className="flex items-center gap-10 px-12 py-7 bg-black text-white rounded-[2rem] font-bold uppercase tracking-[0.4em] text-[10px] hover:bg-[#10b981] hover:text-black hover:scale-105 transition-all duration-500 shadow-2xl shadow-black/20"
                                >
                                    Proceed to Next Step
                                    <ChevronRight size={16} />
                                </button>
                            ) : (
                                <button 
                                    onClick={handleSubmit}
                                    disabled={loading}
                                    className="flex items-center gap-10 px-16 py-8 bg-[#10b981] text-[#18181b] rounded-[2.5rem] font-medium uppercase tracking-[0.5em] text-[10px] hover:scale-105 transition-all duration-500 shadow-xl shadow-[#10b981]/20 group"
                                >
                                    {loading ? 'Transmitting...' : 'Initiate Inquiry'}
                                    <Send size={18} className="group-hover:translate-x-3 group-hover:-translate-y-3 transition-transform duration-700" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* --- FOOTER INSPIRATION --- */}
                <div className="mt-40 p-16 md:p-24 rounded-[4rem] bg-[#141414] overflow-hidden relative group">
                    <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-[#10b981]/5 blur-[120px] rounded-full"></div>
                    <div className="relative z-10 flex flex-col md:flex-row items-center gap-12">
                        <div className="w-20 h-20 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                            <Sparkles size={32} className="text-[#10b981]" />
                        </div>
                        <div className="text-center md:text-left">
                            <h4 className="text-white text-3xl font-medium tracking-tighter mb-4">A legacy of exploration via Ceylon.</h4>
                            <p className="text-zinc-500 font-light text-xl italic leading-relaxed max-w-2xl">Your design will be reviewed by our premier curators. Expect a private strategy session and initial cost breakdown within one business cycle.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomPackageBuilder;
