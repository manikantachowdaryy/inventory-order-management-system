function ProductCard({ product, onView }) {
  return (
    <div className="product-card">
      <div className="product-image">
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

      <div className="product-card-content">
        <h3>{product.name}</h3>

        {product.description && (
          <p className="product-description">
            {product.description}
          </p>
        )}

        <div className="product-card-bottom">
          <strong>₹{product.price}</strong>

          <button
            className="product-view-button"
            onClick={() => onView(product.id)}
          >
            View
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;