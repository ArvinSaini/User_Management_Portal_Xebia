import { useEffect, useState } from "react";
import { CheckCircle, XCircle, Eye, Clock, Filter } from "lucide-react";
import { getAllRequests, approveRequest, rejectRequest, getRequestById } from "../../api/adminApi";
import Sidebar from "../../components/common/Sidebar";
import Navbar from "../../components/common/Navbar";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import toast from "react-hot-toast";

const StatusBadge = ({ status }) => {
  const styles = {
    Pending: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    Approved: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    Rejected: "bg-red-500/20 text-red-300 border-red-500/30",
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${styles[status] || ""}`}>
      {status}
    </span>
  );
};

const RequestDetailModal = ({ request, onClose }) => {
  if (!request) return null;
  const u = request.userId;
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-indigo-950 border border-indigo-700 rounded-2xl p-6 w-full max-w-md shadow-2xl animate-[fadeIn_0.3s_ease-in-out]">
        <h2 className="text-white font-bold text-lg mb-4">Request Details</h2>
        <div className="flex items-center gap-4 mb-5">
          <div className="h-16 w-16 rounded-full bg-indigo-800 border border-indigo-600 overflow-hidden shrink-0">
            {u?.profilePicture ? (
              <img src={u.profilePicture} alt="avatar" className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-indigo-300 font-bold text-xl">
                {u?.name?.charAt(0)}
              </div>
            )}
          </div>
          <div>
            <p className="text-white font-semibold">{u?.name}</p>
            <p className="text-indigo-400 text-sm">{u?.email}</p>
            <p className="text-indigo-400 text-sm">{u?.phone}</p>
          </div>
        </div>
        <div className="space-y-2 text-sm mb-5">
          <div className="flex justify-between"><span className="text-indigo-400">Status</span><StatusBadge status={request.requestStatus} /></div>
          <div className="flex justify-between"><span className="text-indigo-400">Registered</span><span className="text-white">{new Date(u?.createdAt).toLocaleDateString()}</span></div>
          {request.reviewedBy && <div className="flex justify-between"><span className="text-indigo-400">Reviewed By</span><span className="text-white">{request.reviewedBy?.name}</span></div>}
          {request.remarks && <div className="flex justify-between"><span className="text-indigo-400">Remarks</span><span className="text-white">{request.remarks}</span></div>}
        </div>
        <button id="close-detail-modal" onClick={onClose} className="w-full bg-indigo-800 hover:bg-indigo-700 text-white py-2.5 rounded-xl transition-colors">Close</button>
      </div>
    </div>
  );
};

const RequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState(null);
  const [remarksInput, setRemarksInput] = useState("");
  const [actionLoading, setActionLoading] = useState(null);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await getAllRequests(filter);
      setRequests(res.data.data);
    } catch {
      toast.error("Failed to load requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRequests(); }, [filter]);

  const handleApprove = async (id) => {
    setActionLoading(id + "-approve");
    try {
      await approveRequest(id, { remarks: remarksInput });
      toast.success("Request approved!");
      fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to approve.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id) => {
    if (!remarksInput.trim()) {
      toast.error("Please provide a reason for rejection.");
      return;
    }
    setActionLoading(id + "-reject");
    try {
      await rejectRequest(id, { remarks: remarksInput });
      toast.success("Request rejected.");
      fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to reject.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleViewDetail = async (id) => {
    try {
      const res = await getRequestById(id);
      setSelected(res.data.data);
    } catch {
      toast.error("Failed to load details.");
    }
  };

  return (
    <div className="flex h-screen bg-indigo-950 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Registration Requests" />
        <main className="flex-1 overflow-y-auto p-6">
          {/* Filter Tabs */}
          <div className="flex gap-2 mb-5">
            {["", "Pending", "Approved", "Rejected"].map((s) => (
              <button
                key={s}
                id={`filter-${s || "all"}`}
                onClick={() => setFilter(s)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  filter === s
                    ? "bg-indigo-600 text-white"
                    : "bg-indigo-900/50 text-indigo-400 hover:text-white hover:bg-indigo-800"
                }`}
              >
                {s || "All"}
              </button>
            ))}
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : requests.length === 0 ? (
            <div className="text-center py-20 text-indigo-500">No requests found.</div>
          ) : (
            <div className="space-y-4 animate-[fadeIn_0.3s_ease-in-out]">
              {requests.map((req) => {
                const u = req.userId;
                return (
                  <div key={req._id} className="bg-indigo-950/60 border border-indigo-800/50 rounded-2xl p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      {/* Avatar + Info */}
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="h-12 w-12 rounded-full bg-indigo-800 border border-indigo-600 overflow-hidden shrink-0">
                          {u?.profilePicture ? (
                            <img src={u.profilePicture} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-indigo-300 font-bold">
                              {u?.name?.charAt(0)}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-white font-semibold truncate">{u?.name}</p>
                          <p className="text-indigo-400 text-sm truncate">{u?.email}</p>
                          <p className="text-indigo-500 text-xs">{u?.phone}</p>
                        </div>
                      </div>

                      {/* Status + Date */}
                      <div className="flex flex-col items-start sm:items-end gap-1 shrink-0">
                        <StatusBadge status={req.requestStatus} />
                        <span className="text-indigo-500 text-xs flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(req.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {/* Actions for Pending */}
                    {req.requestStatus === "Pending" && (
                      <div className="mt-4 border-t border-indigo-800/50 pt-4">
                        <input
                          type="text"
                          placeholder="Add remarks (required for rejection)..."
                          className="w-full bg-indigo-900/50 border border-indigo-700 rounded-xl px-3 py-2 text-white text-sm placeholder-indigo-600 focus:outline-none focus:border-indigo-500 mb-3"
                          value={remarksInput}
                          onChange={(e) => setRemarksInput(e.target.value)}
                          id={`remarks-${req._id}`}
                        />
                        <div className="flex gap-2">
                          <button
                            id={`approve-${req._id}`}
                            onClick={() => handleApprove(req._id)}
                            disabled={actionLoading === req._id + "-approve"}
                            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-sm font-medium rounded-xl transition-colors"
                          >
                            {actionLoading === req._id + "-approve" ? (
                              <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : <CheckCircle className="h-4 w-4" />}
                            Approve
                          </button>
                          <button
                            id={`reject-${req._id}`}
                            onClick={() => handleReject(req._id)}
                            disabled={actionLoading === req._id + "-reject"}
                            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white text-sm font-medium rounded-xl transition-colors"
                          >
                            {actionLoading === req._id + "-reject" ? (
                              <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : <XCircle className="h-4 w-4" />}
                            Reject
                          </button>
                          <button
                            id={`view-${req._id}`}
                            onClick={() => handleViewDetail(req._id)}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-700 hover:bg-indigo-600 text-white text-sm font-medium rounded-xl transition-colors"
                          >
                            <Eye className="h-4 w-4" /> Details
                          </button>
                        </div>
                      </div>
                    )}

                    {req.requestStatus !== "Pending" && (
                      <div className="mt-3 flex justify-end">
                        <button
                          id={`view-detail-${req._id}`}
                          onClick={() => handleViewDetail(req._id)}
                          className="flex items-center gap-2 px-3 py-1.5 bg-indigo-800/50 hover:bg-indigo-700/50 text-indigo-300 text-sm rounded-xl transition-colors"
                        >
                          <Eye className="h-4 w-4" /> View Details
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {selected && <RequestDetailModal request={selected} onClose={() => setSelected(null)} />}
    </div>
  );
};

export default RequestsPage;
