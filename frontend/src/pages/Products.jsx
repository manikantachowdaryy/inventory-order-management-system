import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import ProductCard from "../components/ProductCard";

function Products() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const limit = 10;

  const fetchProducts = async () => {
    setLoading(true);
    setError("");

    try {
      const params = {
        page,
        limit,
      };

      if (search.trim()) {
        params.search = search.trim();
      }

      if (minPrice !== "") {
        params.min_price = minPrice;
      }

      if (maxPrice !== "") {
        params.max_price = maxPrice;
      }

      const response = await api.get("/products", {
        params,
      });

      setProducts(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load products"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [page]);

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    fetchProducts();
  };

  const handleClear = () => {
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
    setPage(1);

    setTimeout(() => {
      fetchProducts();
    }, 0);
  };

  return (
    <div className="products-page">
      <header className="products-header">
        <div>
          <h1>Products</h1>
          <p>Browse our available products</p>
        </div>

        <button
          className="back-button"
          onClick={() => navigate("/dashboard")}
        >
          Dashboard
        </button>
      </header>

      <main className="products-content">
        <form
          className="product-filters"
          onSubmit={handleSearch}
        >
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

          <input
            type="number"
            placeholder="Min price"
            min="0"
            value={minPrice}
            onChange={(event) =>
              setMinPrice(event.target.value)
            }
          />

          <input
            type="number"
            placeholder="Max price"
            min="0"
            value={maxPrice}
            onChange={(event) =>
              setMaxPrice(event.target.value)
            }
          />

          <button
            type="submit"
            className="primary-button filter-button"
          >
            Search
          </button>

          <button
            type="button"
            className="secondary-button"
            onClick={handleClear}
          >
            Clear
          </button>
        </form>

        {loading && (
          <div className="products-message">
            Loading products...
          </div>
        )}

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {!loading &&
          !error &&
          products.length === 0 && (
            <div className="products-message">
              No products found.
            </div>
          )}

        {!loading &&
          !error &&
          products.length > 0 && (
            <div className="products-grid">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onView={(id) =>
                    navigate(`/products/${id}`)
                  }
                />
              ))}
            </div>
          )}

        <div className="pagination">
          <button
            className="secondary-button"
            disabled={page === 1 || loading}
            onClick={() =>
              setPage((current) => current - 1)
            }
          >
            Previous
          </button>

          <span>Page {page}</span>

          <button
            className="secondary-button"
            disabled={
              products.length < limit || loading
            }
            onClick={() =>
              setPage((current) => current + 1)
            }
          >
            Next
          </button>
        </div>
      </main>
    </div>
  );
}

export default Products;