import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";

function AdminPayments() {
  const navigate = useNavigate();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refundingId, setRefundingId] =
    useState(null);

  const fetchPayments = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(
        "/payments",
        {
          params: {
            skip: 0,
            limit: 100,
          },
        }
      );

      setPayments(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load payments"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleRefund = async (payment) => {
    const confirmed = window.confirm(
      `Are you sure you want to refund payment #${payment.id}?`
    );

    if (!confirmed) {
      return;
    }

    setRefundingId(payment.id);
    setError("");

    try {
      await api.post(
        `/payments/${payment.id}/refund`
      );

      await fetchPayments();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to refund payment"
      );
    } finally {
      setRefundingId(null);
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "paid":
        return "payment-paid";

      case "pending":
        return "payment-pending";

      case "failed":
        return "payment-failed";

      case "refunded":
        return "payment-refunded";

      default:
        return "payment-default";
    }
  };

  return (
    <div className="admin-payments-page">
      <header className="products-header">
        <div>
          <h1>Payment Management</h1>

          <p>
            View payments and manage refunds
          </p>
        </div>

        <div className="product-header-actions">
          <button
            className="secondary-button"
            onClick={() =>
              navigate(
                "/admin/dashboard"
              )
            }
          >
            Admin Dashboard
          </button>
        </div>
      </header>

      <main className="admin-payments-content">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {loading ? (
          <div className="products-message">
            Loading payments...
          </div>
        ) : payments.length === 0 ? (
          <div className="empty-products">
            <h2>No payments found</h2>

            <p>
              There are currently no payments
              in the system.
            </p>
          </div>
        ) : (
          <section className="admin-payments-table-wrapper">
            <table className="admin-payments-table">
              <thead>
                <tr>
                  <th>Payment ID</th>
                  <th>Order ID</th>
                  <th>Amount</th>
                  <th>Payment Method</th>
                  <th>Payment Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {payments.map(
                  (payment) => (
                    <tr key={payment.id}>
                      <td>
                        <strong>
                          #{payment.id}
                        </strong>
                      </td>

                      <td>
                        #{payment.order_id}
                      </td>

                      <td>
                        <strong>
                          ₹
                          {Number(
                            payment.amount
                          ).toFixed(2)}
                        </strong>
                      </td>

                      <td>
                        {payment.payment_method}
                      </td>

                      <td>
                        {new Date(
                          payment.payment_date
                        ).toLocaleString()}
                      </td>

                      <td>
                        <span
                          className={`payment-status ${getStatusClass(
                            payment.status
                          )}`}
                        >
                          {payment.status}
                        </span>
                      </td>

                      <td>
                        {payment.status ===
                        "paid" ? (
                          <button
                            className="refund-button"
                            disabled={
                              refundingId ===
                              payment.id
                            }
                            onClick={() =>
                              handleRefund(
                                payment
                              )
                            }
                          >
                            {refundingId ===
                            payment.id
                              ? "Refunding..."
                              : "Refund"}
                          </button>
                        ) : (
                          <span className="no-payment-action">
                            —
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </section>
        )}
      </main>
    </div>
  );
}

export default AdminPayments;