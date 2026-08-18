import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";

function AdminProducts() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [status, setStatus] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] =
    useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category_id: "",
    price: "",
    sku: "",
    stock_quantity: 0,
    status: true,
  });

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] =
    useState(null);

  const fetchProducts = async () => {
    setLoading(true);
    setError("");

    try {
      const params = {
        page: 1,
        limit: 100,
      };

      if (search.trim()) {
        params.search = search.trim();
      }

      if (categoryId) {
        params.category_id = Number(
          categoryId
        );
      }

      if (status !== "") {
        params.status = status === "true";
      }

      const response = await api.get(
        "/products",
        {
          params,
        }
      );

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

  const fetchCategories = async () => {
    try {
      const response = await api.get(
        "/categories",
        {
          params: {
            page: 1,
            limit: 100,
          },
        }
      );

      setCategories(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load categories"
      );
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [search, categoryId, status]);

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      category_id: "",
      price: "",
      sku: "",
      stock_quantity: 0,
      status: true,
    });

    setEditingProduct(null);
    setShowForm(false);
  };

  const handleChange = (event) => {
    const { name, value, type, checked } =
      event.target;

    setFormData((previous) => ({
      ...previous,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");

    try {
      const payload = {
        name: formData.name,
        description:
          formData.description || null,
        category_id: Number(
          formData.category_id
        ),
        price: Number(formData.price),
        sku: formData.sku,
        stock_quantity: Number(
          formData.stock_quantity
        ),
        status: formData.status,
      };

      if (editingProduct) {
        await api.put(
          `/products/${editingProduct.id}`,
          payload
        );
      } else {
        await api.post(
          "/products",
          payload
        );
      }

      resetForm();
      await fetchProducts();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to save product"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);

    setFormData({
      name: product.name,
      description:
        product.description || "",
      category_id: product.category_id,
      price: product.price,
      sku: product.sku,
      stock_quantity:
        product.stock_quantity,
      status: product.status,
    });

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(product.id);
    setError("");

    try {
      await api.delete(
        `/products/${product.id}`
      );

      await fetchProducts();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to delete product"
      );
    } finally {
      setDeletingId(null);
    }
  };

  const getCategoryName = (id) => {
    const category = categories.find(
      (item) => item.id === id
    );

    return category?.name || `Category #${id}`;
  };

  return (
    <div className="admin-products-page">
      <header className="products-header">
        <div>
          <h1>Product Management</h1>

          <p>
            Add, update and manage products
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

          <button
            className="primary-button"
            onClick={() => {
              if (showForm) {
                resetForm();
              } else {
                setShowForm(true);
              }
            }}
          >
            {showForm
              ? "Cancel"
              : "+ Add Product"}
          </button>
        </div>
      </header>

      <main className="admin-products-content">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {showForm && (
          <section className="product-form-card">
            <h2>
              {editingProduct
                ? "Edit Product"
                : "Add Product"}
            </h2>

            <form
              className="admin-product-form"
              onSubmit={handleSubmit}
            >
              <div className="form-group">
                <label htmlFor="name">
                  Product Name
                </label>

                <input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  required
                  minLength={2}
                  maxLength={150}
                />
              </div>

              <div className="form-group">
                <label htmlFor="sku">
                  SKU
                </label>

                <input
                  id="sku"
                  name="sku"
                  value={formData.sku}
                  onChange={handleChange}
                  placeholder="Enter SKU"
                  required
                  minLength={2}
                  maxLength={100}
                />
              </div>

              <div className="form-group">
                <label htmlFor="category_id">
                  Category
                </label>

                <select
                  id="category_id"
                  name="category_id"
                  value={formData.category_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Select category
                  </option>

                  {categories.map(
                    (category) => (
                      <option
                        key={category.id}
                        value={category.id}
                      >
                        {category.name}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="price">
                  Price
                </label>

                <input
                  id="price"
                  name="price"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="0.00"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="stock_quantity">
                  Stock Quantity
                </label>

                <input
                  id="stock_quantity"
                  name="stock_quantity"
                  type="number"
                  min="0"
                  value={
                    formData.stock_quantity
                  }
                  onChange={handleChange}
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="description">
                  Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={
                    formData.description
                  }
                  onChange={handleChange}
                  placeholder="Enter product description"
                  rows="4"
                />
              </div>

              <div className="checkbox-group">
                <input
                  id="status"
                  name="status"
                  type="checkbox"
                  checked={formData.status}
                  onChange={handleChange}
                />

                <label htmlFor="status">
                  Product is active
                </label>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingProduct
                    ? "Update Product"
                    : "Create Product"}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="product-filters">
          <div className="form-group">
            <label htmlFor="search">
              Search
            </label>

            <input
              id="search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search by product name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="filter-category">
              Category
            </label>

            <select
              id="filter-category"
              value={categoryId}
              onChange={(event) =>
                setCategoryId(
                  event.target.value
                )
              }
            >
              <option value="">
                All categories
              </option>

              {categories.map(
                (category) => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="filter-status">
              Status
            </label>

            <select
              id="filter-status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value)
              }
            >
              <option value="">
                All
              </option>

              <option value="true">
                Active
              </option>

              <option value="false">
                Inactive
              </option>
            </select>
          </div>
        </section>

        {loading ? (
          <div className="products-message">
            Loading products...
          </div>
        ) : products.length === 0 ? (
          <div className="empty-products">
            <h2>No products found</h2>

            <p>
              Try changing your filters or add
              a new product.
            </p>
          </div>
        ) : (
          <section className="admin-products-table-wrapper">
            <table className="admin-products-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map(
                  (product) => (
                    <tr key={product.id}>
                      <td>
                        #{product.id}
                      </td>

                      <td>
                        <strong>
                          {product.name}
                        </strong>

                        {product.description && (
                          <small>
                            {
                              product.description
                            }
                          </small>
                        )}
                      </td>

                      <td>
                        {product.sku}
                      </td>

                      <td>
                        {getCategoryName(
                          product.category_id
                        )}
                      </td>

                      <td>
                        ₹
                        {Number(
                          product.price
                        ).toFixed(2)}
                      </td>

                      <td>
                        {product.stock_quantity}
                      </td>

                      <td>
                        <span
                          className={
                            product.status
                              ? "product-active"
                              : "product-inactive"
                          }
                        >
                          {product.status
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <div className="product-table-actions">
                          <button
                            className="secondary-button"
                            onClick={() =>
                              handleEdit(
                                product
                              )
                            }
                          >
                            Edit
                          </button>

                          <button
                            className="delete-button"
                            disabled={
                              deletingId ===
                              product.id
                            }
                            onClick={() =>
                              handleDelete(
                                product
                              )
                            }
                          >
                            {deletingId ===
                            product.id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </div>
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

export default AdminProducts;