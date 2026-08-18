import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";

function AdminCategories() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    status: true,
  });

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] =
    useState(null);

  const fetchCategories = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(
        "/categories",
        {
          params: {
            page: 1,
            limit: 100,
            ...(search.trim()
              ? { search: search.trim() }
              : {}),
          },
        }
      );

      setCategories(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load categories"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [search]);

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      status: true,
    });

    setEditingCategory(null);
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
        status: formData.status,
      };

      if (editingCategory) {
        await api.put(
          `/categories/${editingCategory.id}`,
          payload
        );
      } else {
        await api.post(
          "/categories",
          payload
        );
      }

      resetForm();
      await fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to save category"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (category) => {
    setEditingCategory(category);

    setFormData({
      name: category.name,
      description:
        category.description || "",
      status: category.status,
    });

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(category.id);
    setError("");

    try {
      await api.delete(
        `/categories/${category.id}`
      );

      await fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to delete category"
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="admin-categories-page">
      <header className="products-header">
        <div>
          <h1>Category Management</h1>

          <p>
            Add, update and manage product
            categories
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
              : "+ Add Category"}
          </button>
        </div>
      </header>

      <main className="admin-categories-content">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {showForm && (
          <section className="category-form-card">
            <h2>
              {editingCategory
                ? "Edit Category"
                : "Add Category"}
            </h2>

            <form
              className="admin-category-form"
              onSubmit={handleSubmit}
            >
              <div className="form-group">
                <label htmlFor="category-name">
                  Category Name
                </label>

                <input
                  id="category-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter category name"
                  minLength={2}
                  maxLength={100}
                  required
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="category-description">
                  Description
                </label>

                <textarea
                  id="category-description"
                  name="description"
                  value={
                    formData.description
                  }
                  onChange={handleChange}
                  placeholder="Enter category description"
                  rows="4"
                />
              </div>

              <div className="checkbox-group">
                <input
                  id="category-status"
                  name="status"
                  type="checkbox"
                  checked={formData.status}
                  onChange={handleChange}
                />

                <label htmlFor="category-status">
                  Category is active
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
                    : editingCategory
                    ? "Update Category"
                    : "Create Category"}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="category-search">
          <div className="form-group">
            <label htmlFor="category-search-input">
              Search Categories
            </label>

            <input
              id="category-search-input"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search by category name"
            />
          </div>
        </section>

        {loading ? (
          <div className="products-message">
            Loading categories...
          </div>
        ) : categories.length === 0 ? (
          <div className="empty-products">
            <h2>No categories found</h2>

            <p>
              Try a different search or add a
              new category.
            </p>
          </div>
        ) : (
          <section className="admin-categories-table-wrapper">
            <table className="admin-categories-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {categories.map(
                  (category) => (
                    <tr key={category.id}>
                      <td>
                        #{category.id}
                      </td>

                      <td>
                        <strong>
                          {category.name}
                        </strong>
                      </td>

                      <td>
                        {category.description ||
                          "—"}
                      </td>

                      <td>
                        <span
                          className={
                            category.status
                              ? "product-active"
                              : "product-inactive"
                          }
                        >
                          {category.status
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </td>

                      <td>
                        {new Date(
                          category.created_at
                        ).toLocaleDateString()}
                      </td>

                      <td>
                        <div className="category-table-actions">
                          <button
                            className="secondary-button"
                            onClick={() =>
                              handleEdit(
                                category
                              )
                            }
                          >
                            Edit
                          </button>

                          <button
                            className="delete-button"
                            disabled={
                              deletingId ===
                              category.id
                            }
                            onClick={() =>
                              handleDelete(
                                category
                              )
                            }
                          >
                            {deletingId ===
                            category.id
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

export default AdminCategories;