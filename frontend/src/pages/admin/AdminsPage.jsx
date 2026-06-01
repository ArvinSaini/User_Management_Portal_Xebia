import { useEffect, useState } from "react";
import { Plus, ToggleLeft, ToggleRight, X, ShieldCheck } from "lucide-react";
import { getAllAdmins, createAdmin, toggleAdminStatus } from "../../api/adminApi";
import Sidebar from "../../components/common/Sidebar";
import Navbar from "../../components/common/Navbar";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import useAuth from "../../hooks/useAuth";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

const CreateAdminModal = ({ onClose, onCreated }) => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await createAdmin(data);
      toast.success("Admin created successfully!");
      onCreated();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create admin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-indigo-950 border border-indigo-700 rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-[fadeIn_0.3s_ease-in-out]">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-bold text-lg">Create New Admin</h2>
          <button id="close-create-admin" onClick={onClose} className="text-indigo-400 hover:text-white"><X className="h-5 w-5" /></button>
        </div>
        <form id="create-admin-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {[
            { id: "admin-name", label: "Full Name", name: "name", type: "text", placeholder: "Admin Name" },
            { id: "admin-email", label: "Email", name: "email", type: "email", placeholder: "admin@example.com" },
            { id: "admin-phone", label: "Phone", name: "phone", type: "tel", placeholder: "Phone number" },
            { id: "admin-password", label: "Password", name: "password", type: "password", placeholder: "Min 6 characters" },
          ].map((field) => (
            <div key={field.name}>
              <label className="text-indigo-300 text-sm mb-1 block">{field.label}</label>
              <input
                id={field.id}
                type={field.type}
                placeholder={field.placeholder}
                className={`w-full bg-indigo-900/50 border ${errors[field.name] ? "border-red-500" : "border-indigo-700"} rounded-xl px-3 py-2.5 text-white placeholder-indigo-500 focus:outline-none focus:border-indigo-400`}
                {...register(field.name, { required: `${field.label} is required` })}
              />
              {errors[field.name] && <p className="text-red-400 text-xs mt-1">{errors[field.name].message}</p>}
            </div>
          ))}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 bg-indigo-800 hover:bg-indigo-700 text-white py-2.5 rounded-xl transition-colors">Cancel</button>
            <button
              id="create-admin-submit"
              type="submit"
              disabled={loading}
              className="flex-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              {loading ? <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Create Admin"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const AdminsPage = () => {
  const { user: currentUser } = useAuth();
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const res = await getAllAdmins();
      setAdmins(res.data.data);
    } catch {
      toast.error("Failed to load admins.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAdmins(); }, []);

  const handleToggleStatus = async (id) => {
    setActionLoading(id);
    try {
      const res = await toggleAdminStatus(id);
      toast.success(res.data.message);
      fetchAdmins();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed.");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="flex h-screen bg-indigo-950 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Admin Management" />
        <main className="flex-1 overflow-y-auto p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <p className="text-indigo-400 text-sm">{admins.length} admin(s) found</p>
            <button
              id="create-admin-btn"
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-xl transition-colors shadow-lg shadow-indigo-600/20"
            >
              <Plus className="h-4 w-4" /> New Admin
            </button>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-[fadeIn_0.3s_ease-in-out]">
              {admins.map((admin) => (
                <div key={admin._id} className="bg-indigo-950/60 border border-indigo-800/50 rounded-2xl p-5 hover:border-indigo-700 transition-all">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-12 w-12 rounded-xl bg-indigo-800 border border-indigo-600 overflow-hidden">
                      {admin.profilePicture ? (
                        <img src={admin.profilePicture} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-indigo-300 font-bold text-lg">
                          {admin.name?.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-white font-semibold truncate flex items-center gap-1.5">
                        {admin.name}
                        {admin._id === currentUser?._id && (
                          <span className="text-[10px] bg-indigo-600/30 text-indigo-300 border border-indigo-600/50 px-1.5 py-0.5 rounded-full">You</span>
                        )}
                      </p>
                      <p className="text-indigo-400 text-xs truncate">{admin.email}</p>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-sm mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-indigo-500 text-xs">Status</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${
                        admin.accountStatus === "Active"
                          ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                          : "bg-red-500/20 text-red-300 border-red-500/30"
                      }`}>{admin.accountStatus}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-indigo-500 text-xs">Phone</span>
                      <span className="text-indigo-300 text-xs">{admin.phone}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-indigo-500 text-xs">Created</span>
                      <span className="text-indigo-300 text-xs">{new Date(admin.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {admin._id !== currentUser?._id && (
                    <button
                      id={`toggle-admin-${admin._id}`}
                      onClick={() => handleToggleStatus(admin._id)}
                      disabled={actionLoading === admin._id}
                      className={`w-full flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-medium transition-colors ${
                        admin.accountStatus === "Active"
                          ? "bg-red-500/10 hover:bg-red-500/20 text-red-400"
                          : "bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400"
                      }`}
                    >
                      {actionLoading === admin._id ? (
                        <div className="h-4 w-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                      ) : admin.accountStatus === "Active" ? (
                        <><ToggleLeft className="h-4 w-4" /> Disable</>
                      ) : (
                        <><ToggleRight className="h-4 w-4" /> Enable</>
                      )}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {showCreate && <CreateAdminModal onClose={() => setShowCreate(false)} onCreated={fetchAdmins} />}
    </div>
  );
};

export default AdminsPage;
