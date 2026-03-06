import React, { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || "https://smartdine-l22i.onrender.com/api";

const Payments: React.FC = () => {
    const [payments, setPayments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPayments = async () => {
            try {
                const res = await fetch(`${API_URL}/admin/payments`, {
                    headers: { 'Authorization': `Bearer ${JSON.parse(localStorage.getItem('smartdine_user') || '{}').token}` }
                });
                setPayments(await res.json());
            } catch (err) {
                console.error('Failed to fetch payments:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchPayments();
    }, []);

    return (
        <div className="management-card">
            <h3>Payments History</h3>
            {loading ? <p>Loading payments...</p> : (
                <div className="table-responsive">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Customer</th>
                                <th>Amount</th>
                                <th>Payment ID</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {payments.map(payment => (
                                <tr key={payment.id}>
                                    <td>{payment.customerName}</td>
                                    <td>₹{payment.amount}</td>
                                    <td>{payment.paymentId || 'N/A'}</td>
                                    <td><span className={`status-pill pill-${payment.paymentStatus}`}>{payment.paymentStatus}</span></td>
                                    <td>{new Date(payment.updatedAt).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Payments;
