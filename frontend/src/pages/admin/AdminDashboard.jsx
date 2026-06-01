import { useEffect, useState } from "react";
import { Users, Clock, CheckCircle, XCircle, ShieldCheck, Activity } from "lucide-react";
import { getDashboardStats } from "../../api/adminApi";
import Sidebar from "../../components/common/Sidebar";
import Navbar from "../../components/common/Navbar";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { Link } from "react-router-dom";

const StatCard = ({ icon: Icon, label, value, color, to }) => (
  <Link
    to={to || "#"}
    className={`bg-indigo-950/60 border border-indigo-800/50 rounded-2xl p-5 flex items-center gap-4 hover:border-indigo-600/60 transition-all duration-200 hover:shadow-lg hover:shadow-indigo-900/30 group`}
  >
    <div className={`h-12 w-12 rounded-xl ${color} flex items-center justify-center shadow-lg`}>
      <Icon className="h-6 w-6 text-white" />
    </div>
    <div>
      <p className="text-indigo-400 text-sm">{label}</p>
      <p className="text-white text-2xl font-bold">{value ?? "—"}</p>
    </div>
  </Link>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats()
      .then((res) => setStats(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex h-screen bg-indigo-950 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Admin Dashboard" />
        <main className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="space-y-6 animate-[fadeIn_0.4s_ease-in-out]">
              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <StatCard icon={Users} label="Total Users" value={stats?.totalUsers} color="bg-indigo-600" to="/admin/users" />
                <StatCard icon={Clock} label="Pending Requests" value={stats?.pendingRequests} color="bg-amber-600" to="/admin/requests" />
                <StatCard icon={CheckCircle} label="Approved Users" value={stats?.approvedUsers} color="bg-emerald-600" to="/admin/users" />
                <StatCard icon={XCircle} label="Rejected Requests" value={stats?.rejectedRequests} color="bg-red-600" to="/admin/requests" />
                <StatCard icon={ShieldCheck} label="Total Admins" value={stats?.totalAdmins} color="bg-purple-600" to="/admin/admins" />
                <StatCard icon={Activity} label="Active Users" value={stats?.activeUsers} color="bg-sky-600" to="/admin/users" />
              </div>

              {/* Recent Audit Logs */}
              <div className="bg-indigo-950/60 border border-indigo-800/50 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-white font-semibold text-lg">Recent Activity</h2>
                  <Link to="/admin/audit-logs" className="text-indigo-400 hover:text-indigo-200 text-sm transition-colors">
                    View All →
                  </Link>
                </div>
                {stats?.recentLogs?.length === 0 ? (
                  <p className="text-indigo-500 text-sm text-center py-4">No recent activity.</p>
                ) : (
                  <div className="space-y-3">
                    {stats?.recentLogs?.map((log) => (
                      <div key={log._id} className="flex items-start gap-3 p-3 bg-indigo-900/30 rounded-xl border border-indigo-800/30">
                        <div className="h-2 w-2 rounded-full bg-indigo-400 mt-2 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-white text-sm font-medium">{log.action.replace(/_/g, " ")}</p>
                          <p className="text-indigo-400 text-xs truncate">
                            By <span className="text-indigo-300">{log.performedBy?.name}</span>
                            {log.targetUser && <> → <span className="text-indigo-300">{log.targetUser?.name}</span></>}
                          </p>
                          <p className="text-indigo-600 text-xs">{new Date(log.createdAt).toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
