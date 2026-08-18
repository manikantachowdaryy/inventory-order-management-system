import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1>Inventory System</h1>
          <p>Customer Dashboard</p>
        </div>

        <div className="dashboard-header-actions">
          <button
            className="notification-header-button"
            onClick={() =>
              navigate("/notifications")
            }
          >
            🔔 Notifications
          </button>

          <button
            className="logout-button"
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-content">
        <div className="welcome-card">
          <h2>
            Welcome,{" "}
            {user?.name || "Customer"} 👋
          </h2>

          <p>
            You are successfully logged in.
          </p>

          <div className="user-info">
            <p>
              <strong>Email:</strong>{" "}
              {user?.email}
            </p>

            <p>
              <strong>Role:</strong>{" "}
              {user?.role}
            </p>
          </div>
        </div>

        <div className="dashboard-grid">
          <div
            className="dashboard-card clickable-card"
            onClick={() =>
              navigate("/products")
            }
          >
            <h3>Products</h3>

            <p>
              Browse available products
            </p>
          </div>

          <div
            className="dashboard-card clickable-card"
            onClick={() =>
              navigate("/orders")
            }
          >
            <h3>My Orders</h3>

            <p>
              View your orders and status
            </p>
          </div>

          <div
            className="dashboard-card clickable-card"
            onClick={() =>
              navigate("/notifications")
            }
          >
            <h3>Notifications 🔔</h3>

            <p>
              View your latest notifications
            </p>
          </div>

          <div
            className="dashboard-card clickable-card"
            onClick={() =>
              navigate("/payments")
            }
          >
            <h3>Payments 💳</h3>

            <p>
              View your payment history
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;