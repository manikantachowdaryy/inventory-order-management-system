import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";

function Orders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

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

  const handleCancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel order #${orderId}?`
    );

    if (!confirmed) {
      return;
    }

    setCancellingId(orderId);
    setError("");

    try {
      await api.put(
        `/orders/${orderId}/cancel`
      );

      await fetchOrders();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to cancel order"
      );
    } finally {
      setCancellingId(null);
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

  if (loading) {
    return (
      <div className="products-message">
        Loading orders...
      </div>
    );
  }

  return (
    <div className="orders-page">
      <header className="products-header">
        <div>
          <h1>My Orders</h1>
          <p>
            View and manage your orders
          </p>
        </div>

        <div className="product-header-actions">
          <button
            className="secondary-button"
            onClick={() =>
              navigate("/products")
            }
          >
            Products
          </button>

          <button
            className="back-button"
            onClick={() =>
              navigate("/dashboard")
            }
          >
            Dashboard
          </button>
        </div>
      </header>

      <main className="orders-content">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {!error && orders.length === 0 && (
          <div className="empty-orders">
            <h2>No orders yet</h2>

            <p>
              You haven't placed any orders yet.
            </p>

            <button
              className="primary-button"
              onClick={() =>
                navigate("/products")
              }
            >
              Browse Products
            </button>
          </div>
        )}

        {orders.length > 0 && (
          <div className="orders-list">
            {orders.map((order) => (
              <div
                className="order-card"
                key={order.id}
              >
                <div className="order-card-header">
                  <div>
                    <h2>
                      Order #{order.id}
                    </h2>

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

                <div className="order-items">
                  {order.items.map((item) => (
                    <div
                      className="order-item"
                      key={item.id}
                    >
                      <div>
                        <strong>
                          Product #{item.product_id}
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
                  ))}
                </div>

                <div className="order-card-footer">
                  <strong>
                    Total: ₹
                    {Number(
                      order.total_amount
                    ).toFixed(2)}
                  </strong>

                  <div className="order-actions">
                    <button
                      className="secondary-button"
                      onClick={() =>
                        navigate(
                          `/orders/${order.id}`
                        )
                      }
                    >
                      View Order
                    </button>

                    {order.status ===
                      "pending" && (
                      <>
                        <button
                          className="primary-button"
                          onClick={() =>
                            navigate(
                              `/orders/${order.id}/payment`
                            )
                          }
                        >
                          Pay Now
                        </button>

                        <button
                          className="cancel-order-button"
                          disabled={
                            cancellingId ===
                            order.id
                          }
                          onClick={() =>
                            handleCancelOrder(
                              order.id
                            )
                          }
                        >
                          {cancellingId ===
                          order.id
                            ? "Cancelling..."
                            : "Cancel Order"}
                        </button>
                      </>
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

export default Orders;