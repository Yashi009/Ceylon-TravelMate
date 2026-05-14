import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Mail, Phone, ChevronRight, Sun, Compass, Heart, Anchor, Coffee, Camera, Landmark, Waves, TreePine } from 'lucide-react';

import srilankaHero from '../assets/images/hero.png';
import tourClassic from '../assets/images/tour-classic.png';
import tourCoastal from '../assets/images/tour-coastal.png';
import tourAdventure from '../assets/images/tour-adventure.png';
import stiltFishermen from '../assets/images/stilt-fishermen.png';
import mirissaImg from '../assets/images/mirissa.png';
import sigiriyaImg from '../assets/images/sigiriya.png';
import ellaImg from '../assets/images/ella.png';
import dancerImg from '../assets/images/dancer.png';


const Home = () => {
    const [packages, setPackages] = useState([]);
    const [activeDestination, setActiveDestination] = useState(0);
    const currentYear = new Date().getFullYear();

    const destinations = [
        {
            title: "Mirissa Beach",
            description: "A stunning coastal town in southern Sri Lanka, famous for golden beaches, whale watching, and vibrant marine life.",
            image: "https://images.unsplash.com/photo-1613693692851-204a395d0ec7?q=80&w=2560&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
            bg: "https://images.unsplash.com/photo-1613693692851-204a395d0ec7?q=80&w=2560&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
            tag: "The Southern Coast"
        },
        {
            title: "Sigiriya Rock",
            description: "The 'Lion Rock' is an ancient rock fortress and palace ruin of historical and archaeological significance.",
            image: "https://images.unsplash.com/photo-1590580808117-1caa8e13f0e5?q=80&w=2560&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
            bg: "https://images.unsplash.com/photo-1590580808117-1caa8e13f0e5?q=80&w=2560&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
            tag: "Ancient Wonder"
        },
        {
            title: "Nine Arch Bridge",
            description: "Located in Ella, this spectacular stone bridge is surrounded by lush tea plantations and misty mountains.",
            image: "https://images.unsplash.com/photo-1566296314736-6eaac1ca0cb9?q=80&w=2560&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
            bg: "https://images.unsplash.com/photo-1566296314736-6eaac1ca0cb9?q=80&w=2560&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
            tag: "Central Highlands"
        }
    ];

    useEffect(() => {
        const fetchPackages = async () => {
            try {
                const res = await fetch('http://localhost:5007/api/packages');
                if (res.ok) {
                    const data = await res.json();
                    setPackages(data.slice(0, 3));
                }
            } catch (error) {
                console.error("Error fetching packages:", error);
            }
        };
        fetchPackages();
    }, []);

    return (
        <div className="flex flex-col min-h-screen bg-green-100 text-black  selection:bg-gray-800 selection:text-white">

            {/* --- HERO SECTION --- */}
            <section className="relative w-full h-screen  flex items-center overflow-hidden">
                {/* Background Image */}
                <div
                    className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat transform scale-105 animate-slow-zoom"
                    style={{ backgroundImage: `url(${srilankaHero})` }}
                ></div>

                {/* Subtle Overlay to enhance colors */}
                <div className="absolute inset-0 z-0 bg-black/20"></div>

                {/* Content */}
                <div className="relative z-10 w-full max-w-8xl mx-auto px-6 md:px-12 flex flex-col items-start justify-end h-full text-left pb-12">
                    <div className="max-w-xl">
                        <h1 className="text-4xl md:text-6xl font-semibold text-white leading-[1.15] mb-6 animate-fade-in-right tracking-tight">
                            A window to <br />
                            <span className="text-white/80">new adventures</span>
                        </h1>

                        <p className="text-white/70 text-sm md:text-base leading-relaxed mb-10 max-w-md font-normal animate-fade-in-right" style={{ animationDelay: '0.2s' }}>
                            The path to discovery is limitless, offering views of landscapes yet to be explored. Every journey starts with curiosity, and Ceylon TravelMate is here to turn that curiosity into unforgettable experiences.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-6 animate-fade-in-right" style={{ animationDelay: '0.4s' }}>
                            <Link
                                to="/packagecatalog"
                                className="bg-white text-black text-[12px] font-bold tracking-[0.15em] uppercase py-4 px-10 transition-all hover:bg-white/90 flex items-center gap-3 group rounded-full shadow-xl hover:shadow-2xl duration-300"
                            >
                                Start your Adventure
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Scroll Indicator */}
            </section>

            {/* --- DESTINATIONS INTRO SECTION --- */}
            <section className="py-24 bg-white overflow-hidden">
                <div className="max-w-8xl mx-auto px-6">
                    <div className="flex flex-col md:flex-row justify-between items-start gap-12 mb-28">
                        <div className="md:w-5/12 order-2 md:order-1 pt-4">
                            <p className="text-zinc-800 text-base md:text-xl leading-relaxed font-light">
                                Step into a land where ancient heritage meets stunning landscapes. From misty mountains to sun-kissed beaches, every destination has a story to tell. Immerse yourself in a journey of culture, adventure, and unforgettable memories, carefully curated for an extraordinary experience.
                            </p>
                        </div>
                        <div className="md:w-7/12 order-1 md:order-2 flex md:justify-end items-center">
                            <h2 className="text-4xl md:text-6xl font-sans font-medium text-black leading-tight tracking-tight text-left md:text-right md:max-w-xl mb-4 md:mb-0">
                                Unveil Destinations <br /> Beyond Dreams
                            </h2>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                        {/* Card 1 */}
                        <div className="flex flex-col gap-6 group cursor-pointer">
                            <h3 className="text-[#0a2e2e] font-medium text-xl tracking-tight">Classic Sri Lankan Tour</h3>
                            <div className="aspect-[4/5] overflow-hidden rounded-[2.5rem] shadow-2xl shadow-black/5">
                                <img
                                    src={tourClassic}
                                    alt="Classic Sri Lankan Tour"
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[1.5s] ease-out"
                                />
                            </div>
                        </div>
                        {/* Card 2 */}
                        <div className="flex flex-col gap-6 group cursor-pointer">
                            <h3 className="text-[#0a2e2e] font-medium text-xl tracking-tight">Coastal Escape</h3>
                            <div className="aspect-[4/5] overflow-hidden rounded-[2.5rem] shadow-2xl shadow-black/5">
                                <img
                                    src={tourCoastal}
                                    alt="Coastal Escape"
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[1.5s] ease-out"
                                />
                            </div>
                        </div>
                        {/* Card 3 */}
                        <div className="flex flex-col gap-6 group cursor-pointer">
                            <h3 className="text-[#0a2e2e] font-medium text-xl tracking-tight">Adventure Package</h3>
                            <div className="aspect-[4/5] overflow-hidden rounded-[2.5rem] shadow-2xl shadow-black/5">
                                <img
                                    src={tourAdventure}
                                    alt="Adventure Package"
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[1.5s] ease-out"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- ESSENCE OF CEYLON SECTION (Interactive Slider) --- */}
            <section className="relative h-[80vh] min-h-[600px] w-full flex items-center overflow-hidden bg-[#050505]">
                {/* Background Carousel Effect */}
                <div className="absolute inset-0 z-0 overflow-hidden">
                    {destinations.map((dest, i) => (
                        <div
                            key={i}
                            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${i === activeDestination ? 'opacity-90' : 'opacity-0'}`}
                        >
                            <img
                                src={dest.bg}
                                className="w-full h-full object-cover transform scale-110"
                                alt={dest.title}
                            />
                        </div>
                    ))}
                    <div className="absolute inset-0 bg-gradient-to-r from-black via-black/30 to-transparent"></div>
                </div>

                <div className="relative z-10 w-full max-w-8xl mx-auto px-6 md:px-12 flex flex-col h-full py-20">
                    {/* Compact Section Header - Centered */}
                    <div className="text-center mb-10 md:mb-auto">
                        <h2 className="text-4xl md:text-6xl font-sans font-medium text-yellow-500 font-bold">Essence of Ceylon</h2>
                    </div>

                    <div className="flex flex-col md:flex-row items-center justify-between gap-12 relative my-auto">
                        {/* LEFT: Functional Content */}
                        <div className="w-full md:w-1/2 text-left">
                            <div className="overflow-hidden mb-6">
                                <h3 className="text-4xl md:text-7xl font-bold text-white tracking-tight transform transition-all duration-700 animate-fade-in-up">
                                    {destinations[activeDestination].title}
                                </h3>
                            </div>
                            <p className="text-white/60 text-base md:text-lg leading-relaxed max-w-sm font-light mb-8 md:mb-10 transition-all duration-500">
                                {destinations[activeDestination].description}
                            </p>

                            <Link
                                to="/packagecatalog"
                                className="inline-flex items-center gap-3 text-white uppercase tracking-[0.15em] text-[11px] font-bold group hover:text-luxury-yellow transition-all duration-300"
                            >

                                Discover More
                            </Link>
                        </div>

                        {/* RIGHT: Sophisticated Mini Cards */}
                        <div className="w-full md:w-auto flex flex-row md:flex-col gap-4">
                            {destinations.map((dest, i) => (
                                <button
                                    key={i}
                                    onClick={() => setActiveDestination(i)}
                                    className={`relative group flex items-center gap-4 transition-all duration-500 text-left outline-none ${i === activeDestination ? 'md:translate-x-[-10px] scale-105 md:scale-100' : 'opacity-70 hover:opacity-80'}`}
                                >
                                    <div className={`relative overflow-hidden transition-all duration-500 ${i === activeDestination ? 'w-20 h-14 sm:w-24 sm:h-16 ring-2 ring-luxury-yellow ring-offset-2 ring-offset-black' : 'w-14 h-10 sm:w-16 sm:h-12'}`}>
                                        <img src={dest.image} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt={dest.title} />
                                        <div className={`absolute inset-0 bg-black/40 transition-opacity ${i === activeDestination ? 'opacity-0' : 'opacity-60'}`}></div>
                                    </div>
                                    <div className="hidden md:block">
                                        <p className={`text-[10px] uppercase tracking-widest transition-colors ${i === activeDestination ? 'text-luxury-yellow font-bold' : 'text-white'}`}>
                                            {dest.tag}
                                        </p>
                                        <p className="text-white text-xs font-semibold">{dest.title}</p>
                                    </div>
                                    {i === activeDestination && (
                                        <div className="absolute right-[-40px] hidden md:block">
                                            <div className="w-3 h-3 rounded-full bg-luxury-yellow animate-pulse"></div>
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* --- CULTURAL PACKAGES SECTION --- */}
            <section className="relative pt-28 pb-0 bg-white overflow-hidden">
                <div className="max-w-8xl mx-auto px-6 md:px-12">

                    {/* Header Row */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10">
                        <div className="md:w-1/2 order-2 md:order-1">
                            <p className="text-zinc-600 text-lg md:text-xl leading-relaxed font-light max-w-lg mb-0 md:mb-8">
                                Expertly managing every cultural encounter to ensure your Sri Lankan journey is as authentic as it is seamless.
                            </p>
                        </div>
                        <div className="md:w-1/2 order-1 md:order-2">
                            <h2 className="text-4xl md:text-6xl font-sans font-medium text-black leading-tight tracking-tight text-left md:text-right">
                                Your Journey, <br />
                                Expertly Curated
                            </h2>
                        </div>
                    </div>

                    {/* Content Row: Image Attached to Section Bottom-Left */}
                    <div className="flex flex-col lg:flex-row items-stretch gap-16 lg:gap-20">
                        {/* Image: Flush Bottom-Left */}
                        <div className="lg:w-1/2 flex items-end">
                            <div className="w-full relative rounded-tr-[3rem] md:rounded-tr-[5rem] overflow-hidden -mx-6 md:-mx-12 lg:ml-0 lg:mr-0 translate-y-[2px] max-w-lg">
                                <img
                                    src={dancerImg}
                                    alt="Authentic Cultural Tours"
                                    className="w-full h-auto object-cover hover:scale-101 transition-transform duration-[1.5s] ease-out"
                                />
                            </div>
                        </div>

                        {/* Features & Stats Side */}
                        <div className="lg:w-1/2 flex flex-col justify-center py-20 lg:py-32">
                            {/* Management Stats Summary */}
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-8 md:gap-16 mb-16 border-b border-zinc-100 pb-12">
                                <div>
                                    <p className="text-2xl md:text-3xl font-sans font-medium mb-1 text-luxury-yellow">1.2k+</p>
                                    <p className="text-[9px] uppercase tracking-[0.2em] text-zinc-400 font-bold">Managed Packages</p>
                                </div>
                                <div className="hidden md:block w-px h-12 bg-zinc-100"></div>
                                <div>
                                    <p className="text-2xl md:text-3xl font-sans font-medium mb-1 text-luxury-yellow">98%</p>
                                    <p className="text-[9px] uppercase tracking-[0.2em] text-zinc-400 font-bold">Authenticity Score</p>
                                </div>
                                <div className="hidden md:block w-px h-12 bg-zinc-100"></div>
                                <div className="col-span-2 md:col-span-1">
                                    <p className="text-2xl md:text-3xl font-sans font-medium mb-1 text-luxury-yellow">50+</p>
                                    <p className="text-[9px] uppercase tracking-[0.2em] text-zinc-400 font-bold">Verified Vendors</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-12 mb-16">
                                <div className="space-y-4 group">
                                    <div className="w-10 h-10 rounded-2xl bg-luxury-yellow/10 flex items-center justify-center shrink-0 text-luxury-yellow group-hover:bg-luxury-yellow group-hover:text-white transition-all duration-500">
                                        <Compass size={18} />
                                    </div>
                                    <h4 className="text-xs font-bold uppercase tracking-widest text-black">Smart Planning</h4>
                                    <p className="text-zinc-500 text-sm leading-relaxed font-light">Custom built itineraries managed through our centralized platform.</p>
                                </div>
                                <div className="space-y-4 group">
                                    <div className="w-10 h-10 rounded-2xl bg-luxury-yellow/10 flex items-center justify-center shrink-0 text-luxury-yellow group-hover:bg-luxury-yellow group-hover:text-white transition-all duration-500">
                                        <Heart size={18} />
                                    </div>
                                    <h4 className="text-xs font-bold uppercase tracking-widest text-black">Verified Sites</h4>
                                    <p className="text-zinc-500 text-sm leading-relaxed font-light">Direct partnerships with local cultural heritage sites and guides.</p>
                                </div>
                            </div>

                            <Link
                                to="/packagecatalog"
                                className="bg-black text-white px-10 py-5 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-zinc-800 transition-all font-inter inline-flex items-center gap-4 group w-fit"
                            >
                                Browse Managed Packages
                                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
