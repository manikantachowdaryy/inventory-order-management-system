import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import api from "../services/api";
import { useCart } from "../context/CartContext";

function ProductDetails() {
  const { product_id } = useParams();
  const navigate = useNavigate();

  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get(
          `/products/${product_id}`
        );

        setProduct(response.data);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            "Unable to load product"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [product_id]);

  const handleAddToCart = () => {
    if (
      !product ||
      !product.status ||
      product.stock_quantity <= 0
    ) {
      return;
    }

    addToCart(product);

    setAdded(true);

    setTimeout(() => {
      setAdded(false);
    }, 2000);
  };

  if (loading) {
    return (
      <div className="products-message">
        Loading product...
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
          className="secondary-button"
          onClick={() => navigate("/products")}
        >
          Back to Products
        </button>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="products-message">
        Product not found.
      </div>
    );
  }

  return (
    <div className="product-details-page">
      <header className="products-header">
        <div>
          <h1>Product Details</h1>
          <p>View product information</p>
        </div>

        <div className="product-header-actions">
          <button
            className="secondary-button"
            onClick={() => navigate("/cart")}
          >
            Cart
          </button>

          <button
            className="back-button"
            onClick={() => navigate("/products")}
          >
            Back to Products
          </button>
        </div>
      </header>

      <main className="product-details-content">
        <div className="product-details-card">
          <div className="product-details-image">
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
              />
            ) : (
              <div className="product-image-placeholder">
                No Image
              </div>
            )}
          </div>

          <div className="product-details-info">
            <h2>{product.name}</h2>

            <p className="product-details-description">
              {product.description ||
                "No description available."}
            </p>

            <div className="product-detail-row">
              <span>Price</span>
              <strong>₹{product.price}</strong>
            </div>

            <div className="product-detail-row">
              <span>SKU</span>
              <strong>{product.sku}</strong>
            </div>

            <div className="product-detail-row">
              <span>Stock</span>
              <strong>
                {product.stock_quantity}
              </strong>
            </div>

            <div className="product-detail-row">
              <span>Status</span>
              <strong>
                {product.status
                  ? "Available"
                  : "Unavailable"}
              </strong>
            </div>

            {added && (
              <div className="success-message">
                Product added to cart.
              </div>
            )}

            <button
              className="primary-button"
              onClick={handleAddToCart}
              disabled={
                !product.status ||
                product.stock_quantity <= 0
              }
            >
              {product.stock_quantity > 0 &&
              product.status
                ? "Add to Cart"
                : "Out of Stock"}
            </button>

            <button
              className="secondary-button"
              onClick={() => navigate("/cart")}
            >
              View Cart
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default ProductDetails;