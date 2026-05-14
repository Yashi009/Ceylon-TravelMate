import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Clock, ArrowRight } from 'lucide-react';

const PackageCatalog = () => {
    const [packages, setPackages] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPackages = async () => {
            try {
                const res = await fetch('http://localhost:5007/api/packages');
                if (res.ok) {
                    const data = await res.json();
                    setPackages(data);
                }
            } catch (error) {
                console.error("Error fetching packages:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchPackages();
    }, []);

    const [activeFilter, setActiveFilter] = useState('All Collections');

    const filters = ['All Collections', 'Short Escapes', 'Classic Tours', 'Grand Journeys'];

    const filteredPackages = packages.filter(pkg => {
        const matchesSearch =
            (pkg.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (pkg.locations && pkg.locations.some(loc => loc.name && loc.name.toLowerCase().includes(searchQuery.toLowerCase()))) ||
            (pkg.description || '').toLowerCase().includes(searchQuery.toLowerCase());

        let matchesFilter = true;
        const days = Number(pkg.days) || 0;

        if (activeFilter === 'Short Escapes') {
            matchesFilter = days >= 1 && days <= 3;
        } else if (activeFilter === 'Classic Tours') {
            matchesFilter = days >= 4 && days <= 7;
        } else if (activeFilter === 'Grand Journeys') {
            matchesFilter = days >= 8;
        }

        return matchesSearch && matchesFilter;
    });

    return (
        <div className="min-h-screen bg-green-100 text-black font-sans selection:bg-zinc-800 selection:text-white pt-20 md:pt-24 pb-24">
            <div className="max-w-8xl mx-auto px-6 md:px-12 pt-8 md:pt-16">

                {/* Hero Header Section */}
                <div className="flex flex-col lg:flex-row justify-between items-start gap-8 md:gap-12 mb-16 md:mb-20">
                    <div className="w-full lg:w-7/12">
                        <h1 className="text-5xl md:text-6xl lg:text-7xl font-sans font-medium text-black leading-[1.05] mb-6 tracking-tighter">
                            Travel <br />
                            <span className="relative">Packages</span>
                        </h1>
                    </div>
                    <div className="w-full lg:w-5/12 flex lg:justify-end">
                        <p className="text-zinc-500 text-lg md:text-xl lg:text-2xl leading-relaxed font-light text-left lg:text-right lg:pt-8 max-w-xl">
                            Embark on an unforgettable journey through Sri Lanka. Where every experience is designed to inspire, relax, and awaken your sense of adventure.
                        </p>
                    </div>
                </div>

                {/* Filter Navigation Bar - Duration Based */}
                <div className="flex justify-center mb-16 md:mb-24">
                    <div className="w-full bg-black rounded-3xl md:rounded-full p-2 flex items-center shadow-2xl overflow-x-auto custom-scrollbar scrollbar-hide">
                        <div className="flex items-center w-full min-w-max md:min-w-0">
                            {filters.map((filter) => (
                                <button
                                    key={filter}
                                    onClick={() => setActiveFilter(filter)}
                                    className={`flex-1 py-4 px-6 md:px-8 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-widest transition-all duration-300 whitespace-nowrap ${activeFilter === filter ? 'bg-[#10b981] text-black shadow-lg' : 'text-white hover:text-white/80'}`}
                                >
                                    {filter}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Sub-Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16 md:mb-20 gap-8">
                    <h2 className="text-3xl lg:text-4xl font-sans font-light text-black max-w-md leading-tight">
                        Experience the thrill of Sri Lanka's wilderness.
                    </h2>
                    <div className="text-[#10b981] font-bold text-lg md:text-xl uppercase tracking-widest hover:underline cursor-pointer">
                        Find the best package
                    </div>
                </div>

                {/* Loading state */}
                {loading ? (
                    <div className="flex justify-center items-center py-20">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-[#10b981]"></div>
                    </div>
                ) : (
                    <>
                        {/* Package Grid Section */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 md:gap-12">
                            {filteredPackages.length === 0 ? (
                                <div className="col-span-full py-32 text-center rounded-3xl border border-dashed border-zinc-200">
                                    <h3 className="text-xl font-medium text-black mb-2">No expeditions found</h3>
                                    <p className="text-zinc-500 text-sm mb-6">Change your filter to explore other journeys.</p>
                                    <button onClick={() => { setActiveFilter('All Collections'); setSearchQuery(''); }} className="text-sm font-bold text-[#10b981] uppercase underline">Reset Filter</button>
                                </div>
                            ) : (
                                filteredPackages.map((pkg) => (
                                    <Link
                                        key={pkg.id}
                                        to={`/packagecatalog/${pkg.id}`}
                                        className="group flex flex-col gap-6"
                                    >
                                        <div className="px-2">
                                            <h3 className="text-[#0a2e2e] font-medium text-xl tracking-tight group-hover:text-[#10b981] transition-colors duration-500">
                                                {pkg.title}
                                            </h3>
                                        </div>

                                        <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] shadow-2xl shadow-black/5 bg-zinc-50">
                                            {pkg.images && pkg.images.length > 0 ? (
                                                <img
                                                    src={pkg.images[0]}
                                                    alt={pkg.title}
                                                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-[2s] ease-out"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-zinc-100 text-zinc-400 font-bold uppercase text-[10px]">Collection</div>
                                            )}

                                            {/* Luxury Overlays */}
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>

                                            <div className="absolute bottom-8 left-8 right-8 flex justify-between items-center transform translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-700">
                                                <span className="text-white text-[10px] font-bold uppercase tracking-[0.2em]">{pkg.days} Days Journey</span>
                                                <span className="text-white font-bold text-lg">${pkg.price}</span>
                                            </div>
                                        </div>

                                        <div className="px-2">
                                            <p className="text-zinc-500 text-sm leading-relaxed font-light line-clamp-2">
                                                {pkg.description}
                                            </p>
                                        </div>
                                    </Link>
                                ))
                            )}
                        </div>

                        {/* Custom Journey Section */}
                        <div className="mt-40 mb-20 p-16 md:p-24 rounded-[4rem] bg-[#141414] text-white relative overflow-hidden group">
                            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-16">
                                <div className="max-w-xl text-center md:text-left">
                                    <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-white/5 border border-white/10 text-[#10b981] text-[10px] font-bold uppercase tracking-[0.4em] mb-12">
                                        <div className="w-1.5 h-1.5 rounded-full bg-[#10b981] shadow-[0_0_10px_#10b981]"></div>
                                        Tailored Experiences
                                    </div>
                                    <h2 className="text-5xl md:text-7xl font-medium leading-[1] text-white tracking-tighter mb-10">
                                        Can’t find your <br />
                                        <span className="text-zinc-500 italic">ideal expedition?</span>
                                    </h2>
                                    <p className="text-zinc-400 text-lg font-light leading-relaxed">
                                        Design a journey that reflects your personality. Select your preferred destinations, accommodations, and pace, and let us curate a one-of-a-kind Sri Lankan adventure just for you.
                                    </p>
                                </div>

                                <div className="shrink-0 flex items-center justify-center">
                                    <Link
                                        to="/custom-package"
                                        className="inline-flex items-center gap-8 px-12 py-8 bg-white text-black rounded-[2.5rem] font-bold uppercase tracking-widest text-xs hover:bg-[#10b981] hover:scale-105 transition-all duration-500 shadow-2xl shadow-black/20 group/btn whitespace-nowrap"
                                    >
                                        Craft My Journey
                                        <ArrowRight size={20} className="group-hover/btn:translate-x-3 transition-transform duration-500" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default PackageCatalog;