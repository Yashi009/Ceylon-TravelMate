import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    MapPin, Calendar, Clock, CheckCircle2, Star, ArrowLeft, ChevronLeft, ChevronRight,
    Navigation, Flag, Compass, DollarSign, Users, Share2, Heart, Camera, ArrowRight,
    Phone, Mail, Info, ShieldCheck, Globe, X, User, LogIn, Sparkles
} from 'lucide-react';
import {
    GoogleMap, useJsApiLoader, Marker, DirectionsRenderer
} from '@react-google-maps/api';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
const SRI_LANKA_CENTER = { lat: 7.8731, lng: 80.7718 };

// --- Sri Lanka place coordinate database (common destinations) ---
const PLACE_COORDS = {
    'colombo': { lat: 6.9271, lng: 79.8612 },
    'kandy': { lat: 7.2906, lng: 80.6337 },
    'galle': { lat: 6.0535, lng: 80.2210 },
    'ella': { lat: 6.8667, lng: 81.0466 },
    'sigiriya': { lat: 7.9570, lng: 80.7603 },
    'nuwara eliya': { lat: 6.9497, lng: 80.7891 },
    'trincomalee': { lat: 8.5874, lng: 81.2152 },
    'jaffna': { lat: 9.6615, lng: 80.0255 },
    'anuradhapura': { lat: 8.3114, lng: 80.4037 },
    'polonnaruwa': { lat: 7.9403, lng: 81.0188 },
    'mirissa': { lat: 5.9483, lng: 80.4711 },
    'unawatuna': { lat: 6.0100, lng: 80.2491 },
    'arugam bay': { lat: 6.8403, lng: 81.8360 },
    'bentota': { lat: 6.4208, lng: 79.9977 },
    'hikkaduwa': { lat: 6.1395, lng: 80.1063 },
    'negombo': { lat: 7.2081, lng: 79.8358 },
    'dambulla': { lat: 7.8742, lng: 80.6511 },
    'matara': { lat: 5.9549, lng: 80.5550 },
    'ratnapura': { lat: 6.6828, lng: 80.3992 },
    'yala': { lat: 6.3667, lng: 81.5195 },
    'udawalawe': { lat: 6.4742, lng: 80.8895 },
    'minneriya': { lat: 8.0345, lng: 80.8952 },
    'wilpattu': { lat: 8.3919, lng: 79.9967 },
    'pinnawala': { lat: 7.3005, lng: 80.3790 },
    'horton plains': { lat: 6.8006, lng: 80.8068 },
    'adams peak': { lat: 6.8096, lng: 80.4994 },
    'knuckles': { lat: 7.4590, lng: 80.7890 },
    'nilaveli': { lat: 8.7169, lng: 81.1977 },
    'passikuda': { lat: 7.9372, lng: 81.5500 },
    'tangalle': { lat: 6.0244, lng: 80.7933 },
    'haputale': { lat: 6.7665, lng: 80.9568 },
    'badulla': { lat: 6.9934, lng: 81.0550 },
    'hambantota': { lat: 6.1241, lng: 81.1185 },
    'matale': { lat: 7.4675, lng: 80.6234 },
    'kurunegala': { lat: 7.4867, lng: 80.3647 },
    'puttalam': { lat: 8.0317, lng: 79.8282 },
    'ampara': { lat: 7.2956, lng: 81.6672 },
};

function getPlaceCoords(placeName) {
    const key = placeName.toLowerCase().trim();
    if (PLACE_COORDS[key]) return PLACE_COORDS[key];
    for (const [known, coords] of Object.entries(PLACE_COORDS)) {
        if (key.includes(known) || known.includes(key)) return coords;
    }
    return null;
}

function buildItinerary(locations, days) {
    if (!locations || locations.length === 0 || !days) return [];
    const itinerary = [];
    const perDay = Math.ceil(locations.length / days);
    for (let d = 0; d < days; d++) {
        const dayLocations = locations.slice(d * perDay, (d + 1) * perDay);
        if (dayLocations.length > 0) {
            itinerary.push({ day: d + 1, locations: dayLocations });
        }
    }
    return itinerary;
}

