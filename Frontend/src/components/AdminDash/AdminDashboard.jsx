import React, { useState, useEffect } from 'react';
import { Shield, Users, Building, Activity, LogOut, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { apiConnector } from '../../services/apiconnector';
import { stationEndpoints } from '../../services/api';
import { logout } from '../../services/operations/authAPI';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
  const { user } = useSelector((state) => state.profile);
  const { token } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [pendingStations, setPendingStations] = useState([]);
  const [verifyingId, setVerifyingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [stats, setStats] = useState([
    { label: 'Total Users', value: '0', icon: Users, color: 'bg-blue-500' },
    { label: 'Total Stations', value: '0', icon: Building, color: 'bg-green-500' },
    { label: 'System Health', value: '99.9%', icon: Activity, color: 'bg-purple-500' },
  ]);

  // Update stats with total stations
  const updateStatsWithStations = (totalStations) => {
    setStats(prev => {
      return prev.map(stat => {
        if (stat.label === 'Total Stations') {
          return { ...stat, value: totalStations.toString() };
        }
        return stat;
      });
    });
  };

  // Fetch admin stats and pending requests queue
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch total verified stations
        const stationsRes = await apiConnector(
          'GET',
          stationEndpoints.GET_ALL_STATION,
          null,
          { Authorization: `Bearer ${token}` }
        );
        
        const totalStations = stationsRes?.data?.data?.length || 0;
        updateStatsWithStations(totalStations);

        // Fetch pending unverified stations
        try {
          const pendingRes = await apiConnector(
            'GET',
            stationEndpoints.GET_PENDING_STATIONS_API,
            null,
            { Authorization: `Bearer ${token}` }
          );
          if (pendingRes?.data?.data) {
            setPendingStations(pendingRes.data.data);
          }
        } catch (err) {
          console.error("Error fetching pending stations:", err);
        }

      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchDashboardData();
    }
  }, [token]);

  // Handle station approval/verification
  const handleVerifyStation = async (stationId) => {
    try {
      setVerifyingId(stationId);
      const response = await apiConnector(
        'PUT',
        `${stationEndpoints.VERIFY_STATION_API}/${stationId}`,
        {},
        { Authorization: `Bearer ${token}` }
      );
      
      if (response?.data?.success) {
        toast.success("Station approved successfully! Now publicly visible.");
        // Remove approved station from pending list
        setPendingStations(prev => prev.filter(s => s.id !== stationId));
        // Increment Total Stations count dynamically
        setStats(prev => prev.map(stat => {
          if (stat.label === 'Total Stations') {
            return { ...stat, value: (parseInt(stat.value || 0) + 1).toString() };
          }
          return stat;
        }));
      } else {
        toast.error(response?.data?.message || "Failed to approve station");
      }
    } catch (err) {
      console.error("Error verifying station:", err);
      toast.error("Error verifying station request");
    } finally {
      setVerifyingId(null);
    }
  };

  // Handle station rejection/deletion
  const handleDeleteStation = async (stationId, stationName) => {
    if (!window.confirm(`Are you sure you want to delete the station "${stationName}" permanently?`)) {
      return;
    }

    try {
      setDeletingId(stationId);
      const response = await apiConnector(
        'DELETE',
        `${stationEndpoints.ADMIN_DELETE_STATION_API}/${stationId}`,
        null,
        { Authorization: `Bearer ${token}` }
      );

      if (response?.status === 200 || response?.data?.success || response?.data?.message) {
        toast.success("Station request deleted successfully!");
        setPendingStations(prev => prev.filter(s => s.id !== stationId));
      } else {
        toast.error("Failed to delete station");
      }
    } catch (err) {
      console.error("Error deleting station:", err);
      const errorMsg = err?.response?.data?.message || err.message || "Error deleting station request";
      toast.error(`Deletion failed: ${errorMsg}`);
    } finally {
      setDeletingId(null);
    }
  };

  const handleLogout = () => {
    dispatch(logout(navigate));
  };

  return (
    <div className="p-6 max-w-7xl mx-auto w-full">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Shield className="w-8 h-8 text-blue-600" />
            Admin Dashboard
          </h1>
          <p className="text-gray-600 mt-2">Welcome back, {user?.name || 'Administrator'}!</p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          <LogOut size={18} /> Logout
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block">
            <Activity className="w-8 h-8 animate-spin text-blue-600" />
          </div>
          <p className="mt-2 text-gray-600">Loading admin dashboard...</p>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 flex items-center gap-4">
                  <div className={`p-4 rounded-lg text-white ${stat.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                    <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pending Requests Queue Section */}
          <div className="bg-white rounded-xl shadow-sm border border-amber-200 p-6 mb-8 overflow-hidden">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 rounded-lg text-amber-600">
                  <Clock className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Pending Station Approval Requests</h2>
                  <p className="text-sm text-gray-500">Review and verify new charging stations submitted by owners before going public</p>
                </div>
              </div>
              <span className="bg-amber-100 text-amber-800 text-xs font-semibold px-3 py-1 rounded-full">
                {pendingStations.length} Pending
              </span>
            </div>

            {pendingStations.length === 0 ? (
              <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
                <p className="text-gray-600 font-medium">All caught up!</p>
                <p className="text-sm text-gray-400 mt-1">No pending station submissions requiring review.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                      <th className="p-4 font-semibold">Station Details</th>
                      <th className="p-4 font-semibold">Owner Info</th>
                      <th className="p-4 font-semibold">Location</th>
                      <th className="p-4 font-semibold">Capacity</th>
                      <th className="p-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {pendingStations.map(station => (
                      <tr key={station.id} className="hover:bg-amber-50/20 transition-colors">
                        <td className="p-4">
                          <div className="font-bold text-gray-900">{station.name}</div>
                          <div className="text-xs text-gray-500 font-medium mt-0.5">{station.companyName || 'Individual Owner'}</div>
                        </td>
                        <td className="p-4">
                          <div className="text-sm font-medium text-gray-800">{station.owner?.name || 'Unknown Owner'}</div>
                          <div className="text-xs text-gray-500 mt-0.5">{station.owner?.email || 'N/A'}</div>
                        </td>
                        <td className="p-4">
                          <div className="text-sm text-gray-700 max-w-xs truncate" title={station.address}>{station.address}</div>
                          <div className="text-xs text-gray-400 mt-0.5">
                            {[station.city, station.state, station.zipCode].filter(Boolean).join(', ')}
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700">
                            {station.totalSlots} Slots
                          </span>
                        </td>
                        <td className="p-4 text-right flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleVerifyStation(station.id)}
                            disabled={verifyingId === station.id || deletingId === station.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 disabled:opacity-50 transition-all shadow-sm hover:shadow"
                          >
                            {verifyingId === station.id ? (
                              <>
                                <Activity className="w-3.5 h-3.5 animate-spin" /> Approving...
                              </>
                            ) : (
                              <>
                                <CheckCircle className="w-3.5 h-3.5" /> Approve
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => handleDeleteStation(station.id, station.name)}
                            disabled={verifyingId === station.id || deletingId === station.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-medium hover:bg-red-100 disabled:opacity-50 transition-all"
                            title="Reject and delete station permanently"
                          >
                            {deletingId === station.id ? (
                              <>
                                <Activity className="w-3.5 h-3.5 animate-spin" /> Deleting...
                              </>
                            ) : (
                              <>
                                <AlertCircle className="w-3.5 h-3.5" /> Reject
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Admin Panel Features */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold mb-4">📊 Admin Panel Features</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h3 className="font-semibold text-blue-900 mb-2">👥 User Management</h3>
                <p className="text-sm text-blue-700">View and manage all users, roles, and permissions</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <h3 className="font-semibold text-green-900 mb-2">🏢 Station Management</h3>
                <p className="text-sm text-green-700">Monitor and manage all charging stations</p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <h3 className="font-semibold text-purple-900 mb-2">📧 Notifications</h3>
                <p className="text-sm text-purple-700">Send system-wide notifications to users</p>
              </div>
              <div className="p-4 bg-orange-50 rounded-lg">
                <h3 className="font-semibold text-orange-900 mb-2">📈 Analytics</h3>
                <p className="text-sm text-orange-700">View system usage and performance metrics</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
