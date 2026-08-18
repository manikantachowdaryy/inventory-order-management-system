import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";

function Payments() {
  const navigate = useNavigate();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPayments = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/payments", {
        params: {
          skip: 0,
          limit: 100,
        },
      });

      setPayments(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load payment history"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const getStatusClass = (status) => {
    switch (status) {
      case "paid":
        return "payment-status-paid";

      case "pending":
        return "payment-status-pending";

      case "failed":
        return "payment-status-failed";

      case "refunded":
        return "payment-status-refunded";

      default:
        return "payment-status-default";
    }
  };

  if (loading) {
    return (
      <div className="products-message">
        Loading payment history...
      </div>
    );
  }

  return (
    <div className="payments-page">
      <header className="products-header">
        <div>
          <h1>Payment History</h1>

          <p>
            View all your payments
          </p>
        </div>

        <div className="product-header-actions">
          <button
            className="secondary-button"
            onClick={() =>
              navigate("/orders")
            }
          >
            My Orders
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

      <main className="payments-content">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {!error && payments.length === 0 && (
          <div className="empty-payments">
            <h2>No payments yet</h2>

            <p>
              You haven't completed any payments.
            </p>

            <button
              className="primary-button"
              onClick={() =>
                navigate("/orders")
              }
            >
              View My Orders
            </button>
          </div>
        )}

        {payments.length > 0 && (
          <div className="payments-list">
            {payments.map((payment) => (
              <div
                className="payment-history-card"
                key={payment.id}
              >
                <div className="payment-history-header">
                  <div>
                    <h2>
                      Payment #{payment.id}
                    </h2>

                    <p>
                      Order #{payment.order_id}
                    </p>
                  </div>

                  <span
                    className={`payment-status ${getStatusClass(
                      payment.status
                    )}`}
                  >
                    {payment.status}
                  </span>
                </div>

                <div className="payment-history-details">
                  <div>
                    <span>Amount</span>

                    <strong>
                      ₹
                      {Number(
                        payment.amount
                      ).toFixed(2)}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Payment Method
                    </span>

                    <strong>
                      {payment.payment_method}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Payment Date
                    </span>

                    <strong>
                      {new Date(
                        payment.payment_date
                      ).toLocaleString()}
                    </strong>
                  </div>
                </div>

                <div className="payment-history-footer">
                  <button
                    className="secondary-button"
                    onClick={() =>
                      navigate(
                        `/orders/${payment.order_id}`
                      )
                    }
                  >
                    View Order
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Payments;