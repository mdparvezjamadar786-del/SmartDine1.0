import React, { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || "https://smartdine-l22i.onrender.com/api";

const Tables: React.FC = () => {
    const [tables, setTables] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [newTable, setNewTable] = useState({ tableNumber: '', capacity: 2 });

    useEffect(() => {
        const fetchTables = async () => {
            try {
                const res = await fetch(`${API_URL}/admin/tables`, {
                    headers: { 'Authorization': `Bearer ${JSON.parse(localStorage.getItem('smartdine_user') || '{}').token}` }
                });
                setTables(await res.json());
            } catch (err) {
                console.error('Failed to fetch tables:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchTables();
    }, []);

    const addTable = async () => {
        if (!newTable.tableNumber) return;
        try {
            const token = JSON.parse(localStorage.getItem('smartdine_user') || '{}').token;
            const res = await fetch(`${API_URL}/admin/tables`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ ...newTable, status: 'available' })
            });
            const data = await res.json();
            setTables([...tables, data]);
            setNewTable({ tableNumber: '', capacity: 2 });
        } catch (err) {
            console.error('Failed to add table:', err);
        }
    };

    const deleteTable = async (id: number) => {
        if (!window.confirm('Delete this table?')) return;
        try {
            const token = JSON.parse(localStorage.getItem('smartdine_user') || '{}').token;
            await fetch(`${API_URL}/admin/tables/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setTables(tables.filter(t => t.id !== id));
        } catch (err) {
            console.error('Failed to delete table:', err);
        }
    };

    return (
        <div className="management-card">
            <h3>Table Management</h3>
            <div className="add-form">
                <input type="number" placeholder="Table Number" value={newTable.tableNumber} onChange={e => setNewTable({ ...newTable, tableNumber: e.target.value })} />
                <input type="number" placeholder="Capacity" value={newTable.capacity} onChange={e => setNewTable({ ...newTable, capacity: Number(e.target.value) })} />
                <button onClick={addTable}>Add Table</button>
            </div>
            {loading ? <p>Loading tables...</p> : (
                <div className="table-responsive">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Table #</th>
                                <th>Capacity</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tables.map(table => (
                                <tr key={table.id}>
                                    <td>{table.tableNumber}</td>
                                    <td>{table.capacity}</td>
                                    <td><span className={`status-pill pill-${table.status}`}>{table.status}</span></td>
                                    <td>
                                        <button className="btn-delete" onClick={() => deleteTable(table.id)}>Delete</button>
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

export default Tables;