// ---- Map Component ----
const mapContainerStyle = { width: '100%', height: '100%' };

// Minimalist grayscale map style
const mapOptions = {
    disableDefaultUI: true,
    zoomControl: true,
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: false,
    styles: [
        { elementType: 'geometry', stylers: [{ color: '#f5f5f5' }] },
        { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
        { elementType: 'labels.text.fill', stylers: [{ color: '#616161' }] },
        { elementType: 'labels.text.stroke', stylers: [{ color: '#f5f5f5' }] },
        { featureType: 'administrative.land_parcel', elementType: 'labels.text.fill', stylers: [{ color: '#bdbdbd' }] },
        { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#eeeeee' }] },
        { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#757575' }] },
        { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#e5e5e5' }] },
        { featureType: 'poi.park', elementType: 'labels.text.fill', stylers: [{ color: '#9e9e9e' }] },
        { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
        { featureType: 'road.arterial', elementType: 'labels.text.fill', stylers: [{ color: '#757575' }] },
        { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#dadada' }] },
        { featureType: 'road.highway', elementType: 'labels.text.fill', stylers: [{ color: '#616161' }] },
        { featureType: 'road.local', elementType: 'labels.text.fill', stylers: [{ color: '#9e9e9e' }] },
        { featureType: 'transit.line', elementType: 'geometry', stylers: [{ color: '#e5e5e5' }] },
        { featureType: 'transit.station', elementType: 'geometry', stylers: [{ color: '#eeeeee' }] },
        { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#c9c9c9' }] },
        { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#9e9e9e' }] },
    ],
};

const LIBRARIES = ['geocoding'];

function makeDotSvg() {
    const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20">
  <circle cx="10" cy="10" r="8" fill="#000000"/>
  <circle cx="10" cy="10" r="4" fill="#ffffff"/>
</svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function DestinationMap({ locations, simple = false }) {
    const { isLoaded } = useJsApiLoader({
        googleMapsApiKey: MAPS_API_KEY,
        libraries: LIBRARIES,
    });

    const [markers, setMarkers] = useState([]);
    const [directions, setDirections] = useState(null);
    const mapRef = useRef(null);

    const onLoad = useCallback((map) => {
        mapRef.current = map;
    }, []);

    useEffect(() => {
        if (!locations || locations.length === 0 || !isLoaded) return;

        const resolveCoords = async () => {
            const resolved = [];
            for (let i = 0; i < locations.length; i++) {
                const loc = locations[i];
                const place = loc.name;
                const local = getPlaceCoords(place);
                if (local) {
                    resolved.push({ place, index: i, lat: local.lat, lng: local.lng });
                    continue;
                }
                try {
                    const query = encodeURIComponent(`${place}, Sri Lanka`);
                    const resp = await fetch(
                        `https://maps.googleapis.com/maps/api/geocode/json?address=${query}&key=${MAPS_API_KEY}`
                    );
                    const data = await resp.json();
                    if (data.status === 'OK' && data.results.length > 0) {
                        const loc = data.results[0].geometry.location;
                        resolved.push({ place, index: i, lat: loc.lat, lng: loc.lng });
                    }
                } catch (err) {
                    console.warn('Geocode failed for', place, err);
                }
            }

            setMarkers(resolved);

            if (resolved.length >= 2) {
                const directionsService = new window.google.maps.DirectionsService();
                const origin = { lat: resolved[0].lat, lng: resolved[0].lng };
                const destination = { lat: resolved[resolved.length - 1].lat, lng: resolved[resolved.length - 1].lng };
                const waypoints = resolved.slice(1, -1).map(m => ({
                    location: { lat: m.lat, lng: m.lng },
                    stopover: true,
                }));

                directionsService.route(
                    {
                        origin,
                        destination,
                        waypoints,
                        travelMode: window.google.maps.TravelMode.DRIVING,
                    },
                    (result, status) => {
                        if (status === 'OK') {
                            setDirections(result);
                            if (mapRef.current && result.routes[0].bounds) {
                                mapRef.current.fitBounds(result.routes[0].bounds, { top: 60, right: 60, bottom: 60, left: 60 });
                            }
                        }
                    }
                );
            } else if (resolved.length === 1) {
                mapRef.current?.setCenter({ lat: resolved[0].lat, lng: resolved[0].lng });
                mapRef.current?.setZoom(10);
            }
        };

        resolveCoords();
    }, [locations, isLoaded]);

    if (!isLoaded) {
        return <div className="w-full h-full bg-zinc-100 animate-pulse"></div>;
    }

    const directionsOptions = {
        suppressMarkers: true,
        polylineOptions: {
            strokeColor: '#000000',
            strokeOpacity: 0.6,
            strokeWeight: 2,
            zIndex: 1,
        },
    };

    return (
        <div className="relative w-full h-full">
            <GoogleMap
                mapContainerStyle={mapContainerStyle}
                center={SRI_LANKA_CENTER}
                zoom={7}
                options={mapOptions}
                onLoad={onLoad}
            >
                {directions && (
                    <DirectionsRenderer
                        directions={directions}
                        options={directionsOptions}
                    />
                )}

                {markers.map((marker, idx) => (
                    <Marker
                        key={idx}
                        position={{ lat: marker.lat, lng: marker.lng }}
                        icon={{
                            url: makeDotSvg(),
                            scaledSize: new window.google.maps.Size(16, 16),
                            anchor: new window.google.maps.Point(8, 8),
                        }}
                        zIndex={10}
                    />
                ))}
            </GoogleMap>

            {simple && markers.length > 0 && (
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                    {markers.map((marker, idx) => (
                        <div key={idx} className="bg-white/80 backdrop-blur-md px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest border border-zinc-100 shadow-sm">
                            {marker.place}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// ---- Main Component ----
const PackageDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [pkg, setPkg] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        const fetchPackage = async () => {
            try {
                const res = await fetch(`http://localhost:5007/api/packages/${id}`);
                if (res.ok) {
                    const data = await res.json();
                    setPkg(data);
                }
            } catch (error) {
                console.error('Error fetching package:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchPackage();
        window.scrollTo(0, 0);
    }, [id]);

    const itinerary = pkg ? buildItinerary(pkg.locations, pkg.days) : [];

    const handleBookingClick = () => {
        if (!user) {
            setShowAuthModal(true);
        } else {
            navigate(`/book/${pkg.id}`);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-green-100 flex justify-center items-center">
                <div className="w-12 h-[1px] bg-black animate-[expand_2s_infinite]"></div>
            </div>
        );
    }

    if (!pkg) {
        return (
            <div className="min-h-screen bg-green-100 flex flex-col justify-center items-center gap-8 px-6 text-center">
                <h2 className="text-4xl md:text-6xl font-medium tracking-tight">Expedition <br /> Not Found</h2>
                <Link to="/packagecatalog" className="bg-black text-white px-10 py-5 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-zinc-800 transition-all flex items-center gap-4">
                    <ArrowLeft size={16} /> Return to Catalog
                </Link>
            </div>
        );
    }

    return (
        <div className="bg-green-100 text-black font-sans selection:bg-black selection:text-white">

            {/* --- NEW EDITORIAL HERO SECTION --- */}
            <section className="relative w-full pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden ">
                <div className="max-w-8xl mx-auto px-6 md:px-12 relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 md:gap-24 items-center">

                        {/* Left: Detailed Typography */}
                        <div className="flex flex-col space-y-10 animate-fade-in-right">
                            <div className="space-y-6">
                                <div className="flex items-center gap-4">
                                    <span className="w-12 h-[1px] bg-zinc-200"></span>
                                    <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-400">Expedition Dossier</span>
                                </div>
                                <h1 className="text-5xl md:text-8xl font-medium text-black leading-[0.95] tracking-tighter">
                                    {pkg.title}
                                </h1>
                            </div>

                            <div className="flex flex-wrap gap-10 md:gap-16">
                                <div className="space-y-2">
                                    <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-300">Managed Season</p>
                                    <p className="text-sm font-medium tracking-tight">Summer '26 Edition</p>
                                </div>
                                <div className="space-y-2">
                                    <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-300">Duration</p>
                                    <p className="flex items-center gap-2 text-sm font-medium tracking-tight"><Clock size={14} className="text-black" /> {pkg.days} Days</p>
                                </div>
                                <div className="space-y-2">
                                    <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-300">Expert Rating</p>
                                    <p className="flex items-center gap-2 text-sm font-medium tracking-tight"><Star size={14} className="text-black fill-black" /> 4.9 Score</p>
                                </div>
                            </div>

                            <div className="pt-4">
                                <button
                                    onClick={handleBookingClick}
                                    className="inline-flex items-center gap-6 group"
                                >
                                    <div className="px-10 py-5 bg-black text-white font-bold rounded-full text-[10px] uppercase tracking-widest hover:bg-zinc-800 transition-all shadow-xl shadow-black/10">
                                        Reserve Experience
                                    </div>
                                    <div className="w-12 h-12 rounded-full border border-black/10 flex items-center justify-center group-hover:bg-zinc-50 transition-all">
                                        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                    </div>
                                </button>
                            </div>
                        </div>

                        {/* Right: Framed Gallery Archive */}
                        <div className="relative group animate-fade-up">
                            {/* Decorative Background Accent */}
                            <div className="absolute -inset-4 bg-zinc-100/50 rounded-[4rem] -rotate-2 scale-95 group-hover:rotate-0 group-hover:scale-100 transition-all duration-1000 -z-10"></div>

                            <div className="relative aspect-[4/5] md:aspect-[3/4] rounded-[3.5rem] overflow-hidden bg-zinc-200 shadow-2xl shadow-black/5 ring-8 ring-white">
                                <img
                                    src={pkg.images?.[0]}
                                    alt={pkg.title}
                                    className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-[3s]"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>

                                {/* Floating Badge */}
                                <div className="absolute top-8 right-8 bg-white/90 backdrop-blur-md px-6 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-white/20">
                                    <div className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse"></div>
                                    <span className="text-[10px] font-bold uppercase tracking-widest">Verified Collection</span>
                                </div>
                            </div>

                            {/* Overlapping Secondary Detail */}
                            <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-3xl bg-white p-2 shadow-2xl hidden md:block transform -rotate-6 hover:rotate-0 transition-transform duration-700 ring-4 ring-white/50 overflow-hidden">
                                <img
                                    src={pkg.images?.[1] || pkg.images?.[0]}
                                    alt="Detail"
                                    className="w-full h-full object-cover rounded-2xl grayscale hover:grayscale-0 transition-all duration-500"
                                />
                            </div>
                        </div>

                    </div>
                </div>

                {/* Vertical Cataloging ID */}
                <div className="absolute top-1/2 -right-12 -translate-y-1/2 rotate-90 hidden xl:flex items-center gap-6">
                    <span className="text-[10px] font-bold uppercase tracking-[0.5em] text-zinc-200">Protocol #{id?.slice(-8).toUpperCase()}</span>
                    <span className="w-24 h-[1px] bg-zinc-100"></span>
                </div>
            </section>

            {/* --- CORE DETAILS SECTION --- (Catalog Layout Concept) */}
            <div className="max-w-8xl mx-auto px-6 md:px-12 py-32">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-20">

                    {/* Left: Overview & Content */}
                    <div className="lg:col-span-8">
                        <div className="mb-24">
                            <div className="flex items-center gap-3 mb-12">
                                <span className="px-4 py-1.5 rounded-full bg-zinc-50 border border-zinc-100 text-[10px] font-bold uppercase tracking-widest text-[#10b981]">
                                    Signature Choice
                                </span>
                                <span className="h-[1px] w-12 bg-zinc-200"></span>
                            </div>
                            <h2 className="text-4xl md:text-6xl font-medium leading-[1.1] tracking-tighter text-black mb-12">
                                {pkg.description ? pkg.description.split('.')[0] + '.' : "A curated journey through the soul of Sri Lanka."}
                            </h2>
                            <p className="text-zinc-500 text-xl md:text-2xl leading-relaxed font-light mb-16 max-w-3xl">
                                {pkg.description || "Step into a land where ancient heritage meets stunning landscapes. Our managed curations ensure your journey is as authentic as it is seamless."}
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 py-16 border-y border-zinc-100">
                                <div className="space-y-6">
                                    <div className="w-12 h-12 rounded-2xl bg-[#0a2e2e]/5 flex items-center justify-center text-[#0a2e2e]">
                                        <ShieldCheck size={24} />
                                    </div>
                                    <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-black">Private Transfers</h4>
                                    <p className="text-zinc-400 text-base font-light leading-relaxed">Climate controlled luxury vehicles with professional handlers, ensuring safety across every destination.</p>
                                </div>
                                <div className="space-y-6">
                                    <div className="w-12 h-12 rounded-2xl bg-[#0a2e2e]/5 flex items-center justify-center text-[#0a2e2e]">
                                        <Globe size={24} />
                                    </div>
                                    <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-black">Expert Guides</h4>
                                    <p className="text-zinc-400 text-base font-light leading-relaxed">Access to certified national guides with deep heritage knowledge, providing insights far beyond conventional paths.</p>
                                </div>
                            </div>
                        </div>

                        {/* Tabs & Tab Content (Upgraded Theme) */}
                        <div className="mb-24">
                            <div className="inline-flex flex-wrap gap-2 p-1.5 bg-zinc-50 rounded-2xl border border-zinc-100 mb-20">
                                {[
                                    { id: 'overview', label: 'Overview', icon: Info, index: '01' },
                                    { id: 'itinerary', label: 'Itinerary', icon: Calendar, index: '02' },
                                    { id: 'map', label: 'Expedition Map', icon: Navigation, index: '03' }
                                ].map(tab => {
                                    const isActive = activeTab === tab.id;
                                    const Icon = tab.icon;
                                    return (
                                        <button
                                            key={tab.id}
                                            onClick={() => setActiveTab(tab.id)}
                                            className={`flex items-center gap-4 py-3.5 px-8 rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] transition-all duration-500 relative ${isActive ? 'bg-black text-white shadow-xl shadow-black/10' : 'text-zinc-400 hover:text-black hover:bg-white'}`}
                                        >
                                            <div className="flex flex-col items-start">
                                                <span className={`text-[8px] mb-0.5 tracking-widest ${isActive ? 'text-white/40' : 'text-zinc-300'}`}>
                                                    {tab.index}
                                                </span>
                                                <div className="flex items-center gap-2">
                                                    <Icon size={12} className={isActive ? 'text-luxury-yellow' : 'text-zinc-300'} />
                                                    {tab.label}
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="min-h-[400px]">
                                {activeTab === 'overview' && (
                                    <div className="animate-fade-up">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                            {pkg.images && pkg.images.length > 1 ? (
                                                pkg.images.slice(1).map((img, idx) => (
                                                    <div key={idx} className="rounded-[2.5rem] overflow-hidden aspect-video bg-zinc-50 border border-zinc-100 relative group">
                                                        <img src={img} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[2s]" alt={`Detail ${idx + 1}`} />
                                                        <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="col-span-full py-20 text-center rounded-[2.5rem] border-2 border-dashed border-zinc-100">
                                                    <Sparkles size={48} className="mx-auto text-zinc-100 mb-6" />
                                                    <p className="text-zinc-400 font-light text-xl">More visual vistas coming soon.</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'itinerary' && (
                                    <div className="animate-fade-up">
                                        <div className="space-y-20 border-l border-zinc-100 ml-6 md:ml-12 pl-12 md:pl-20 py-10">
                                            {itinerary.map((item, idx) => (
                                                <div key={idx} className="relative group">
                                                    <div className="absolute -left-[140px] md:-left-[180px] top-0 flex flex-col items-end w-24 md:w-32">
                                                        <span className="text-[9px] font-bold text-zinc-300 uppercase tracking-widest mb-1">Phase</span>
                                                        <span className={`text-4xl md:text-6xl font-medium transition-colors duration-500 ${idx === 0 ? 'text-black' : 'text-zinc-200 group-hover:text-black'}`}>0{item.day}</span>
                                                    </div>
                                                    <div className={`absolute -left-[54.5px] md:-left-[86.5px] top-2 md:top-4 w-3 h-3 rounded-full transition-all duration-500 ${idx === 0 ? 'bg-black scale-125' : 'bg-zinc-200 group-hover:bg-black group-hover:scale-110'}`}></div>

                                                    <div className="space-y-6">
                                                        {item.locations.map((loc, lIdx) => (
                                                            <div key={lIdx} className="space-y-4">
                                                                <h4 className="text-2xl md:text-3xl font-medium text-black tracking-tight flex items-center gap-3">
                                                                    <MapPin size={24} className="text-red-500 shrink-0" />
                                                                    {loc.name}
                                                                </h4>
                                                                <div className="flex flex-wrap gap-2">
                                                                    {loc.subLocations?.map((sub, sIdx) => (
                                                                        <span key={sIdx} className="px-3 py-1 bg-zinc-50 border border-zinc-100 rounded-full text-[10px] font-black uppercase tracking-widest text-[#10b981]">
                                                                            {sub}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                                <p className="text-zinc-500 text-lg font-light leading-relaxed max-w-2xl">
                                                                    Explore the best of {loc.name} with visits to {loc.subLocations?.join(', ')}. Curated for the perfect blend of relaxation and adventure.
                                                                </p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'map' && (
                                    <div className="animate-fade-up h-[650px] rounded-[3rem] overflow-hidden border border-zinc-100 shadow-2xl relative">
                                        <div className="absolute top-8 left-8 z-10">
                                            <div className="bg-black text-white px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-xl">
                                                Interactive Route Map
                                            </div>
                                        </div>
                                        <DestinationMap locations={pkg.locations} />
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>

                    {/* Right: Booking Sidebar (Hybrid Theme) */}
                    <div className="lg:col-span-4 lg:sticky lg:top-32 h-fit">
                        <div className="bg-[#0a0a0a] text-white rounded-[3rem] p-12 md:p-14 flex flex-col shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-8">
                                <div className="w-2 h-2 rounded-full bg-luxury-yellow animate-pulse"></div>
                            </div>

                            <h3 className="text-3xl font-medium mb-12 tracking-tight">Reserve <br /> Experience</h3>

                            <div className="space-y-8 mb-16">
                                <div className="flex justify-between items-end border-b border-white/5 pb-6">
                                    <span className="text-[10px] uppercase tracking-widest font-bold text-white/30">Total Fare</span>
                                    <span className="text-4xl font-medium text-white tracking-tighter">${pkg.price}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] uppercase tracking-widest font-bold text-white/30">Availability</span>
                                    <span className="text-xs font-bold text-luxury-yellow tracking-widest uppercase">Verified Managed</span>
                                </div>
                                <div className="flex justify-between items-center text-white/30">
                                    <span className="text-[10px] uppercase tracking-widest font-bold">Cancellation</span>
                                    <span className="text-[10px] border border-white/10 rounded-full px-4 py-1 font-bold uppercase tracking-widest">Flexible</span>
                                </div>
                            </div>

                            <button
                                onClick={handleBookingClick}
                                className="w-full bg-[#10b981] text-black text-[11px] font-bold tracking-[0.2em] uppercase py-6 rounded-full hover:bg-[#059669] transition-all flex justify-center items-center gap-4 group"
                            >
                                Confirm Space
                                <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform duration-300" />
                            </button>

                            <div className="mt-12 space-y-4 pt-8 border-t border-white/5">
                                <div className="flex items-center gap-4 text-white/20">
                                    <Phone size={14} className="shrink-0" />
                                    <p className="text-[10px] font-bold uppercase tracking-widest">Concierge Support</p>
                                </div>
                                <div className="flex items-center gap-4 text-white/20">
                                    <ShieldCheck size={14} className="shrink-0" />
                                    <p className="text-[10px] font-bold uppercase tracking-widest">Secure Payments</p>
                                </div>
                            </div>
                        </div>
                        {/* Secondary info below sidebar */}
                        <div className="mt-12 px-6">
                            <h5 className="text-[10px] font-bold uppercase tracking-widest mb-6">Inclusions</h5>
                            <ul className="space-y-4">
                                {['Luxury Private Transport', '5* Accommodation Picks', 'Verified Local Guides', 'All Managed Entrance Fees'].map((item, i) => (
                                    <li key={i} className="flex items-center gap-3 text-sm text-zinc-500 font-light">
                                        <CheckCircle2 size={14} className="text-black" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- FINAL CTA SECTION --- */}
            <section className="py-32 bg-zinc-50">
                <div className="max-w-8xl mx-auto px-6 md:px-12 text-center">
                    <h2 className="text-4xl md:text-7xl font-medium tracking-tight mb-12">
                        Still seeking <br /> perfection?
                    </h2>
                    <Link to="/packagecatalog" className="inline-flex items-center gap-6 text-[11px] font-bold uppercase tracking-[0.3em] group">
                        Browse all managed expeditions
                        <div className="w-12 h-12 rounded-full border border-black flex items-center justify-center group-hover:bg-black group-hover:text-white transition-all duration-500">
                            <ArrowRight size={18} />
                        </div>
                    </Link>
                </div>
            </section>

            {/* --- EDITORIAL AUTH MODAL --- */}
            {showAuthModal && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-fade-in">
                    <div className="bg-white rounded-[4rem] w-full max-w-2xl relative p-12 md:p-20 shadow-2xl overflow-hidden group">
                        {/* Background Decoration */}
                        <div className="absolute top-0 right-0 p-12 text-zinc-50 pointer-events-none group-hover:rotate-12 transition-transform duration-[2s]">
                            <Sparkles size={160} />
                        </div>

                        <button
                            onClick={() => setShowAuthModal(false)}
                            className="absolute top-12 right-12 text-zinc-300 hover:text-black transition-colors"
                        >
                            <X size={32} />
                        </button>

                        <div className="relative z-10 text-center">
                            <div className="flex justify-center mb-10">
                                <div className="w-20 h-20 rounded-[2rem] bg-zinc-50 border border-zinc-100 flex items-center justify-center text-[#10b981]">
                                    <ShieldCheck size={40} />
                                </div>
                            </div>

                            <h2 className="text-4xl md:text-5xl font-medium tracking-tighter leading-none mb-8">
                                Authentication <br />
                                <span className="italic underline decoration-zinc-100 underline-offset-8">Required</span>
                            </h2>
                            <p className="text-zinc-500 font-light text-xl leading-relaxed mb-16 italic">
                                To confirm your space on this managed expedition, we require you to verify your nomadic identity.
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Link
                                    to="/login"
                                    className="px-8 py-5 bg-black text-white font-bold rounded-3xl text-[10px] uppercase tracking-widest hover:bg-zinc-800 flex items-center justify-center gap-3 transition-all"
                                >
                                    <LogIn size={16} /> Resume Access
                                </Link>
                                <Link
                                    to="/register"
                                    className="px-8 py-5 bg-zinc-50 border border-zinc-100 text-[10px] font-bold uppercase tracking-widest rounded-3xl hover:bg-white flex items-center justify-center gap-3 transition-all"
                                >
                                    <User size={16} /> Create Identity
                                </Link>
                            </div>

                            <p className="mt-12 text-[9px] font-bold uppercase tracking-[0.4em] text-zinc-300">Verified Managed Protocol</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PackageDetails;