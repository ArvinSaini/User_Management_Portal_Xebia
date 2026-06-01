import { useEffect, useState } from "react";
import { getAuditLogs } from "../../api/adminApi";
import Sidebar from "../../components/common/Sidebar";
import Navbar from "../../components/common/Navbar";
import LoadingSpinner from "../../components/common/LoadingSpinner";

const AuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchLogs = async (p = 1) => {
    setLoading(true);
    try {
      const res = await getAuditLogs(p);
      setLogs(res.data.data.logs);
      setTotalPages(res.data.data.pages);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { fetchLogs(page); }, [page]);

  const actionColor = (action) => {
    if (action.includes("APPROVE") || action.includes("ACTIVATE") || action.includes("ENABLE")) return "bg-emerald-500/20 text-emerald-300 border-emerald-500/30";
    if (action.includes("REJECT") || action.includes("DEACTIVATE") || action.includes("DISABLE") || action.includes("DELETE")) return "bg-red-500/20 text-red-300 border-red-500/30";
    if (action.includes("CREATE")) return "bg-blue-500/20 text-blue-300 border-blue-500/30";
    return "bg-indigo-500/20 text-indigo-300 border-indigo-500/30";
  };

  return (
    <div className="flex h-screen bg-indigo-950 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Audit Logs" />
        <main className="flex-1 overflow-y-auto p-6">
          {loading ? <LoadingSpinner /> : (
            <div className="space-y-3 animate-[fadeIn_0.3s_ease-in-out]">
              {logs.length === 0 ? (
                <div className="text-center py-20 text-indigo-500">No audit logs yet.</div>
              ) : logs.map((log) => (
                <div key={log._id} className="bg-indigo-950/60 border border-indigo-800/50 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="shrink-0">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${actionColor(log.action)}`}>
                      {log.action.replace(/_/g, " ")}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm">
                      <span className="text-indigo-300 font-medium">{log.performedBy?.name}</span>
                      {log.targetUser && <> → <span className="text-indigo-300 font-medium">{log.targetUser?.name}</span></>}
                    </p>
                    {log.details && <p className="text-indigo-500 text-xs truncate">{log.details}</p>}
                  </div>
                  <div className="text-indigo-500 text-xs shrink-0">
                    {new Date(log.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 pt-4">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      id={`page-${p}`}
                      onClick={() => setPage(p)}
                      className={`h-8 w-8 rounded-lg text-sm font-medium transition-colors ${
                        page === p ? "bg-indigo-600 text-white" : "bg-indigo-900/50 text-indigo-400 hover:bg-indigo-800"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AuditLogsPage;
