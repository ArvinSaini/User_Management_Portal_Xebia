import { CheckCircle, Clock, UserCircle, Mail, Phone, ShieldCheck } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import Sidebar from "../../components/common/Sidebar";
import Navbar from "../../components/common/Navbar";
import { Link } from "react-router-dom";

const UserDashboard = () => {
  const { user } = useAuth();

  const statusConfig = {
    Approved: { color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/30", icon: CheckCircle, label: "Account Approved" },
    Pending: { color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/30", icon: Clock, label: "Pending Approval" },
    Rejected: { color: "text-red-400", bg: "bg-red-500/10 border-red-500/30", icon: ShieldCheck, label: "Request Rejected" },
  };

  const status = statusConfig[user?.approvalStatus] || statusConfig.Pending;
  const StatusIcon = status.icon;

  return (
    <div className="flex h-screen bg-indigo-950 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="My Dashboard" />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-2xl mx-auto space-y-5 animate-[fadeIn_0.4s_ease-in-out]">
            {/* Welcome Card */}
            <div className="bg-gradient-to-br from-indigo-800/40 to-purple-800/20 border border-indigo-700/50 rounded-2xl p-6">
              <div className="flex items-center gap-5">
                <div className="h-20 w-20 rounded-2xl bg-indigo-800 border-2 border-indigo-500 overflow-hidden shrink-0">
                  {user?.profilePicture ? (
                    <img src={user.profilePicture} alt="avatar" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-indigo-200 font-bold text-3xl">
                      {user?.name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-indigo-400 text-sm">Welcome back,</p>
                  <h1 className="text-white text-2xl font-bold">{user?.name}</h1>
                  <p className="text-indigo-400 text-sm mt-0.5">{user?.email}</p>
                </div>
              </div>
            </div>

            {/* Status Card */}
            <div className={`border rounded-2xl p-5 ${status.bg} flex items-center gap-4`}>
              <StatusIcon className={`h-8 w-8 ${status.color} shrink-0`} />
              <div>
                <p className={`font-semibold ${status.color}`}>{status.label}</p>
                <p className="text-indigo-400 text-sm mt-0.5">
                  {user?.approvalStatus === "Approved"
                    ? "Your account is active and you have full access."
                    : user?.approvalStatus === "Pending"
                    ? "An administrator will review your registration request soon."
                    : "Your registration request was rejected. Contact the administrator."}
                </p>
              </div>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { icon: Mail, label: "Email", value: user?.email },
                { icon: Phone, label: "Phone", value: user?.phone },
                { icon: UserCircle, label: "Role", value: user?.role },
                { icon: ShieldCheck, label: "Account Status", value: user?.accountStatus },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="bg-indigo-950/60 border border-indigo-800/50 rounded-xl p-4 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-indigo-800/60 flex items-center justify-center">
                    <Icon className="h-4 w-4 text-indigo-400" />
                  </div>
                  <div>
                    <p className="text-indigo-500 text-xs">{label}</p>
                    <p className="text-white text-sm font-medium">{value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Links */}
            <div className="flex gap-3">
              <Link
                to="/profile"
                id="goto-profile"
                className="flex-1 text-center py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-xl transition-colors"
              >
                Edit Profile
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default UserDashboard;
