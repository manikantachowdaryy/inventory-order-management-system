import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function AdminDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(
        "/admin/dashboard"
      );

      setDashboard(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load admin dashboard"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="products-message">
        Loading admin dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="products-message">
        <div className="error-message">
          {error}
        </div>

        <button
          className="back-button"
          onClick={() =>
            navigate("/dashboard")
          }
        >
          Back
        </button>
      </div>
    );
  }

  return (
    <div className="admin-dashboard-page">
      <header className="admin-dashboard-header">
        <div>
          <h1>Admin Dashboard</h1>

          <p>
            Inventory & Order Management System
          </p>

          {user && (
            <p className="admin-user-info">
              Logged in as:{" "}
              <strong>
                {user.name || user.email}
              </strong>
            </p>
          )}
        </div>

        <div className="admin-header-actions">
          <button
            className="secondary-button"
            onClick={() =>
              navigate("/dashboard")
            }
          >
            Customer Dashboard
          </button>

          <button
            className="logout-button"
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </header>

      <main className="admin-dashboard-content">
        {/* Dashboard Statistics */}

        <div className="admin-stats-grid">
          <div className="admin-stat-card">
            <span>👥</span>
            <p>Total Users</p>
            <h2>
              {dashboard.total_users}
            </h2>
          </div>

          <div className="admin-stat-card">
            <span>📦</span>
            <p>Total Products</p>
            <h2>
              {dashboard.total_products}
            </h2>
          </div>

          <div className="admin-stat-card">
            <span>🏷️</span>
            <p>Total Categories</p>
            <h2>
              {dashboard.total_categories}
            </h2>
          </div>

          <div className="admin-stat-card">
            <span>🛒</span>
            <p>Total Orders</p>
            <h2>
              {dashboard.total_orders}
            </h2>
          </div>

          <div className="admin-stat-card">
            <span>💰</span>
            <p>Total Revenue</p>
            <h2>
              ₹
              {Number(
                dashboard.total_revenue
              ).toFixed(2)}
            </h2>
          </div>

          <div className="admin-stat-card">
            <span>⏳</span>
            <p>Pending Orders</p>
            <h2>
              {dashboard.pending_orders}
            </h2>
          </div>

          <div className="admin-stat-card">
            <span>✅</span>
            <p>Delivered Orders</p>
            <h2>
              {dashboard.delivered_orders}
            </h2>
          </div>

          <div className="admin-stat-card">
            <span>💳</span>
            <p>Total Payments</p>
            <h2>
              {dashboard.total_payments}
            </h2>
          </div>

          <div className="admin-stat-card low-stock-card">
            <span>⚠️</span>
            <p>Low Stock Products</p>
            <h2>
              {dashboard.low_stock_products}
            </h2>
          </div>
        </div>

        {/* Management */}

        <section className="admin-management-section">
          <h2>Management</h2>

          <div className="admin-management-grid">

            {/* Products */}

            <div
              className="admin-management-card"
              onClick={() =>
                navigate("/admin/products")
              }
            >
              <h3>📦 Products</h3>

              <p>
                Manage products and pricing
              </p>
            </div>

            {/* Categories */}

            <div
              className="admin-management-card"
              onClick={() =>
                navigate(
                  "/admin/categories"
                )
              }
            >
              <h3>🏷️ Categories</h3>

              <p>
                Manage product categories
              </p>
            </div>

            {/* Inventory */}

            <div
              className="admin-management-card"
              onClick={() =>
                navigate(
                  "/admin/inventory"
                )
              }
            >
              <h3>📊 Inventory</h3>

              <p>
                Manage stock and low-stock
                items
              </p>
            </div>

            {/* Orders */}

            <div
              className="admin-management-card"
              onClick={() =>
                navigate(
                  "/admin/orders"
                )
              }
            >
              <h3>🛒 Orders</h3>

              <p>
                Manage customer orders
              </p>
            </div>

            {/* Payments */}

            <div
              className="admin-management-card"
              onClick={() =>
                navigate(
                  "/admin/payments"
                )
              }
            >
              <h3>💳 Payments</h3>

              <p>
                View payments and refunds
              </p>
            </div>

            {/* Users */}

            <div
              className="admin-management-card"
              onClick={() =>
                navigate(
                  "/admin/users"
                )
              }
            >
              <h3>👥 Users</h3>

              <p>
                Manage registered users
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;