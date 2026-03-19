import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { LogOut, Scissors, Users, LayoutDashboard, CheckCircle, Clock, CheckCircle2 } from 'lucide-react';

const TailorDashboard = () => {
    const [orders, setOrders] = useState([]);
    const [activeTab, setActiveTab] = useState('orders');
    const navigate = useNavigate();

    // Auth Validation
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        if (!token || user?.role !== 'tailor') {
            navigate('/auth');
            return;
        }
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/order/tailor/${user.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setOrders(res.data);
        } catch (err) {
            console.error('Failed to fetch orders:', err);
        }
    };

    const updateStatus = async (orderId, newStatus) => {
        try {
            await axios.put(`${import.meta.env.VITE_API_BASE_URL}/api/order/${orderId}/status`,
                { status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            fetchOrders();
        } catch (err) {
            console.error('Failed to update status:', err);
        }
    };

    const setOrderPrice = async (orderId) => {
        const price = prompt('Enter the final price for this order (₹):');
        if (!price || isNaN(price) || price <= 0) return alert('Invalid price.');
        try {
            await axios.put(`${import.meta.env.VITE_API_BASE_URL}/api/order/${orderId}/price`, { price: Number(price) }, { headers: { Authorization: `Bearer ${token}` } });
            fetchOrders();
        } catch (err) {
            alert('Failed to set price');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/auth');
    }

    const currentMonth = new Date().getMonth();
    const stats = {
        total: orders.length,
        pending: orders.filter(o => o.status === 'Pending').length,
        inProgress: orders.filter(o => o.status === 'In Progress').length,
        completed: orders.filter(o => o.status === 'Completed').length,
        monthlyIncome: orders
            .filter(o => o.status === 'Completed' && new Date(o.createdAt).getMonth() === currentMonth)
            .reduce((sum, o) => sum + (o.price || 0), 0)
    };

    // Calculate unique customers dynamically from orders to fulfill "Customer Profiles" view
    const uniqueCustomers = Array.from(new Set(orders.map(o => o.customerId?._id)))
        .map(id => orders.find(o => o.customerId?._id === id)?.customerId)
        .filter(Boolean);

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">

            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
                <div className="p-6">
                    <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-purple-600">
                        SmartTailor
                    </h2>
                </div>

                <nav className="flex-1 px-4 space-y-2 mt-4">
                    <button onClick={() => setActiveTab('orders')} className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${activeTab === 'orders' ? 'bg-pink-50 text-pink-700 font-bold' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}>
                        <LayoutDashboard className="w-5 h-5 mr-3" /> Orders Area
                    </button>
                    <button onClick={() => setActiveTab('customers')} className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${activeTab === 'customers' ? 'bg-pink-50 text-pink-700 font-bold' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}>
                        <Users className="w-5 h-5 mr-3" /> Customers
                    </button>
                </nav>

                <div className="p-4 mt-auto">
                    <button onClick={handleLogout} className="flex flex-row items-center justify-center w-full px-4 py-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 font-semibold transition-colors">
                        <LogOut className="w-4 h-4 mr-2" /> Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto p-8">

                <header className="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Welcome, {user?.name} 👋</h1>
                        <p className="text-gray-500 mt-1">Manage your tailoring requests and shop growth.</p>
                    </div>
                    <div className="h-12 w-12 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-pink-200">
                        {user?.name?.charAt(0)}
                    </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
                    {[
                        { title: 'Income', val: `₹${stats.monthlyIncome}`, icon: <span className="text-green-600 font-bold text-xl">₹</span>, bg: 'bg-green-100' },
                        { title: 'Total Orders', val: stats.total, icon: <Scissors className="text-blue-500 w-6 h-6" />, bg: 'bg-blue-50' },
                        { title: 'Pending', val: stats.pending, icon: <Clock className="text-orange-500 w-6 h-6" />, bg: 'bg-orange-50' },
                        { title: 'In Progress', val: stats.inProgress, icon: <CheckCircle className="text-purple-500 w-6 h-6" />, bg: 'bg-purple-50' },
                        { title: 'Completed', val: stats.completed, icon: <CheckCircle2 className="text-green-500 w-6 h-6" />, bg: 'bg-green-50' }
                    ].map((s, i) => (
                        <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-1">{s.title}</p>
                                <p className="text-3xl font-black text-gray-800">{s.val}</p>
                            </div>
                            <div className={`p-4 rounded-xl ${s.bg}`}>
                                {s.icon}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Orders Tab */}
                {activeTab === 'orders' && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-6 border-b border-gray-100">
                            <h3 className="text-xl font-bold text-gray-800">Recent Sewing Requests</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-purple-50">
                                        <th className="p-4 text-sm font-semibold text-purple-800">Order ID</th>
                                        <th className="p-4 text-sm font-semibold text-purple-800">Customer</th>
                                        <th className="p-4 text-sm font-semibold text-purple-800">Clothing</th>
                                        <th className="p-4 text-sm font-semibold text-purple-800">Price</th>
                                        <th className="p-4 text-sm font-semibold text-purple-800">Due Date</th>
                                        <th className="p-4 text-sm font-semibold text-purple-800">Measurement</th>
                                        <th className="p-4 text-sm font-semibold text-purple-800">Status</th>
                                        <th className="p-4 text-sm font-semibold text-purple-800">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.length === 0 ? (
                                        <tr><td colSpan="7" className="p-8 text-center text-gray-500">No orders received yet.</td></tr>
                                    ) : orders.map((o) => (
                                        <tr key={o._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                            <td className="p-4 font-medium text-gray-600 text-sm">{o._id.substring(o._id.length - 6)}</td>
                                            <td className="p-4 font-semibold text-gray-800">{o.customerId?.name} <br /><span className="text-xs text-gray-400 font-normal">{o.customerId?.phone}</span></td>
                                            <td className="p-4 text-gray-700">{o.clothingType}</td>
                                            <td className="p-4 text-gray-800 font-bold">{o.price ? `₹${o.price}` : 'Not Set'}</td>
                                            <td className="p-4 text-gray-600 text-sm">{new Date(o.deliveryDate).toLocaleDateString()}</td>
                                            <td className="p-4 text-gray-600 text-sm">{o.measurements || '--'}</td>
                                            <td className="p-4">
                                                <span className={`px-3 py-1 text-xs font-bold rounded-full ${o.status === 'Completed' ? 'bg-green-100 text-green-700' : (o.status === 'In Progress' ? 'bg-purple-100 text-purple-700' : 'bg-orange-100 text-orange-700')}`}>
                                                    {o.status}
                                                </span>
                                            </td>
                                            <td className="p-4 space-x-2">
                                                {o.status !== 'Completed' && !o.price && <button onClick={() => setOrderPrice(o._id)} className="bg-green-100 hover:bg-green-200 text-green-800 text-xs font-bold py-1 px-3 rounded-lg border border-green-200">Set Price</button>}
                                                {o.status === 'Pending' && <button onClick={() => updateStatus(o._id, 'In Progress')} className="bg-blue-100 hover:bg-blue-200 text-blue-700 text-xs font-bold py-1 px-3 rounded-lg">Accept</button>}
                                                {o.status === 'Pending' && <button onClick={() => updateStatus(o._id, 'Rejected')} className="bg-red-100 hover:bg-red-200 text-red-700 text-xs font-bold py-1 px-3 rounded-lg">Reject</button>}
                                                {o.status === 'In Progress' && <button onClick={() => updateStatus(o._id, 'Ready for Delivery')} className="bg-purple-100 hover:bg-purple-200 text-purple-700 text-xs font-bold py-1 px-3 rounded-lg">Mark Ready</button>}
                                                {o.status === 'Ready for Delivery' && <button onClick={() => updateStatus(o._id, 'Completed')} className="bg-green-100 hover:bg-green-200 text-green-700 text-xs font-bold py-1 px-3 rounded-lg">Deliver</button>}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Customers Tab */}
                {activeTab === 'customers' && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-xl font-bold text-gray-800 mb-6">Your Customers</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {uniqueCustomers.length === 0 ? (
                                <p className="text-gray-500">No customers yet.</p>
                            ) : uniqueCustomers.map((c, i) => (
                                <div key={i} className="border border-gray-100 shadow-sm rounded-xl p-6 hover:shadow-md transition-shadow">
                                    <div className="w-12 h-12 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center font-bold text-xl mb-4">
                                        {c.name.charAt(0)}
                                    </div>
                                    <h4 className="font-bold text-lg text-gray-800">{c.name}</h4>
                                    <p className="text-gray-500 text-sm mt-1">{c.phone}</p>
                                    <p className="text-gray-400 text-xs mt-2 truncate bg-gray-50 px-2 py-1 rounded inline-block">{c.address || 'Address not listed'}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

            </main>
        </div>
    );
};

export default TailorDashboard;
