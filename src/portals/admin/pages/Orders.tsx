import React, { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || "https://smartdine-l22i.onrender.com/api";

const Orders: React.FC = () => {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await fetch(`${API_URL}/admin/orders`, {
                    headers: { 'Authorization': `Bearer ${JSON.parse(localStorage.getItem('smartdine_user') || '{}').token}` }
                });
                setOrders(await res.json());
            } catch (err) {
                console.error('Failed to fetch orders:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, []);

    const updateStatus = async (id: number, status: string) => {
        try {
            const token = JSON.parse(localStorage.getItem('smartdine_user') || '{}').token;
            await fetch(`${API_URL}/admin/orders/${id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ status })
            });
            setOrders(orders.map(o => o.id === id ? { ...o, status } : o));
        } catch (err) {
            console.error('Failed to update order status:', err);
        }
    };

    return (
        <div className="management-card">
            <h3>Orders Management</h3>
            {loading ? <p>Loading orders...</p> : (
                <div className="table-responsive">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Table</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Time</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map(order => (
                                <tr key={order.id}>
                                    <td>#{order.id}</td>
                                    <td>{order.tableNumber}</td>
                                    <td>₹{order.totalAmount}</td>
                                    <td><span className={`status-pill pill-${order.status}`}>{order.status}</span></td>
                                    <td>{new Date(order.createdAt).toLocaleTimeString()}</td>
                                    <td>
                                        <select value={order.status} onChange={(e) => updateStatus(order.id, e.target.value)}>
                                            <option value="pending">Pending</option>
                                            <option value="preparing">Preparing</option>
                                            <option value="ready">Ready</option>
                                            <option value="delivered">Delivered</option>
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Orders;
