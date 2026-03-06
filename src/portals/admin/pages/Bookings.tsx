import React, { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || "https://smartdine-l22i.onrender.com/api";

const Bookings: React.FC = () => {
    const [bookings, setBookings] = useState<any[]>([]);
    const [tables, setTables] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            const token = JSON.parse(localStorage.getItem('smartdine_user') || '{}').token;
            try {
                const [bRes, tRes] = await Promise.all([
                    fetch(`${API_URL}/admin/bookings`, { headers: { 'Authorization': `Bearer ${token}` } }),
                    fetch(`${API_URL}/admin/tables`, { headers: { 'Authorization': `Bearer ${token}` } })
                ]);
                setBookings(await bRes.json());
                setTables(await tRes.json());
            } catch (err) {
                console.error('Failed to fetch bookings data:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const updateStatus = async (id: number, status: string) => {
        try {
            const token = JSON.parse(localStorage.getItem('smartdine_user') || '{}').token;
            await fetch(`${API_URL}/admin/bookings/${id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ status })
            });
            setBookings(bookings.map(b => b.id === id ? { ...b, status } : b));
        } catch (err) {
            console.error('Failed to update booking status:', err);
        }
    };

    const assignTable = async (id: number, tableId: number) => {
        try {
            const token = JSON.parse(localStorage.getItem('smartdine_user') || '{}').token;
            await fetch(`${API_URL}/admin/bookings/${id}/assign-table`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ tableId })
            });
            alert('Table assigned!');
            window.location.reload();
        } catch (err) {
            console.error('Failed to assign table:', err);
        }
    };

    return (
        <div className="management-card">
            <h3>Table Bookings</h3>
            {loading ? <p>Loading bookings...</p> : (
                <div className="table-responsive">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Customer</th>
                                <th>Date/Time</th>
                                <th>Guests</th>
                                <th>Status</th>
                                <th>Payment</th>
                                <th>Assign Table</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.map(booking => (
                                <tr key={booking.id}>
                                    <td>{booking.customerName}</td>
                                    <td>{new Date(booking.date).toLocaleDateString()} {booking.time}</td>
                                    <td>{booking.guests}</td>
                                    <td><span className={`status-pill pill-${booking.status}`}>{booking.status}</span></td>
                                    <td><span className={`status-pill pill-${booking.paymentStatus}`}>{booking.paymentStatus}</span></td>
                                    <td>
                                        <select onChange={(e) => assignTable(booking.id, Number(e.target.value))} defaultValue="">
                                            <option value="" disabled>Assign Table</option>
                                            {tables.filter(t => t.status === 'available').map(t => (
                                                <option key={t.id} value={t.id}>Table {t.tableNumber} ({t.capacity} seats)</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td>
                                        {booking.status === 'pending' && (
                                            <>
                                                <button className="btn-confirm" onClick={() => updateStatus(booking.id, 'confirmed')}>Confirm</button>
                                                <button className="btn-cancel" onClick={() => updateStatus(booking.id, 'cancelled')}>Cancel</button>
                                            </>
                                        )}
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

export default Bookings;
