import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import api from "../services/api";

function Payment() {
  const { order_id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("card");

  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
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

    fetchOrder();
  }, [order_id]);

  const handlePayment = async (event) => {
    event.preventDefault();

    setPaying(true);
    setError("");

    try {
      const response = await api.post(
        "/payments",
        {
          order_id: Number(order_id),
          payment_method: paymentMethod,
        }
      );

      navigate(
        `/payment-success/${response.data.id}`
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Payment failed"
      );
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="products-message">
        Loading checkout...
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
          onClick={() => navigate("/orders")}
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
    <div className="payment-page">
      <header className="products-header">
        <div>
          <h1>Checkout</h1>
          <p>
            Complete payment for order #
            {order.id}
          </p>
        </div>

        <button
          className="back-button"
          onClick={() => navigate("/orders")}
        >
          Back to Orders
        </button>
      </header>

      <main className="payment-content">
        <div className="payment-layout">
          <div className="payment-order-card">
            <h2>Order Summary</h2>

            {order.items.map((item) => (
              <div
                className="payment-order-item"
                key={item.id}
              >
                <div>
                  <strong>
                    Product #{item.product_id}
                  </strong>

                  <p>
                    Quantity: {item.quantity}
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

            <div className="payment-total">
              <span>Total</span>

              <strong>
                ₹
                {Number(
                  order.total_amount
                ).toFixed(2)}
              </strong>
            </div>
          </div>

          <div className="payment-card">
            <h2>Payment Method</h2>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <form onSubmit={handlePayment}>
              <div className="payment-methods">
                <label
                  className={
                    paymentMethod === "card"
                      ? "payment-option selected"
                      : "payment-option"
                  }
                >
                  <input
                    type="radio"
                    name="payment_method"
                    value="card"
                    checked={
                      paymentMethod === "card"
                    }
                    onChange={(event) =>
                      setPaymentMethod(
                        event.target.value
                      )
                    }
                  />

                  <span>Card</span>
                </label>

                <label
                  className={
                    paymentMethod === "upi"
                      ? "payment-option selected"
                      : "payment-option"
                  }
                >
                  <input
                    type="radio"
                    name="payment_method"
                    value="upi"
                    checked={
                      paymentMethod === "upi"
                    }
                    onChange={(event) =>
                      setPaymentMethod(
                        event.target.value
                      )
                    }
                  />

                  <span>UPI</span>
                </label>

                <label
                  className={
                    paymentMethod === "cash"
                      ? "payment-option selected"
                      : "payment-option"
                  }
                >
                  <input
                    type="radio"
                    name="payment_method"
                    value="cash"
                    checked={
                      paymentMethod === "cash"
                    }
                    onChange={(event) =>
                      setPaymentMethod(
                        event.target.value
                      )
                    }
                  />

                  <span>Cash</span>
                </label>
              </div>

              <button
                type="submit"
                className="primary-button"
                disabled={paying}
              >
                {paying
                  ? "Processing..."
                  : `Pay ₹${Number(
                      order.total_amount
                    ).toFixed(2)}`}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Payment;