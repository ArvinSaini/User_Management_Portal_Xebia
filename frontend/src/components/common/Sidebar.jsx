import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, UserCheck, ShieldCheck,
  LogOut, ChevronLeft, ChevronRight, ClipboardList, Activity,
} from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { logoutUser } from "../../api/authApi";
import toast from "react-hot-toast";

const adminNav = [
  { to: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/admin/requests", icon: ClipboardList, label: "Requests" },
  { to: "/admin/users", icon: Users, label: "Users" },
  { to: "/admin/admins", icon: ShieldCheck, label: "Admins" },
  { to: "/admin/audit-logs", icon: Activity, label: "Audit Logs" },
];

const userNav = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/profile", icon: UserCheck, label: "My Profile" },
];

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const navItems = user?.role === "Admin" ? adminNav : userNav;

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (_) {}
    logout();
    navigate("/login");
    toast.success("Logged out successfully.");
  };

  return (
    <aside
      className={`relative flex flex-col h-screen bg-gradient-to-b from-indigo-950 via-indigo-900 to-indigo-950 border-r border-indigo-800/50 transition-all duration-300 ${
        collapsed ? "w-16" : "w-64"
      }`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-indigo-800/50">
        <div className="h-9 w-9 rounded-xl bg-indigo-500 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/30">
          <ShieldCheck className="h-5 w-5 text-white" />
        </div>
        {!collapsed && (
          <span className="text-white font-bold text-sm leading-tight">
            User Management<br />
            <span className="text-indigo-300 font-normal text-xs">Portal</span>
          </span>
        )}
      </div>

      {/* Collapse Toggle */}
      <button
        id="sidebar-toggle"
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-16 h-6 w-6 bg-indigo-600 hover:bg-indigo-500 border border-indigo-400 rounded-full flex items-center justify-center text-white shadow-md transition-colors z-10"
      >
        {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
      </button>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            id={`nav-${label.toLowerCase().replace(/\s+/g, "-")}`}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? "bg-indigo-500/20 text-indigo-300 shadow-inner"
                  : "text-indigo-400 hover:bg-indigo-800/40 hover:text-indigo-200"
              }`
            }
          >
            <Icon className="h-5 w-5 shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User Info + Logout */}
      <div className="border-t border-indigo-800/50 p-3">
        {!collapsed && user && (
          <div className="flex items-center gap-2 mb-3 px-1">
            <div className="h-8 w-8 rounded-full bg-indigo-500/30 border border-indigo-500 overflow-hidden shrink-0">
              {user.profilePicture ? (
                <img src={user.profilePicture} alt="avatar" className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-indigo-300 font-bold text-xs">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-white text-xs font-semibold truncate">{user.name}</p>
              <p className="text-indigo-400 text-[10px] truncate">{user.role}</p>
            </div>
          </div>
        )}
        <button
          id="logout-btn"
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all"
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
