import { useEffect, useState } from "react";
import {
  useNavigate,
  useParams,
} from "react-router-dom";

import api from "../services/api";

function OrderDetails() {
  const { order_id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] =
    useState(false);

  const fetchOrder = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(
        `/orders/${order_id}`
      );

      setOrder(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load order"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [order_id]);

  const handleCancel = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel order #${order_id}?`
    );

    if (!confirmed) {
      return;
    }

    setCancelling(true);
    setError("");

    try {
      const response = await api.put(
        `/orders/${order_id}/cancel`
      );

      setOrder(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to cancel order"
      );
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="products-message">
        Loading order...
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="products-message">
        <div className="error-message">
          {error}
        </div>

        <button
          className="secondary-button"
          onClick={() =>
            navigate("/orders")
          }
        >
          Back to Orders
        </button>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="products-message">
        Order not found.
      </div>
    );
  }

  return (
    <div className="order-details-page">
      <header className="products-header">
        <div>
          <h1>
            Order #{order.id}
          </h1>

          <p>
            {new Date(
              order.order_date
            ).toLocaleString()}
          </p>
        </div>

        <button
          className="back-button"
          onClick={() =>
            navigate("/orders")
          }
        >
          Back to Orders
        </button>
      </header>

      <main className="order-details-content">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <div className="order-status-card">
          <span>Order Status</span>

          <strong>
            {order.status}
          </strong>
        </div>

        <div className="order-details-card">
          <h2>Items</h2>

          {order.items.map((item) => (
            <div
              className="order-detail-item"
              key={item.id}
            >
              <div>
                <h3>
                  Product #{item.product_id}
                </h3>

                <p>
                  Quantity:{" "}
                  {item.quantity}
                </p>

                <p>
                  Unit Price: ₹
                  {Number(
                    item.unit_price
                  ).toFixed(2)}
                </p>
              </div>

              <strong>
                ₹
                {Number(
                  item.subtotal
                ).toFixed(2)}
              </strong>
            </div>
          ))}

          <div className="order-total">
            <span>Total</span>

            <strong>
              ₹
              {Number(
                order.total_amount
              ).toFixed(2)}
            </strong>
          </div>
        </div>

        {order.status === "pending" && (
          <button
            className="cancel-order-button large-cancel-button"
            disabled={cancelling}
            onClick={handleCancel}
          >
            {cancelling
              ? "Cancelling..."
              : "Cancel Order"}
          </button>
        )}
      </main>
    </div>
  );
}

export default OrderDetails;