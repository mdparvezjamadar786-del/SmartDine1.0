import React, { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || "https://smartdine-l22i.onrender.com/api";

const Dashboard: React.FC = () => {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await fetch(`${API_URL}/admin/stats`, {
                    headers: { 'Authorization': `Bearer ${JSON.parse(localStorage.getItem('smartdine_user') || '{}').token}` }
                });
                const data = await res.json();
                setStats(data);
            } catch (err) {
                console.error('Failed to fetch stats:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div className="loading">Loading stats...</div>;

    const statCards = [
        { label: 'Total Orders', value: stats?.totalOrders || 0, icon: '📋', color: '#4e73df' },
        { label: 'Total Revenue', value: `₹${stats?.totalRevenue || 0}`, icon: '💰', color: '#1cc88a' },
        { label: 'Active Users', value: stats?.activeUsers || 0, icon: '👥', color: '#36b9cc' },
        { label: 'Staff Members', value: stats?.staffMembers || 0, icon: '👨‍💼', color: '#f6c23e' },
    ];

    return (
        <div className="stats-container">
            <div className="stats-grid">
                {statCards.map(stat => (
                    <div key={stat.label} className="stat-card" style={{ borderLeft: `4px solid ${stat.color}` }}>
                        <div className="stat-info">
                            <span className="stat-label">{stat.label}</span>
                            <span className="stat-value">{stat.value}</span>
                        </div>
                        <div className="stat-icon-wrapper" style={{ color: stat.color }}>
                            {stat.icon}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Dashboard;
