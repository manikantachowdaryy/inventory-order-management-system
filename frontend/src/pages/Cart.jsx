import { useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import { useCart } from "../context/CartContext";

function Cart() {
  const navigate = useNavigate();

  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    getCartTotal,
  } = useCart();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleQuantityChange = (
    productId,
    quantity
  ) => {
    updateQuantity(
      productId,
      Number(quantity)
    );
  };

  const handleCreateOrder = async () => {
    if (cartItems.length === 0) {
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const orderData = {
        items: cartItems.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
        })),
      };

      const response = await api.post(
        "/orders",
        orderData
      );

      clearCart();

      setSuccess(
        `Order #${response.data.id} created successfully.`
      );

      setTimeout(() => {
        navigate("/orders");
      }, 1200);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to create order"
      );
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <header className="products-header">
          <div>
            <h1>Your Cart</h1>
            <p>No items in your cart</p>
          </div>

          <button
            className="back-button"
            onClick={() => navigate("/products")}
          >
            Continue Shopping
          </button>
        </header>

        <main className="cart-content">
          <div className="empty-cart">
            <h2>Your cart is empty</h2>

            <p>
              Add some products to your cart to
              continue.
            </p>

            <button
              className="primary-button"
              onClick={() => navigate("/products")}
            >
              Browse Products
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <header className="products-header">
        <div>
          <h1>Your Cart</h1>
          <p>
            Review your items before placing the
            order
          </p>
        </div>

        <button
          className="back-button"
          onClick={() => navigate("/products")}
        >
          Continue Shopping
        </button>
      </header>

      <main className="cart-content">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {success && (
          <div className="success-message">
            {success}
          </div>
        )}

        <div className="cart-layout">
          <div className="cart-items">
            {cartItems.map((item) => (
              <div
                className="cart-item"
                key={item.id}
              >
                <div className="cart-item-image">
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.name}
                    />
                  ) : (
                    <div className="product-image-placeholder">
                      No Image
                    </div>
                  )}
                </div>

                <div className="cart-item-info">
                  <h3>{item.name}</h3>

                  <p>
                    ₹{item.price} each
                  </p>

                  <div className="cart-item-actions">
                    <label>
                      Quantity:
                    </label>

                    <input
                      type="number"
                      min="1"
                      max={item.stock_quantity}
                      value={item.quantity}
                      onChange={(event) =>
                        handleQuantityChange(
                          item.id,
                          event.target.value
                        )
                      }
                    />

                    <button
                      className="remove-button"
                      onClick={() =>
                        removeFromCart(item.id)
                      }
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <strong className="cart-item-subtotal">
                  ₹
                  {(
                    item.price *
                    item.quantity
                  ).toFixed(2)}
                </strong>
              </div>
            ))}
          </div>

          <aside className="cart-summary">
            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Items</span>
              <span>
                {cartItems.reduce(
                  (total, item) =>
                    total + item.quantity,
                  0
                )}
              </span>
            </div>

            <div className="summary-row total-row">
              <strong>Total</strong>
              <strong>
                ₹{getCartTotal().toFixed(2)}
              </strong>
            </div>

            <button
              className="primary-button"
              onClick={handleCreateOrder}
              disabled={loading}
            >
              {loading
                ? "Creating Order..."
                : "Place Order"}
            </button>

            <button
              className="secondary-button"
              onClick={clearCart}
              disabled={loading}
            >
              Clear Cart
            </button>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default Cart;