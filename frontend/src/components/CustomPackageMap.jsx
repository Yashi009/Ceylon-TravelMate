import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    GoogleMap, useJsApiLoader, Marker, DirectionsRenderer
} from '@react-google-maps/api';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
const SRI_LANKA_CENTER = { lat: 7.8731, lng: 80.7718 };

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

const mapContainerStyle = { width: '100%', height: '100%' };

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
  <circle cx="10" cy="10" r="8" fill="#10b981"/>
  <circle cx="10" cy="10" r="4" fill="#ffffff"/>
</svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const CustomPackageMap = ({ selectedLocations }) => {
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
        if (!isLoaded || !selectedLocations) return;

        const resolveCoords = async () => {
            const resolved = [];
            for (let i = 0; i < selectedLocations.length; i++) {
                const place = selectedLocations[i];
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
                setDirections(null);
                mapRef.current?.panTo({ lat: resolved[0].lat, lng: resolved[0].lng });
                mapRef.current?.setZoom(10);
            } else {
                setDirections(null);
                mapRef.current?.setZoom(7);
                mapRef.current?.panTo(SRI_LANKA_CENTER);
            }
        };

        resolveCoords();
    }, [selectedLocations, isLoaded]);

    if (!isLoaded) {
        return <div className="w-full h-full bg-zinc-50 flex items-center justify-center text-[10px] font-bold uppercase tracking-widest text-zinc-300">Loading Map...</div>;
    }

    const directionsOptions = {
        suppressMarkers: true,
        polylineOptions: {
            strokeColor: '#10b981',
            strokeOpacity: 0.8,
            strokeWeight: 3,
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
                        key={`${marker.place}-${idx}`}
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
            
            <div className="absolute bottom-6 left-6 right-6">
                <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-zinc-100 shadow-xl flex items-center justify-between">
                    <div className="flex -space-x-2">
                        {markers.map((m, i) => (
                            <div key={i} className="w-8 h-8 rounded-full bg-black text-white border-2 border-white flex items-center justify-center text-[8px] font-bold">
                                {i + 1}
                            </div>
                        ))}
                        {markers.length === 0 && <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 pl-2">Select locations to view route</span>}
                    </div>
                    {markers.length > 0 && (
                        <span className="text-[9px] font-bold uppercase tracking-widest text-[#10b981]">
                            {markers.length} Regions Mapped
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CustomPackageMap;
