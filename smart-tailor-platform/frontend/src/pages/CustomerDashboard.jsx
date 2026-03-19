import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { LogOut, MapPin, Search, Star, History, Compass } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix leaflet icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const LocationMarker = ({ coords }) => {
    const map = useMap();
    useEffect(() => {
        if (coords) map.flyTo(coords, map.getZoom());
    }, [coords, map]);
    return coords ? <Marker position={coords}><Popup>You are here</Popup></Marker> : null;
};

const CustomerDashboard = () => {
    const [tailors, setTailors] = useState([]);
    const [myOrders, setMyOrders] = useState([]);
    const [activeTab, setActiveTab] = useState('discover');

    // Discovery Filters
    const [radius, setRadius] = useState(10);
    const [location, setLocation] = useState(null); // {lat, lng}

    // Order Modal
    const [selectedTailor, setSelectedTailor] = useState(null);
    const [orderForm, setOrderForm] = useState({ clothingType: '', measurements: '', deliveryDate: '' });

    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        if (!token || user?.role !== 'customer') {
            navigate('/auth');
            return;
        }
        fetchOrders();
        // Automatically fetch tailors once we grab location, or fallback to default
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                setLocation(coords);
                fetchTailors(coords.lat, coords.lng, radius);
            },
            () => {
                // Fallback: Fetch all tailors if location denied
                fetchTailors(null, null, null);
            }
        );
    }, []);

    const fetchTailors = async (lat, lng, r) => {
        try {
            const endpoint = lat && lng
                ? `${import.meta.env.VITE_API_BASE_URL}/api/tailor/nearby?lat=${lat}&lng=${lng}&radius=${r}`
                : `${import.meta.env.VITE_API_BASE_URL}/api/tailor/nearby`;
            const res = await axios.get(endpoint);
            setTailors(res.data);
        } catch (err) { console.error('Error fetching tailors:', err); }
    };

    const handleRadiusChange = (e) => {
        setRadius(e.target.value);
        if (location) fetchTailors(location.lat, location.lng, e.target.value);
    }

    const fetchOrders = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/order/customer/${user.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMyOrders(res.data);
        } catch (err) { console.error('Error fetching orders:', err); }
    };

    const submitOrder = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/order`, {
                tailorId: selectedTailor._id,
                customerId: user.id,
                clothingType: orderForm.clothingType,
                measurements: orderForm.measurements,
                deliveryDate: orderForm.deliveryDate
            }, { headers: { Authorization: `Bearer ${token}` } });

            alert('Stitching request successfully sent!');
            setSelectedTailor(null);
            setOrderForm({ clothingType: '', measurements: '', deliveryDate: '' });
            fetchOrders();
            setActiveTab('history');
        } catch (err) {
            alert('Failed to place order');
        }
    };

    const rateOrder = async (orderId) => {
        const score = prompt('Rate this tailor from 1 to 5 stars:');
        if (!score || isNaN(score) || score < 1 || score > 5) return alert('Invalid rating. Must be 1-5.');
        try {
            await axios.put(`${import.meta.env.VITE_API_BASE_URL}/api/order/${orderId}/rate`, { rating: Number(score) }, { headers: { Authorization: `Bearer ${token}` } });
            alert('Thanks for rating!');
            fetchOrders();
        } catch (err) {
            alert('Failed to submit rating');
        }
    };

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
                <div className="p-6">
                    <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-600">
                        SmartTailor
                    </h2>
                </div>
                <nav className="flex-1 px-4 space-y-2 mt-4">
                    <button onClick={() => setActiveTab('discover')} className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${activeTab === 'discover' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}>
                        <Compass className="w-5 h-5 mr-3" /> Find Tailors
                    </button>
                    <button onClick={() => setActiveTab('history')} className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${activeTab === 'history' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}>
                        <History className="w-5 h-5 mr-3" /> My Orders
                    </button>
                </nav>
                <div className="p-4 mt-auto">
                    <button onClick={() => { localStorage.clear(); navigate('/auth'); }} className="flex items-center justify-center w-full px-4 py-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 font-semibold transition-colors">
                        <LogOut className="w-4 h-4 mr-2" /> Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto w-full relative">

                {activeTab === 'discover' && (
                    <div className="p-8 pb-32">
                        <header className="mb-8">
                            <h1 className="text-3xl font-black text-gray-800">Find Trusted Local Tailors</h1>
                            <p className="text-gray-500 mt-2">Discover top-rated tailors near you based on verified services and pricing.</p>
                        </header>

                        {/* Map & Filters Container */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8 flex flex-col md:flex-row gap-8">

                            {/* Filters */}
                            <div className="w-full md:w-1/3">
                                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center"><Search className="w-5 h-5 mr-2 text-indigo-500" /> Filters & Location</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Search Radius ({radius} km)</label>
                                        <input type="range" min="1" max="50" value={radius} onChange={handleRadiusChange} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
                                    </div>
                                    <div className="p-4 bg-blue-50 text-blue-800 rounded-xl text-sm font-medium">
                                        {location ? '📍 Auto-detecting tailors near your current location.' : '⚠️ Location disabled. Showing world-wide tailors.'}
                                    </div>
                                </div>
                            </div>

                            {/* Map */}
                            <div className="w-full md:w-2/3 h-64 rounded-xl overflow-hidden shadow-inner border border-gray-100 z-10 relative isolate">
                                <MapContainer center={location ? [location.lat, location.lng] : [20.5937, 78.9629]} zoom={location ? 13 : 4} className="h-full z-10 w-full relative isolate">
                                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap contributors' />
                                    {location && <LocationMarker coords={location} />}
                                    {tailors.map(t => (
                                        t.location?.coordinates && t.location.coordinates.length === 2 && (
                                            <Marker key={t._id} position={[t.location.coordinates[1], t.location.coordinates[0]]}>
                                                <Popup><b>{t.name}</b><br />{t.priceRange}</Popup>
                                            </Marker>
                                        )
                                    ))}
                                </MapContainer>
                            </div>
                        </div>

                        {/* Tailors Grid */}
                        <h3 className="text-xl font-bold text-gray-800 mb-6">Tailors In Your Area ({tailors.length})</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {tailors.map(t => (
                                <div key={t._id} onClick={() => setSelectedTailor(t)} className="bg-white border cursor-pointer border-gray-100 shadow-sm rounded-2xl p-6 hover:shadow-lg hover:border-indigo-300 transition-all transform hover:-translate-y-1">
                                    <h4 className="font-bold text-xl text-gray-800 mb-1">{t.name}</h4>
                                    <p className="text-gray-500 text-sm mb-3 flex items-center">
                                        <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                                        {t.rating > 0 ? `${t.rating.toFixed(1)} (${t.totalRatings} ratings)` : 'New Tailor'}
                                        {t.calculatedDistance !== undefined && (
                                            <span className="ml-2 text-indigo-600 font-bold flex items-center">
                                                • {(t.calculatedDistance / 1000).toFixed(1)} km away
                                            </span>
                                        )}
                                    </p>
                                    <div className="mb-4 space-y-2">
                                        <p className="text-sm text-gray-600"><span className="font-semibold text-gray-800">Price Range:</span> {t.priceRange || 'Variable'}</p>
                                        <p className="text-sm text-gray-600"><span className="font-semibold text-gray-800">Services:</span> {t.services?.join(', ') || 'General Stitching'}</p>
                                    </div>
                                    <button className="w-full py-2 bg-indigo-50 text-indigo-600 font-bold rounded-xl hover:bg-indigo-100 transition-colors">
                                        Request Stitching
                                    </button>
                                </div>
                            ))}
                            {tailors.length === 0 && <p className="text-gray-500 col-span-3">No tailors found. Try expanding your radius.</p>}
                        </div>
                    </div>
                )}

                {/* History Tab */}
                {activeTab === 'history' && (
                    <div className="p-8">
                        <header className="mb-8">
                            <h1 className="text-3xl font-black text-gray-800">My Orders</h1>
                            <p className="text-gray-500 mt-2">Track your stitching requests in real-time.</p>
                        </header>
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-indigo-50">
                                        <th className="p-4 text-sm font-semibold text-indigo-800">Order ID</th>
                                        <th className="p-4 text-sm font-semibold text-indigo-800">Tailor</th>
                                        <th className="p-4 text-sm font-semibold text-indigo-800">Item</th>
                                        <th className="p-4 text-sm font-semibold text-indigo-800">Price</th>
                                        <th className="p-4 text-sm font-semibold text-indigo-800">Due Date</th>
                                        <th className="p-4 text-sm font-semibold text-indigo-800">Status</th>
                                        <th className="p-4 text-sm font-semibold text-indigo-800">Rating</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {myOrders.length === 0 ? (
                                        <tr><td colSpan="6" className="p-8 text-center text-gray-500">No orders yet.</td></tr>
                                    ) : myOrders.map((o) => (
                                        <tr key={o._id} className="border-b border-gray-50 hover:bg-gray-50">
                                            <td className="p-4 font-medium text-gray-600 text-sm">{o._id.substring(o._id.length - 6)}</td>
                                            <td className="p-4 font-semibold text-gray-800">{o.tailorId?.name}</td>
                                            <td className="p-4 text-gray-700">{o.clothingType}</td>
                                            <td className="p-4 text-gray-800 font-bold">{o.price ? `₹${o.price}` : 'Pending'}</td>
                                            <td className="p-4 text-gray-600 text-sm">{new Date(o.deliveryDate).toLocaleDateString()}</td>
                                            <td className="p-4">
                                                <span className={`px-3 py-1 text-xs font-bold rounded-full ${o.status === 'Completed' ? 'bg-green-100 text-green-700' : (o.status === 'In Progress' ? 'bg-purple-100 text-purple-700' : 'bg-orange-100 text-orange-700')}`}>
                                                    {o.status}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                {o.status === 'Completed' && !o.rating && (
                                                    <button onClick={() => rateOrder(o._id)} className="bg-yellow-100 text-yellow-700 hover:bg-yellow-200 text-xs font-bold py-1 px-3 rounded-lg">Rate</button>
                                                )}
                                                {o.rating && <span className="text-yellow-500 font-bold">{o.rating} ⭐</span>}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Modal for Order Placement */}
                {selectedTailor && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-indigo-50">
                                <h3 className="text-xl font-bold text-indigo-900">Requesting: {selectedTailor.name}</h3>
                                <button onClick={() => setSelectedTailor(null)} className="text-gray-500 hover:text-gray-800 font-bold px-3 py-1 bg-white rounded-lg shadow-sm">&times;</button>
                            </div>
                            <form onSubmit={submitOrder} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Clothing Type</label>
                                    <input type="text" placeholder="e.g. Suit, Blouse" required value={orderForm.clothingType} onChange={e => setOrderForm({ ...orderForm, clothingType: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Measurements / Notes (Optional)</label>
                                    <textarea rows="3" placeholder="Chest: 40in, specific collar design..." value={orderForm.measurements} onChange={e => setOrderForm({ ...orderForm, measurements: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"></textarea>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Upload Reference Image (Feature placeholder)</label>
                                    <input type="file" className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Requested Delivery Date</label>
                                    <input type="date" required value={orderForm.deliveryDate} onChange={e => setOrderForm({ ...orderForm, deliveryDate: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
                                </div>
                                <button type="submit" className="w-full py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold rounded-xl hover:opacity-90 transition-opacity">
                                    Send Stitching Request
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default CustomerDashboard;
