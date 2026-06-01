import { useEffect, useState } from "react";
import {
  Search, UserCheck, UserX, Pencil, Trash2, X, Check,
} from "lucide-react";
import {
  getAllUsers, activateUser, deactivateUser, deleteUser, editUser,
} from "../../api/adminApi";
import Sidebar from "../../components/common/Sidebar";
import Navbar from "../../components/common/Navbar";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import toast from "react-hot-toast";

const StatusBadge = ({ status }) => (
  <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${
    status === "Active"
      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
      : "bg-red-500/20 text-red-300 border-red-500/30"
  }`}>{status}</span>
);

const ApprovalBadge = ({ status }) => {
  const styles = {
    Approved: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    Pending: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    Rejected: "bg-red-500/20 text-red-300 border-red-500/30",
  };
  return <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${styles[status] || ""}`}>{status}</span>;
};

const EditModal = ({ user, onClose, onSave }) => {
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      await onSave(user._id, { name, phone });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-indigo-950 border border-indigo-700 rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-[fadeIn_0.3s_ease-in-out]">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-bold text-lg">Edit User</h2>
          <button id="close-edit-modal" onClick={onClose} className="text-indigo-400 hover:text-white"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-indigo-300 text-sm mb-1 block">Full Name</label>
            <input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-indigo-900/50 border border-indigo-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-indigo-400" />
          </div>
          <div>
            <label className="text-indigo-300 text-sm mb-1 block">Phone</label>
            <input id="edit-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full bg-indigo-900/50 border border-indigo-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-indigo-400" />
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 bg-indigo-800 hover:bg-indigo-700 text-white py-2.5 rounded-xl transition-colors">Cancel</button>
          <button
            id="save-edit"
            onClick={handleSave}
            disabled={loading}
            className="flex-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            {loading ? <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Check className="h-4 w-4" /> Save</>}
          </button>
        </div>
      </div>
    </div>
  );
};

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingUser, setEditingUser] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchUsers = async (q = "") => {
    setLoading(true);
    try {
      const res = await getAllUsers(q);
      setUsers(res.data.data);
    } catch {
      toast.error("Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers(search);
  };

  const handleActivate = async (id) => {
    setActionLoading(id + "-activate");
    try {
      await activateUser(id);
      toast.success("User activated.");
      fetchUsers(search);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeactivate = async (id) => {
    setActionLoading(id + "-deactivate");
    try {
      await deactivateUser(id);
      toast.success("User deactivated.");
      fetchUsers(search);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    setActionLoading(id + "-delete");
    try {
      await deleteUser(id);
      toast.success("User deleted.");
      fetchUsers(search);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleEditSave = async (id, data) => {
    try {
      await editUser(id, data);
      toast.success("User updated.");
      fetchUsers(search);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update.");
    }
  };

  return (
    <div className="flex h-screen bg-indigo-950 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="User Management" />
        <main className="flex-1 overflow-y-auto p-6">
          {/* Search */}
          <form onSubmit={handleSearch} className="flex gap-3 mb-5">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-indigo-500" />
              <input
                id="user-search"
                type="text"
                placeholder="Search by name, email or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-indigo-900/50 border border-indigo-700 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-indigo-500 focus:outline-none focus:border-indigo-400"
              />
            </div>
            <button id="search-btn" type="submit" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium transition-colors">
              Search
            </button>
          </form>

          {loading ? (
            <LoadingSpinner />
          ) : users.length === 0 ? (
            <div className="text-center py-20 text-indigo-500">No users found.</div>
          ) : (
            <div className="bg-indigo-950/60 border border-indigo-800/50 rounded-2xl overflow-hidden animate-[fadeIn_0.3s_ease-in-out]">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-indigo-800/50">
                      <th className="text-left text-indigo-400 text-xs font-semibold uppercase px-5 py-3">User</th>
                      <th className="text-left text-indigo-400 text-xs font-semibold uppercase px-5 py-3 hidden md:table-cell">Phone</th>
                      <th className="text-left text-indigo-400 text-xs font-semibold uppercase px-5 py-3">Approval</th>
                      <th className="text-left text-indigo-400 text-xs font-semibold uppercase px-5 py-3">Status</th>
                      <th className="text-left text-indigo-400 text-xs font-semibold uppercase px-5 py-3 hidden lg:table-cell">Last Login</th>
                      <th className="text-left text-indigo-400 text-xs font-semibold uppercase px-5 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id} className="border-b border-indigo-800/30 hover:bg-indigo-900/20 transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-full bg-indigo-800 border border-indigo-600 overflow-hidden shrink-0">
                              {u.profilePicture ? (
                                <img src={u.profilePicture} alt="" className="h-full w-full object-cover" />
                              ) : (
                                <div className="h-full w-full flex items-center justify-center text-indigo-300 font-bold text-sm">
                                  {u.name?.charAt(0)}
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="text-white font-medium text-sm">{u.name}</p>
                              <p className="text-indigo-400 text-xs">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-indigo-300 text-sm hidden md:table-cell">{u.phone}</td>
                        <td className="px-5 py-4"><ApprovalBadge status={u.approvalStatus} /></td>
                        <td className="px-5 py-4"><StatusBadge status={u.accountStatus} /></td>
                        <td className="px-5 py-4 text-indigo-400 text-xs hidden lg:table-cell">
                          {u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : "Never"}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            {u.accountStatus === "Active" ? (
                              <button
                                id={`deactivate-${u._id}`}
                                onClick={() => handleDeactivate(u._id)}
                                disabled={actionLoading === u._id + "-deactivate"}
                                className="p-1.5 text-amber-400 hover:bg-amber-500/10 rounded-lg transition-colors"
                                title="Deactivate"
                              >
                                <UserX className="h-4 w-4" />
                              </button>
                            ) : (
                              <button
                                id={`activate-${u._id}`}
                                onClick={() => handleActivate(u._id)}
                                disabled={actionLoading === u._id + "-activate"}
                                className="p-1.5 text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors"
                                title="Activate"
                              >
                                <UserCheck className="h-4 w-4" />
                              </button>
                            )}
                            <button
                              id={`edit-${u._id}`}
                              onClick={() => setEditingUser(u)}
                              className="p-1.5 text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors"
                              title="Edit"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              id={`delete-${u._id}`}
                              onClick={() => handleDelete(u._id)}
                              disabled={actionLoading === u._id + "-delete"}
                              className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {editingUser && (
        <EditModal user={editingUser} onClose={() => setEditingUser(null)} onSave={handleEditSave} />
      )}
    </div>
  );
};

export default UsersPage;
