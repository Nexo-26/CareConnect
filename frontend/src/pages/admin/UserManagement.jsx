import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Users, Search, Trash2, ShieldAlert, ArrowLeft, ArrowRight } from 'lucide-react';
import Spinner from '../../components/common/Spinner';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchRole, setSearchRole] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchUsersList();
  }, [page, searchRole]);

  const fetchUsersList = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        per_page: 15
      };
      if (searchRole) params.role = searchRole;

      const res = await api.get('/admin/users', { params });
      if (res.success) {
        setUsers(res.data);
        if (res.meta) {
          setTotalPages(Math.ceil(res.meta.total / res.meta.per_page) || 1);
        }
      }
    } catch (err) {
      console.error("Failed to load user directories:", err);
      toast.error("Failed to load user listing");
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivate = async (userId) => {
    if (!window.confirm("Are you sure you want to soft-delete/deactivate this user account?")) return;
    
    try {
      const res = await api.delete(`/admin/users/${userId}`);
      if (res.success) {
        toast.success("User account deactivated successfully!");
        fetchUsersList(); // Reload active list
      }
    } catch (err) {
      toast.error(err.message || "Failed to deactivate user");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Registered User Directory</h1>
        <p className="text-slate-400 text-sm mt-1">Audit active profiles, search by role, and soft-deactivate user accounts</p>
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-card rounded-2xl p-6 border border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-1.5 shrink-0">
          <Users className="w-4.5 h-4.5 text-sky-400" /> Filter Directory
        </h3>

        <div className="flex gap-3 w-full sm:w-auto">
          <select
            value={searchRole}
            onChange={(e) => {
              setSearchRole(e.target.value);
              setPage(1); // Reset page
            }}
            className="glass-input text-xs cursor-pointer py-2 w-full sm:w-48 bg-slate-900"
          >
            <option value="">All Roles</option>
            <option value="patient">Patients Only</option>
            <option value="doctor">Doctors Only</option>
            <option value="admin">Administrators</option>
          </select>
        </div>
      </div>

      {/* User Table Grid */}
      <div className="glass-card rounded-2xl border border-slate-900 overflow-hidden">
        {loading ? (
          <div className="py-24"><Spinner text="Querying user records..." /></div>
        ) : users.length === 0 ? (
          <div className="text-center py-16 text-slate-500 text-sm">
            No registered users found matching the selected filters.
          </div>
        ) : (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/80 text-slate-400 border-b border-slate-900 font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Full Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Phone</th>
                  <th className="px-6 py-4">Account Role</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-slate-900/60 hover:bg-slate-900/10 text-slate-300">
                    <td className="px-6 py-4 font-bold text-slate-200">{u.name}</td>
                    <td className="px-6 py-4 font-mono">{u.email}</td>
                    <td className="px-6 py-4">{u.phone || 'N/A'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                        u.role === 'admin' 
                          ? 'bg-purple-500/10 text-purple-400 border border-purple-500/25'
                          : u.role === 'doctor'
                          ? 'bg-sky-500/10 text-sky-400 border border-sky-500/25'
                          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {u.is_active ? (
                        <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span> Active
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-rose-400 flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-rose-400"></span> Soft-Deleted
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {u.is_active && u.role !== 'admin' && (
                        <button
                          onClick={() => handleDeactivate(u.id)}
                          className="p-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 hover:border-rose-500/35 text-rose-400 rounded-lg active:scale-95 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 text-xs font-semibold text-slate-400">
          <button
            onClick={() => setPage(prev => Math.max(prev - 1, 1))}
            disabled={page === 1}
            className="p-2 bg-slate-900 border border-slate-800 rounded-xl disabled:opacity-50"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <span>Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
            disabled={page === totalPages}
            className="p-2 bg-slate-900 border border-slate-800 rounded-xl disabled:opacity-50"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

    </div>
  );
};

export default UserManagement;
