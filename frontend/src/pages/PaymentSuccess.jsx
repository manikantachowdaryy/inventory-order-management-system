import { useNavigate, useParams } from "react-router-dom";

function PaymentSuccess() {
  const navigate = useNavigate();
  const { payment_id } = useParams();

  return (
    <div className="payment-success-page">
      <div className="payment-success-card">
        <div className="success-icon">✓</div>

        <h1>Payment Successful</h1>

        <p>
          Your payment has been completed
          successfully.
        </p>

        <p>
          Payment ID:{" "}
          <strong>#{payment_id}</strong>
        </p>

        <div className="payment-success-actions">
          <button
            className="primary-button"
            onClick={() => navigate("/orders")}
          >
            View My Orders
          </button>

          <button
            className="secondary-button"
            onClick={() =>
              navigate("/dashboard")
            }
          >
            Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

export default PaymentSuccess;