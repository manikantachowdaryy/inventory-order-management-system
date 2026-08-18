import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";

function AdminUsers() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "customer",
  });

  const [creating, setCreating] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(
        "/auth/admin/users",
        {
          params: {
            skip: 0,
            limit: 100,
          },
        }
      );

      setUsers(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load users"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      role: "customer",
    });

    setShowForm(false);
  };

  const handleCreateUser = async (event) => {
    event.preventDefault();

    setCreating(true);
    setError("");

    try {
      await api.post(
        "/auth/admin/users",
        formData
      );

      resetForm();

      await fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to create user"
      );
    } finally {
      setCreating(false);
    }
  };

  const updateRole = async (
    userId,
    currentRole
  ) => {
    const newRole = window.prompt(
      "Enter new role: customer, staff, or admin",
      currentRole
    );

    if (!newRole) {
      return;
    }

    const role = newRole
      .trim()
      .toLowerCase();

    if (
      !["customer", "staff", "admin"].includes(
        role
      )
    ) {
      setError(
        "Role must be customer, staff, or admin"
      );
      return;
    }

    setUpdatingId(userId);
    setError("");

    try {
      await api.put(
        `/auth/admin/users/${userId}/role`,
        {
          role,
        }
      );

      await fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to update user role"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const toggleStatus = async (user) => {
    const action = user.is_active
      ? "deactivate"
      : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.name}?`
    );

    if (!confirmed) {
      return;
    }

    setUpdatingId(user.id);
    setError("");

    try {
      await api.put(
        `/auth/admin/users/${user.id}/status`,
        {
          is_active: !user.is_active,
        }
      );

      await fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          `Unable to ${action} user`
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const getRoleClass = (role) => {
    switch (role) {
      case "admin":
        return "user-role-admin";

      case "staff":
        return "user-role-staff";

      case "customer":
        return "user-role-customer";

      default:
        return "user-role-default";
    }
  };

  return (
    <div className="admin-users-page">
      <header className="products-header">
        <div>
          <h1>User Management</h1>

          <p>
            Manage users, roles and account
            status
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
            onClick={() =>
              setShowForm(!showForm)
            }
          >
            {showForm
              ? "Cancel"
              : "+ Add User"}
          </button>
        </div>
      </header>

      <main className="admin-users-content">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {showForm && (
          <section className="admin-user-form-card">
            <h2>Create User</h2>

            <form
              className="admin-user-form"
              onSubmit={handleCreateUser}
            >
              <div className="form-group">
                <label htmlFor="user-name">
                  Name
                </label>

                <input
                  id="user-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="user-email">
                  Email
                </label>

                <input
                  id="user-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter email"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="user-password">
                  Password
                </label>

                <input
                  id="user-password"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter password"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="user-role">
                  Role
                </label>

                <select
                  id="user-role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                >
                  <option value="customer">
                    Customer
                  </option>

                  <option value="staff">
                    Staff
                  </option>

                  <option value="admin">
                    Admin
                  </option>
                </select>
              </div>

              <div className="admin-user-form-actions">
                <button
                  type="submit"
                  className="primary-button"
                  disabled={creating}
                >
                  {creating
                    ? "Creating..."
                    : "Create User"}
                </button>

                <button
                  type="button"
                  className="secondary-button"
                  onClick={resetForm}
                  disabled={creating}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {loading ? (
          <div className="products-message">
            Loading users...
          </div>
        ) : users.length === 0 ? (
          <div className="empty-products">
            <h2>No users found</h2>

            <p>
              There are currently no users
              available.
            </p>
          </div>
        ) : (
          <section className="admin-users-table-wrapper">
            <table className="admin-users-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      #{user.id}
                    </td>

                    <td>
                      <strong>
                        {user.name}
                      </strong>
                    </td>

                    <td>
                      {user.email}
                    </td>

                    <td>
                      <span
                        className={`user-role ${getRoleClass(
                          user.role
                        )}`}
                      >
                        {user.role}
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          user.is_active
                            ? "user-active"
                            : "user-inactive"
                        }
                      >
                        {user.is_active
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>

                    <td>
                      {new Date(
                        user.created_at
                      ).toLocaleDateString()}
                    </td>

                    <td>
                      <div className="admin-user-actions">
                        <button
                          className="secondary-button"
                          disabled={
                            updatingId ===
                            user.id
                          }
                          onClick={() =>
                            updateRole(
                              user.id,
                              user.role
                            )
                          }
                        >
                          Change Role
                        </button>

                        <button
                          className={
                            user.is_active
                              ? "deactivate-button"
                              : "activate-button"
                          }
                          disabled={
                            updatingId ===
                            user.id
                          }
                          onClick={() =>
                            toggleStatus(
                              user
                            )
                          }
                        >
                          {user.is_active
                            ? "Deactivate"
                            : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </main>
    </div>
  );
}

export default AdminUsers;