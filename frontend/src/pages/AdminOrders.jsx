import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";

function AdminOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/orders", {
        params: {
          skip: 0,
          limit: 100,
        },
      });

      setOrders(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load orders"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateOrderStatus = async (
    orderId,
    action,
    label
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${label} order #${orderId}?`
    );

    if (!confirmed) {
      return;
    }

    setUpdatingId(orderId);
    setError("");

    try {
      await api.put(
        `/orders/${orderId}/${action}`
      );

      await fetchOrders();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          `Unable to ${label} order`
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "pending":
        return "status-pending";

      case "confirmed":
        return "status-confirmed";

      case "shipped":
        return "status-shipped";

      case "delivered":
        return "status-delivered";

      case "cancelled":
        return "status-cancelled";

      default:
        return "status-default";
    }
  };

  const getAvailableActions = (order) => {
    switch (order.status) {
      case "pending":
        return (
          <>
            <button
              className="primary-button"
              disabled={updatingId === order.id}
              onClick={() =>
                updateOrderStatus(
                  order.id,
                  "confirm",
                  "confirm"
                )
              }
            >
              Confirm
            </button>

            <button
              className="delete-button"
              disabled={updatingId === order.id}
              onClick={() =>
                updateOrderStatus(
                  order.id,
                  "cancel",
                  "cancel"
                )
              }
            >
              Cancel
            </button>
          </>
        );

      case "confirmed":
        return (
          <>
            <button
              className="primary-button"
              disabled={updatingId === order.id}
              onClick={() =>
                updateOrderStatus(
                  order.id,
                  "ship",
                  "ship"
                )
              }
            >
              Ship Order
            </button>

            <button
              className="delete-button"
              disabled={updatingId === order.id}
              onClick={() =>
                updateOrderStatus(
                  order.id,
                  "cancel",
                  "cancel"
                )
              }
            >
              Cancel
            </button>
          </>
        );

      case "shipped":
        return (
          <button
            className="primary-button"
            disabled={updatingId === order.id}
            onClick={() =>
              updateOrderStatus(
                order.id,
                "deliver",
                "mark as delivered"
              )
            }
          >
            Mark Delivered
          </button>
        );

      default:
        return (
          <span className="no-order-action">
            No actions available
          </span>
        );
    }
  };

  return (
    <div className="admin-orders-page">
      <header className="products-header">
        <div>
          <h1>Order Management</h1>

          <p>
            View and manage customer orders
          </p>
        </div>

        <div className="product-header-actions">
          <button
            className="secondary-button"
            onClick={() =>
              navigate("/admin/dashboard")
            }
          >
            Admin Dashboard
          </button>
        </div>
      </header>

      <main className="admin-orders-content">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {loading ? (
          <div className="products-message">
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="empty-products">
            <h2>No orders found</h2>

            <p>
              There are currently no customer
              orders.
            </p>
          </div>
        ) : (
          <div className="admin-orders-list">
            {orders.map((order) => (
              <div
                className="admin-order-card"
                key={order.id}
              >
                <div className="admin-order-header">
                  <div>
                    <h2>
                      Order #{order.id}
                    </h2>

                    <p>
                      Customer ID:{" "}
                      {order.customer_id}
                    </p>

                    <p>
                      {new Date(
                        order.order_date
                      ).toLocaleString()}
                    </p>
                  </div>

                  <span
                    className={`order-status ${getStatusClass(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="admin-order-items">
                  <h3>Order Items</h3>

                  {order.items.map(
                    (item) => (
                      <div
                        className="admin-order-item"
                        key={item.id}
                      >
                        <div>
                          <strong>
                            Product #
                            {
                              item.product_id
                            }
                          </strong>

                          <p>
                            Quantity:{" "}
                            {item.quantity}
                          </p>
                        </div>

                        <div>
                          <p>
                            ₹
                            {Number(
                              item.unit_price
                            ).toFixed(2)}{" "}
                            each
                          </p>

                          <strong>
                            ₹
                            {Number(
                              item.subtotal
                            ).toFixed(2)}
                          </strong>
                        </div>
                      </div>
                    )
                  )}
                </div>

                <div className="admin-order-footer">
                  <div>
                    <span>
                      Order Total
                    </span>

                    <strong>
                      ₹
                      {Number(
                        order.total_amount
                      ).toFixed(2)}
                    </strong>
                  </div>

                  <div className="admin-order-actions">
                    {updatingId ===
                      order.id && (
                      <span className="updating-order">
                        Updating...
                      </span>
                    )}

                    {getAvailableActions(
                      order
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminOrders;