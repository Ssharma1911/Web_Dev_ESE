
import { useEffect, useMemo, useState } from "react";
import {
  Package,
  Search,
  MapPin,
  CalendarDays,
  Eye,
  X,
  MessageSquare,
  CheckCircle,
  Clock,
  AlertCircle,
  Trash2
} from "lucide-react";

import StudentLayout from "../../components/StudentLayout";
import api from "../../api";
import wallet from "../../assets/wallet.jpg";

import "../../styles/student/MyClaims.css";

const toClaimView = (claim) => ({
  ...claim,
  id: claim._id,
  item: claim.item?.title || "Item unavailable",
  category: claim.item?.category || "",
  location: claim.item?.location || "",
  date: claim.item?.date || claim.createdAt,
  claimDate: claim.createdAt,
  status: claim.status[0].toUpperCase() + claim.status.slice(1),
  image: claim.item?.image || wallet,
  description: claim.item?.description || "",
});

function formatDate(date) {
  return new Date(`${String(date).slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function getStatusIcon(status) {
  if (status === "Approved") return <CheckCircle size={14} />;
  if (status === "Rejected") return <AlertCircle size={14} />;
  return <Clock size={14} />;
}

export default function MyClaims() {
  const [claims, setClaims] = useState([]);
  const [requestError, setRequestError] = useState("");

  useEffect(() => {
    api.get("/claims/my")
      .then(({ data }) => setClaims(data.claims.map(toClaimView)))
      .catch((error) => {
        setRequestError(
          error.response?.data?.message ||
          "Could not load claims. Check that the backend and MongoDB are running."
        );
      });
  }, []);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedClaim, setSelectedClaim] = useState(null);
  const [withdrawConfirmation, setWithdrawConfirmation] = useState(null);

  const pendingClaimsCount = claims.filter(
    (claim) => claim.status === "Pending"
  ).length;

  const approvedClaimsCount = claims.filter(
    (claim) => claim.status === "Approved"
  ).length;

  const rejectedClaimsCount = claims.filter(
    (claim) => claim.status === "Rejected"
  ).length;

  const filteredClaims = useMemo(() => {
    return claims.filter((claim) => {
      const searchTerm = search.trim().toLowerCase();

      const matchesSearch =
        claim.item.toLowerCase().includes(searchTerm) ||
        claim.location.toLowerCase().includes(searchTerm) ||
        claim.category.toLowerCase().includes(searchTerm) ||
        claim.description.toLowerCase().includes(searchTerm) ||
        claim.message.toLowerCase().includes(searchTerm) ||
        claim.status.toLowerCase().includes(searchTerm);

      const matchesStatus =
        statusFilter === "All" || claim.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [claims, search, statusFilter]);

  // Open withdrawal confirmation
  const handleWithdraw = (claim) => {
    setSelectedClaim(null);
    setWithdrawConfirmation(claim);
  };

  // Confirm withdrawal
  const confirmWithdraw = async () => {
    if (!withdrawConfirmation) return;

    try {
      await api.delete(`/claims/${withdrawConfirmation.id}`);
      setClaims((previousClaims) =>
        previousClaims.filter((claim) => claim.id !== withdrawConfirmation.id)
      );
      setSelectedClaim(null);
      setWithdrawConfirmation(null);
      setRequestError("");
    } catch (error) {
      setRequestError(
        error.response?.data?.message || "Could not withdraw this claim."
      );
    }
  };

  return (
    <StudentLayout>
      <div className="my-claims-page">

        <main className="my-claims-container">

          {/* Page Heading */}
          <div className="my-claims-heading">
            <span>YOUR REQUESTS</span>
            <h1>My Claims</h1>
            <p>
              Track the items you have claimed and check their latest status.
            </p>
          </div>

          {/* Summary Cards */}
          <section className="claims-summary">

            <div>
              <MessageSquare size={21} />
              <span>Total Claims</span>
              <strong>{claims.length}</strong>
            </div>

            <div>
              <Clock size={21} />
              <span>Pending</span>
              <strong>{pendingClaimsCount}</strong>
            </div>

            <div>
              <CheckCircle size={21} />
              <span>Approved</span>
              <strong>{approvedClaimsCount}</strong>
            </div>

            <div>
              <AlertCircle size={21} />
              <span>Rejected</span>
              <strong>{rejectedClaimsCount}</strong>
            </div>

          </section>

          {/* Claims Panel */}
          <section className="claims-panel">
            {requestError && <p role="alert">{requestError}</p>}

            <div className="claims-panel-heading">
              <div>
                <h2>Your Submitted Claims</h2>
                <p>Review your claim requests and their status.</p>
              </div>
            </div>

            {/* Search and Filter */}
            <div className="claims-filters">

              <div className="claims-search">
                <Search size={18} />

                <input
                  type="text"
                  placeholder="Search item, location, status..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter claims by status"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>

            </div>

            {/* Claims List */}
            <div className="claims-list">

              {filteredClaims.length > 0 ? (

                filteredClaims.map((claim) => (

                  <article className="claim-card" key={claim.id}>

                    <img src={claim.image} alt={claim.item} />

                    <div className="claim-details">

                      <span className={`claim-status ${claim.status.toLowerCase()}`}>
                        {getStatusIcon(claim.status)}
                        {claim.status}
                      </span>

                      <h3>{claim.item}</h3>

                      <span className="claim-category">
                        {claim.category}
                      </span>

                      <div className="claim-meta">

                        <span>
                          <MapPin size={14} />
                          {claim.location}
                        </span>

                        <span>
                          <CalendarDays size={14} />
                          Claimed: {formatDate(claim.claimDate)}
                        </span>

                      </div>

                    </div>

                    <div className="claim-actions">

                      <button
                        type="button"
                        className="claim-view-btn"
                        onClick={() => setSelectedClaim(claim)}
                      >
                        <Eye size={16} />
                        View Details
                      </button>

                      {claim.status === "Pending" && (
                        <button
                          type="button"
                          className="claim-withdraw-btn"
                          onClick={() => handleWithdraw(claim)}
                        >
                          <Trash2 size={15} />
                          Withdraw
                        </button>
                      )}

                    </div>

                  </article>

                ))

              ) : (

                <div className="claims-empty">

                  <MessageSquare size={38} />

                  <h3>No claims found</h3>

                  <p>Try changing your search or status filter.</p>

                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("All");
                    }}
                  >
                    Clear Filters
                  </button>

                </div>

              )}

            </div>

          </section>

          {/* Information Note */}
          <div className="claims-note">
            <AlertCircle size={17} />
            <p>
              Claim status is updated by the administrator after reviewing
              your request. You can withdraw a claim while it is pending.
            </p>
          </div>

        </main>

        {/* View Details Modal */}
        {selectedClaim && (

          <div
            className="claim-modal-overlay"
            onClick={() => setSelectedClaim(null)}
          >

            <div
              className="claim-modal"
              onClick={(e) => e.stopPropagation()}
            >

              <button
                type="button"
                className="claim-modal-close"
                onClick={() => setSelectedClaim(null)}
                aria-label="Close details"
              >
                <X size={20} />
              </button>

              <img
                src={selectedClaim.image}
                alt={selectedClaim.item}
              />

              <span className={`claim-status ${selectedClaim.status.toLowerCase()}`}>
                {getStatusIcon(selectedClaim.status)}
                {selectedClaim.status}
              </span>

              <h2>{selectedClaim.item}</h2>

              <p className="claim-modal-description">
                {selectedClaim.description}
              </p>

              <div className="claim-modal-info">

                <span>
                  <MapPin size={16} />
                  {selectedClaim.location}
                </span>

                <span>
                  <CalendarDays size={16} />
                  Item reported: {formatDate(selectedClaim.date)}
                </span>

                <span>
                  <CalendarDays size={16} />
                  Claim submitted: {formatDate(selectedClaim.claimDate)}
                </span>

                <span>
                  <Package size={16} />
                  {selectedClaim.category}
                </span>

              </div>

              <div className="claim-message">
                <strong>Your claim message</strong>
                <p>{selectedClaim.message}</p>
              </div>

              {selectedClaim.status === "Pending" && (
                <button
                  type="button"
                  className="claim-withdraw-btn claim-modal-withdraw"
                  onClick={() => handleWithdraw(selectedClaim)}
                >
                  <Trash2 size={16} />
                  Withdraw Claim
                </button>
              )}

              <button
                type="button"
                className="claim-modal-done"
                onClick={() => setSelectedClaim(null)}
              >
                Close
              </button>

            </div>

          </div>

        )}

        {/* Withdraw Confirmation Modal */}
        {withdrawConfirmation && (

          <div
            className="claim-modal-overlay"
            onClick={() => setWithdrawConfirmation(null)}
          >

            <div
              className="claim-withdraw-modal"
              onClick={(e) => e.stopPropagation()}
            >

              <button
                type="button"
                className="claim-modal-close"
                onClick={() => setWithdrawConfirmation(null)}
                aria-label="Close confirmation"
              >
                <X size={20} />
              </button>

              <div className="claim-withdraw-icon">
                <Trash2 size={25} />
              </div>

              <h2>Withdraw Claim?</h2>

              <p>
                Are you sure you want to withdraw your claim for
                <strong> "{withdrawConfirmation.item}"</strong>?
                This action cannot be undone.
              </p>

              <div className="claim-withdraw-actions">

                <button
                  type="button"
                  className="claim-cancel-btn"
                  onClick={() => setWithdrawConfirmation(null)}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="claim-confirm-btn"
                  onClick={confirmWithdraw}
                >
                  <Trash2 size={16} />
                  Withdraw Claim
                </button>

              </div>

            </div>

          </div>

        )}

      </div>
    </StudentLayout>
  );
}
