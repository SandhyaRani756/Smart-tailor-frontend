import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import { MapPin, Navigation } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix leaflet icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to handle map clicks for location picking
const LocationPicker = ({ position, setPosition }) => {
    useMapEvents({
        click(e) {
            setPosition(e.latlng);
        },
    });
    return position === null ? null : <Marker position={position} />;
};

const MapUpdater = ({ center }) => {
    const map = useMap();
    useEffect(() => {
        if (center) map.flyTo(center, 14);
    }, [center, map]);
    return null;
}

const Auth = () => {
    const [role, setRole] = useState('tailor');
    const [isLogin, setIsLogin] = useState(true);
    const navigate = useNavigate();

    // Map State
    const [mapLocation, setMapLocation] = useState({ lat: 20.5937, lng: 78.9629 }); // Default India

    // Form states
    const [formData, setFormData] = useState({
        name: '', shop_name: '', phone: '', password: '',
        services: '', price_range: '', city: 'Default City',
        serviceRadius: 10
    });

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const getUserLocation = () => {
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                    setMapLocation(coords);
                },
                (err) => alert("Could not fetch location. Please pick it on the map manually.")
            );
        } else {
            alert("Geolocation is not supported by your browser.");
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (isLogin) {
                const endpoint = role === 'tailor' ? '/api/auth/tailor/login' : '/api/auth/customer/login';
                const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}${endpoint}`, {
                    phone: formData.phone, password: formData.password
                });

                localStorage.setItem('token', res.data.token);
                localStorage.setItem('user', JSON.stringify(res.data.user));

                navigate(role === 'tailor' ? '/tailor' : '/customer');
            } else {
                const endpoint = role === 'tailor' ? '/api/auth/tailor/register' : '/api/auth/customer/register';
                let payload = { phone: formData.phone, password: formData.password };

                // Save coordinates as [longitude, latitude] for GeoJSON
                payload.location = {
                    type: 'Point',
                    coordinates: [mapLocation.lng, mapLocation.lat]
                };

                if (role === 'tailor') {
                    payload.name = formData.name;
                    payload.shop_name = formData.shop_name || formData.name + ' Tailors';
                    payload.services = formData.services.split(',').map(s => s.trim());
                    payload.priceRange = formData.price_range;
                    payload.serviceRadius = formData.serviceRadius;
                } else {
                    payload.name = formData.name;
                }

                await axios.post(`${import.meta.env.VITE_API_BASE_URL}${endpoint}`, payload);
                alert('Registration successful! Please login.');
                setIsLogin(true);
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Check your required fields or connection');
        }
    };

    return (
        <div className="flex justify-center items-center min-h-screen bg-gray-50 flex-col px-4 py-8">
            <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-purple-600 mb-8">
                SmartTailor Platform
            </h1>

            <div className={`bg-white p-8 rounded-2xl shadow-xl w-full border border-gray-100 transition-all ${!isLogin ? 'max-w-4xl' : 'max-w-md'}`}>

                <div className="flex border-b border-gray-200 mb-6 font-semibold">
                    <button
                        className={`flex-1 pb-3 ${role === 'tailor' ? 'text-pink-600 border-b-2 border-pink-600' : 'text-gray-400 hover:text-gray-600'}`}
                        onClick={() => setRole('tailor')}
                    >Tailor</button>
                    <button
                        className={`flex-1 pb-3 ${role === 'customer' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-gray-400 hover:text-gray-600'}`}
                        onClick={() => setRole('customer')}
                    >Customer</button>
                </div>

                <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
                    {isLogin ? 'Welcome Back!' : 'Create an Account'}
                </h2>

                <form onSubmit={handleSubmit} className={`grid gap-8 ${!isLogin ? 'md:grid-cols-2' : 'grid-cols-1'}`}>

                    {/* Left Column: Form Fields */}
                    <div className="space-y-4">
                        {!isLogin && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                <input type="text" name="name" onChange={handleChange} required className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none" />
                            </div>
                        )}

                        {!isLogin && role === 'tailor' && (
                            <>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Shop Name</label>
                                    <input type="text" name="shop_name" onChange={handleChange} required className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none" />
                                </div>
                                <div className="flex gap-4">
                                    <div className="flex-1">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Price Range</label>
                                        <input type="text" name="price_range" placeholder="₹200 - ₹5000" onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none" />
                                    </div>
                                    <div className="flex-1">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Radius (km)</label>
                                        <input type="number" name="serviceRadius" defaultValue={10} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Services (comma separated)</label>
                                    <input type="text" name="services" placeholder="Shirts, Blouses, Suits" onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none" />
                                </div>
                            </>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                            <input type="text" name="phone" onChange={handleChange} required className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                            <input type="password" name="password" onChange={handleChange} required className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none" />
                        </div>

                        {isLogin && (
                            <button type="submit" className={`w-full py-3 mt-4 rounded-lg text-white font-bold transition-transform active:scale-95 ${role === 'tailor' ? 'bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-90' : 'bg-gradient-to-r from-purple-500 to-indigo-600 hover:opacity-90'}`}>
                                Login
                            </button>
                        )}
                    </div>

                    {/* Right Column: Location Map (Only if Registering) */}
                    {!isLogin && (
                        <div className="flex flex-col h-full space-y-3 border-l pl-0 md:pl-8 border-gray-100">
                            <div className="flex items-center justify-between">
                                <label className="block text-sm font-medium text-gray-700 flex items-center">
                                    <MapPin className="w-4 h-4 mr-1 text-pink-500" /> Preciously drop your pin
                                </label>
                                <button type="button" onClick={getUserLocation} className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg flex items-center font-bold hover:bg-indigo-100 transition-colors">
                                    <Navigation className="w-3 h-3 mr-1" /> Use Current Location
                                </button>
                            </div>
                            <div className="w-full h-64 md:h-full min-h-[250px] bg-slate-100 rounded-xl overflow-hidden border border-gray-200">
                                <MapContainer center={[mapLocation.lat, mapLocation.lng]} zoom={4} className="h-full w-full relative z-0">
                                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                    <MapUpdater center={[mapLocation.lat, mapLocation.lng]} />
                                    <LocationPicker position={mapLocation} setPosition={setMapLocation} />
                                </MapContainer>
                            </div>
                            <p className="text-xs text-gray-400 text-center pb-2">Drag or click on the map to manually adjust your location.</p>

                            <button type="submit" className={`w-full py-3 rounded-lg text-white font-bold transition-transform active:scale-95 mt-auto ${role === 'tailor' ? 'bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-90' : 'bg-gradient-to-r from-purple-500 to-indigo-600 hover:opacity-90'}`}>
                                Register Account
                            </button>
                        </div>
                    )}

                </form>

                <p className="text-center text-sm text-gray-500 mt-6 pt-6 border-t border-gray-100">
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <button onClick={() => setIsLogin(!isLogin)} className="font-semibold text-gray-800 hover:underline">
                        {isLogin ? "Register now" : "Login instead"}
                    </button>
                </p>
            </div>
        </div>
    );
};

export default Auth;
