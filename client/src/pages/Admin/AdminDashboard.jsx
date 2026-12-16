
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package, Search, ShieldCheck, Users,
  Bell, ArrowUpRight, Clock, CheckCircle, Eye
} from "lucide-react";
import AdminLayout from "../../components/AdminLayout";
import api from "../../api";
import "../../styles/admin/AdminDashboard.css";

function AdminDashboard() {
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/admin/items"), api.get("/claims")])
      .then(([itemsResponse, claimsResponse]) => {
        setItems(itemsResponse.data.items);
        setClaims(claimsResponse.data.claims);
      })
      .catch((requestError) => {
        setError(
          requestError.response?.data?.message ||
          "Could not load dashboard data from the server."
        );
      });
  }, []);

  const stats = [
    { title: "Total Reports", value: items.length, icon: Package, note: "All submitted reports" },
    { title: "Lost Items", value: items.filter((item) => item.type === "lost").length, icon: Search, note: "Items reported lost" },
    { title: "Found Items", value: items.filter((item) => item.type === "found").length, icon: CheckCircle, note: "Items reported found" },
    { title: "Pending Claims", value: claims.filter((claim) => claim.status === "pending").length, icon: Clock, note: "Awaiting review" }
  ];

  const reports = items.slice(0, 4).map((item) => ({
    id: item._id,
    name: item.title,
    type: item.type[0].toUpperCase() + item.type.slice(1),
    location: item.location,
    date: new Date(item.date).toLocaleDateString("en-IN"),
    status: item.status[0].toUpperCase() + item.status.slice(1),
  }));

  const recentClaims = claims.slice(0, 3).map((claim) => ({
    name: claim.claimedBy?.name || "Student",
    item: claim.item?.title || "Item unavailable",
    date: new Date(claim.createdAt).toLocaleDateString("en-IN"),
    status: claim.status[0].toUpperCase() + claim.status.slice(1),
  }));

  return (
    <AdminLayout>
      <main className="admin-dashboard-main">

        <header className="admin-dashboard-header">
          <div>
            <span className="admin-dashboard-eyebrow">ADMINISTRATION</span>
            <h1>Dashboard Overview</h1>
            <p>Monitor and manage your campus lost and found platform.</p>
          </div>

          <div className="admin-header-actions">
            <button className="admin-notification-btn" aria-label="Notifications">
              <Bell size={19} />
            </button>
            <div className="admin-header-avatar">A</div>
          </div>
        </header>
        {error && <p role="alert">{error}</p>}

        {/* STATISTICS */}
        <section className="admin-stats-grid">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div className="admin-stat-card" key={stat.title}>
                <div className="admin-stat-top">
                  <span>{stat.title}</span>
                  <div className="admin-stat-icon">
                    <Icon size={20} />
                  </div>
                </div>

                <h2>{stat.value}</h2>
                <p>{stat.note}</p>
              </div>
            );
          })}
        </section>

        {/* OVERVIEW PANELS */}
        <section className="admin-overview-grid">

          <div className="admin-panel admin-activity-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Recent Reports</h2>
                <p>Latest lost and found submissions</p>
              </div>

              <Link to="/admin/items">
                View all <ArrowUpRight size={15} />
              </Link>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ITEM</th>
                    <th>TYPE</th>
                    <th>LOCATION</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {reports.map((report) => (
                    <tr key={report.id}>
                      <td>
                        <strong>{report.name}</strong>
                        <small>{report.id} · {report.date}</small>
                      </td>
                      <td>
                        <span className={`admin-type ${report.type.toLowerCase()}`}>
                          {report.type}
                        </span>
                      </td>
                      <td>{report.location}</td>
                      <td>
                        <span className={`admin-status ${report.status.toLowerCase()}`}>
                          {report.status}
                        </span>
                      </td>
                      <td>
                        <Link to="/admin/items" className="admin-view-link">
                          <Eye size={16} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* CLAIM REQUESTS */}
          <div className="admin-panel admin-claims-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Recent Claims</h2>
                <p>Student claim requests</p>
              </div>
              <Link to="/admin/claims">
                View all <ArrowUpRight size={15} />
              </Link>
            </div>

            <div className="admin-claims-list">
              {recentClaims.map((claim) => (
                <div className="admin-claim-item" key={`${claim.name}-${claim.item}`}>
                  <div className="admin-claim-avatar">
                    {claim.name.charAt(0)}
                  </div>

                  <div className="admin-claim-details">
                    <h3>{claim.name}</h3>
                    <p>{claim.item}</p>
                    <small>{claim.date}</small>
                  </div>

                  <span className={`admin-status ${claim.status.toLowerCase()}`}>
                    {claim.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </section>

        {/* QUICK ACTIONS */}
        <section className="admin-quick-actions">
          <div>
            <h2>Quick Actions</h2>
            <p>Access important administration tasks.</p>
          </div>

          <div className="admin-action-buttons">
            <Link to="/admin/items">
              <Package size={18} /> Review Reports
            </Link>
            <Link to="/admin/claims">
              <ShieldCheck size={18} /> Review Claims
            </Link>
            <Link to="/admin/users">
              <Users size={18} /> Manage Students
            </Link>
          </div>
        </section>

        <footer className="admin-dashboard-footer">
          <span>FindIt. Administration Panel</span>
          <span>Version 1.0</span>
        </footer>

      </main>
    </AdminLayout>
  );
}

export default AdminDashboard;
