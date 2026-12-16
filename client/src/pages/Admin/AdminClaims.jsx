
import { useState, useMemo, useEffect } from "react";
import { Search, Check, X, Eye } from "lucide-react";
import AdminLayout from "../../components/AdminLayout";
import api from "../../api";
import "../../styles/admin/AdminClaims.css";

const toClaimView = (claim) => ({
  ...claim,
  id: claim._id,
  student: claim.claimedBy?.name || "Unknown student",
  studentId: claim.claimedBy?.studentId || "",
  item: claim.item?.title || "Item unavailable",
  location: claim.item?.location || "",
  date: new Date(claim.createdAt).toLocaleDateString("en-IN"),
  status: claim.status[0].toUpperCase() + claim.status.slice(1),
  reason: claim.message,
});

function AdminClaims() {
  const [claims, setClaims] = useState([]);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedClaim, setSelectedClaim] = useState(null);

  useEffect(() => {
    api.get("/claims")
      .then(({ data }) => setClaims(data.claims.map(toClaimView)))
      .catch((requestError) => {
        setError(
          requestError.response?.data?.message ||
          "Could not load claims from the server."
        );
      });
  }, []);

  // Update claim status
  const updateStatus = async (id, status) => {
    try {
      await api.put(`/claims/${id}/status`, { status: status.toLowerCase() });
      const { data } = await api.get("/claims");
      setClaims(data.claims.map(toClaimView));
      setSelectedClaim(null);
      setError("");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Could not update this claim."
      );
    }
  };

  // Statistics
  const claimStats = useMemo(() => ({
    total: claims.length,
    pending: claims.filter(c => c.status === "Pending").length,
    approved: claims.filter(c => c.status === "Approved").length,
    rejected: claims.filter(c => c.status === "Rejected").length
  }), [claims]);

  // Search and filters
  const filteredClaims = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return claims.filter(claim => {
      const matchesSearch =
        (claim.student || "").toLowerCase().includes(searchText) ||
        (claim.item || "").toLowerCase().includes(searchText) ||
        (claim.studentId || "").toLowerCase().includes(searchText) ||
        (claim.location || "").toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All" || claim.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [claims, search, statusFilter]);

  return (
    <AdminLayout>
      <main className="admin-claims-main">

        {/* PAGE HEADER */}
        <header className="admin-claims-header">
          <span>ADMINISTRATION</span>
          <h1>Manage Claims</h1>
          <p>Review student requests to claim lost and found items.</p>
        </header>
        {error && <p role="alert">{error}</p>}

        {/* STATISTICS */}
        <section className="admin-claims-stats">

          <div>
            <span>Total Claims</span>
            <h2>{claimStats.total}</h2>
          </div>

          <div>
            <span>Pending</span>
            <h2>{claimStats.pending}</h2>
          </div>

          <div>
            <span>Approved</span>
            <h2>{claimStats.approved}</h2>
          </div>

          <div>
            <span>Rejected</span>
            <h2>{claimStats.rejected}</h2>
          </div>

        </section>

        {/* CLAIMS TABLE */}
        <section className="admin-claims-panel">

          <div className="admin-claims-panel-heading">
            <div>
              <h2>All Claim Requests</h2>
              <p>Check the details before approving a claim.</p>
            </div>
          </div>

          {/* SEARCH AND FILTERS */}
          <div className="admin-claims-filters">

            <div className="admin-claims-search">
              <Search size={18} />

              <input
                placeholder="Search student, ID or item..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              aria-label="Filter claims by status"
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>

          </div>

          {/* TABLE */}
          <div className="admin-claims-table-wrapper">

            <table className="admin-claims-table">

              <thead>
                <tr>
                  <th>STUDENT</th>
                  <th>ITEM</th>
                  <th>REQUEST DATE</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>

                {filteredClaims.map(claim => (
                  <tr key={claim.id}>

                    <td>
                      <strong>{claim.student}</strong>
                      <small>{claim.studentId}</small>
                    </td>

                    <td>{claim.item}</td>

                    <td>{claim.date}</td>

                    <td>
                      <span className={`admin-claim-status ${claim.status.toLowerCase()}`}>
                        {claim.status}
                      </span>
                    </td>

                    <td>
                      <div className="admin-claim-actions">

                        <button
                          type="button"
                          className="admin-claim-view"
                          title="View details"
                          aria-label={`View claim by ${claim.student}`}
                          onClick={() => setSelectedClaim(claim)}
                        >
                          <Eye size={16} />
                        </button>

                        {claim.status === "Pending" && (
                          <>
                            <button
                              type="button"
                              className="admin-claim-approve"
                              title="Approve"
                              onClick={() => updateStatus(claim.id, "Approved")}
                            >
                              <Check size={16} />
                            </button>

                            <button
                              type="button"
                              className="admin-claim-reject"
                              title="Reject"
                              onClick={() => updateStatus(claim.id, "Rejected")}
                            >
                              <X size={16} />
                            </button>
                          </>
                        )}

                      </div>
                    </td>

                  </tr>
                ))}

                {filteredClaims.length === 0 && (
                  <tr>
                    <td colSpan="5" className="admin-claims-empty">
                      No claims found.
                    </td>
                  </tr>
                )}

              </tbody>
            </table>

          </div>

          <div className="admin-claims-footer-count">
            Showing {filteredClaims.length} of {claims.length} claims
          </div>

        </section>

        {/* CLAIM DETAILS MODAL */}
        {selectedClaim && (
          <div
            className="admin-claim-modal-overlay"
            onClick={() => setSelectedClaim(null)}
          >
            <div
              className="admin-claim-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="admin-claim-title"
              onClick={e => e.stopPropagation()}
            >

              <div className="admin-claim-modal-heading">

                <div>
                  <span>CLAIM DETAILS</span>
                  <h2 id="admin-claim-title">
                    {selectedClaim.item}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedClaim(null)}
                  aria-label="Close claim details"
                >
                  <X size={20} />
                </button>

              </div>

              <div className="admin-claim-detail-row">
                <span>Student Name</span>
                <strong>{selectedClaim.student}</strong>
              </div>

              <div className="admin-claim-detail-row">
                <span>Student ID</span>
                <strong>{selectedClaim.studentId}</strong>
              </div>

              <div className="admin-claim-detail-row">
                <span>Item Location</span>
                <strong>{selectedClaim.location}</strong>
              </div>

              <div className="admin-claim-detail-row">
                <span>Request Date</span>
                <strong>{selectedClaim.date}</strong>
              </div>

              <div className="admin-claim-detail-row">
                <span>Current Status</span>
                <strong>{selectedClaim.status}</strong>
              </div>

              <div className="admin-claim-reason">
                <h3>Claim Reason</h3>
                <p>{selectedClaim.reason}</p>
              </div>

              <div className="admin-claim-modal-actions">

                {selectedClaim.status === "Pending" ? (
                  <>
                    <button
                      type="button"
                      className="admin-claim-approve"
                      onClick={() =>
                        updateStatus(selectedClaim.id, "Approved")
                      }
                    >
                      <Check size={16} />
                      Approve Claim
                    </button>

                    <button
                      type="button"
                      className="admin-claim-reject"
                      onClick={() =>
                        updateStatus(selectedClaim.id, "Rejected")
                      }
                    >
                      <X size={16} />
                      Reject Claim
                    </button>
                  </>
                ) : (
                  <p>Current status: {selectedClaim.status}</p>
                )}

              </div>

            </div>
          </div>
        )}

        {/* FOOTER */}
        <footer className="admin-claims-bottom">
          <span>FindIt. Administration Panel</span>
          <span>Version 1.0</span>
        </footer>

      </main>
    </AdminLayout>
  );
}

export default AdminClaims;
