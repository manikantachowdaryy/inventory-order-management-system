import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";

function AdminInventory() {
  const navigate = useNavigate();

  const [inventory, setInventory] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showLowStock, setShowLowStock] =
    useState(false);

  const [showCreateForm, setShowCreateForm] =
    useState(false);

  const [createData, setCreateData] = useState({
    product_id: "",
    current_stock: 0,
    minimum_stock_level: 0,
    maximum_stock_level: 100,
  });

  const [editingProductId, setEditingProductId] =
    useState(null);

  const [editData, setEditData] = useState({
    minimum_stock_level: "",
    maximum_stock_level: "",
  });

  const [stockProductId, setStockProductId] =
    useState(null);

  const [stockAction, setStockAction] =
    useState("");

  const [stockQuantity, setStockQuantity] =
    useState("");

  const [saving, setSaving] = useState(false);

  const fetchInventory = async () => {
    setLoading(true);
    setError("");

    try {
      const response = showLowStock
        ? await api.get("/inventory/low-stock")
        : await api.get("/inventory", {
            params: {
              skip: 0,
              limit: 100,
            },
          });

      setInventory(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load inventory"
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await api.get(
        "/products",
        {
          params: {
            page: 1,
            limit: 100,
          },
        }
      );

      setProducts(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load products"
      );
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    fetchInventory();
  }, [showLowStock]);

  const getProductName = (productId) => {
    const product = products.find(
      (item) => item.id === productId
    );

    return (
      product?.name ||
      `Product #${productId}`
    );
  };

  const getStockClass = (item) => {
    if (
      item.current_stock <=
      item.minimum_stock_level
    ) {
      return "inventory-low";
    }

    if (
      item.current_stock >=
      item.maximum_stock_level
    ) {
      return "inventory-full";
    }

    return "inventory-normal";
  };

  const handleCreateChange = (event) => {
    const { name, value } = event.target;

    setCreateData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCreateInventory = async (
    event
  ) => {
    event.preventDefault();

    setSaving(true);
    setError("");

    try {
      await api.post("/inventory", {
        product_id: Number(
          createData.product_id
        ),
        current_stock: Number(
          createData.current_stock
        ),
        minimum_stock_level: Number(
          createData.minimum_stock_level
        ),
        maximum_stock_level: Number(
          createData.maximum_stock_level
        ),
      });

      setCreateData({
        product_id: "",
        current_stock: 0,
        minimum_stock_level: 0,
        maximum_stock_level: 100,
      });

      setShowCreateForm(false);

      await fetchInventory();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to create inventory"
      );
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (item) => {
    setEditingProductId(item.product_id);

    setEditData({
      minimum_stock_level:
        item.minimum_stock_level,
      maximum_stock_level:
        item.maximum_stock_level,
    });
  };

  const cancelEdit = () => {
    setEditingProductId(null);

    setEditData({
      minimum_stock_level: "",
      maximum_stock_level: "",
    });
  };

  const handleUpdateInventory = async (
    productId
  ) => {
    setSaving(true);
    setError("");

    try {
      await api.put(
        `/inventory/${productId}`,
        {
          minimum_stock_level: Number(
            editData.minimum_stock_level
          ),
          maximum_stock_level: Number(
            editData.maximum_stock_level
          ),
        }
      );

      cancelEdit();

      await fetchInventory();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to update inventory"
      );
    } finally {
      setSaving(false);
    }
  };

  const startStockAction = (
    productId,
    action
  ) => {
    setStockProductId(productId);
    setStockAction(action);
    setStockQuantity("");
  };

  const cancelStockAction = () => {
    setStockProductId(null);
    setStockAction("");
    setStockQuantity("");
  };

  const handleStockUpdate = async () => {
    const quantity = Number(stockQuantity);

    if (!quantity || quantity <= 0) {
      setError(
        "Quantity must be greater than zero"
      );
      return;
    }

    setSaving(true);
    setError("");

    try {
      const endpoint =
        stockAction === "add"
          ? `/inventory/${stockProductId}/add-stock`
          : `/inventory/${stockProductId}/remove-stock`;

      await api.post(endpoint, {
        quantity,
      });

      cancelStockAction();

      await fetchInventory();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to update stock"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-inventory-page">
      <header className="products-header">
        <div>
          <h1>Inventory Management</h1>

          <p>
            Manage stock levels and inventory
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
              setShowCreateForm(
                !showCreateForm
              )
            }
          >
            {showCreateForm
              ? "Cancel"
              : "+ Add Inventory"}
          </button>
        </div>
      </header>

      <main className="admin-inventory-content">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {showCreateForm && (
          <section className="inventory-form-card">
            <h2>
              Create Inventory
            </h2>

            <form
              className="inventory-create-form"
              onSubmit={
                handleCreateInventory
              }
            >
              <div className="form-group">
                <label htmlFor="inventory-product">
                  Product
                </label>

                <select
                  id="inventory-product"
                  name="product_id"
                  value={
                    createData.product_id
                  }
                  onChange={
                    handleCreateChange
                  }
                  required
                >
                  <option value="">
                    Select product
                  </option>

                  {products.map(
                    (product) => (
                      <option
                        key={product.id}
                        value={product.id}
                      >
                        #{product.id} -{" "}
                        {product.name}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="current-stock">
                  Current Stock
                </label>

                <input
                  id="current-stock"
                  name="current_stock"
                  type="number"
                  min="0"
                  value={
                    createData.current_stock
                  }
                  onChange={
                    handleCreateChange
                  }
                />
              </div>

              <div className="form-group">
                <label htmlFor="minimum-stock">
                  Minimum Stock Level
                </label>

                <input
                  id="minimum-stock"
                  name="minimum_stock_level"
                  type="number"
                  min="0"
                  value={
                    createData.minimum_stock_level
                  }
                  onChange={
                    handleCreateChange
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="maximum-stock">
                  Maximum Stock Level
                </label>

                <input
                  id="maximum-stock"
                  name="maximum_stock_level"
                  type="number"
                  min="1"
                  value={
                    createData.maximum_stock_level
                  }
                  onChange={
                    handleCreateChange
                  }
                  required
                />
              </div>

              <div className="inventory-form-actions">
                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Creating..."
                    : "Create Inventory"}
                </button>
              </div>
            </form>
          </section>
        )}

        <div className="inventory-toolbar">
          <div>
            <h2>
              {showLowStock
                ? "Low Stock"
                : "All Inventory"}
            </h2>

            <p>
              {inventory.length} item
              {inventory.length !== 1
                ? "s"
                : ""}
            </p>
          </div>

          <button
            className={
              showLowStock
                ? "primary-button"
                : "secondary-button"
            }
            onClick={() =>
              setShowLowStock(
                !showLowStock
              )
            }
          >
            {showLowStock
              ? "Show All Inventory"
              : "⚠️ Show Low Stock"}
          </button>
        </div>

        {loading ? (
          <div className="products-message">
            Loading inventory...
          </div>
        ) : inventory.length === 0 ? (
          <div className="empty-products">
            <h2>
              {showLowStock
                ? "No low-stock products"
                : "No inventory found"}
            </h2>

            <p>
              {showLowStock
                ? "All products are currently above their minimum stock level."
                : "Create inventory for a product to get started."}
            </p>
          </div>
        ) : (
          <section className="inventory-table-wrapper">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Current Stock</th>
                  <th>Minimum</th>
                  <th>Maximum</th>
                  <th>Status</th>
                  <th>Last Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {inventory.map(
                  (item) => (
                    <tr
                      key={item.id}
                    >
                      <td>
                        <strong>
                          {
                            getProductName(
                              item.product_id
                            )
                          }
                        </strong>

                        <small>
                          Product #
                          {
                            item.product_id
                          }
                        </small>
                      </td>

                      <td>
                        <strong>
                          {
                            item.current_stock
                          }
                        </strong>
                      </td>

                      <td>
                        {
                          item.minimum_stock_level
                        }
                      </td>

                      <td>
                        {
                          item.maximum_stock_level
                        }
                      </td>

                      <td>
                        <span
                          className={`inventory-status ${getStockClass(
                            item
                          )}`}
                        >
                          {item.current_stock <=
                          item.minimum_stock_level
                            ? "Low Stock"
                            : item.current_stock >=
                              item.maximum_stock_level
                            ? "Full"
                            : "Normal"}
                        </span>
                      </td>

                      <td>
                        {new Date(
                          item.last_updated
                        ).toLocaleString()}
                      </td>

                      <td>
                        <div className="inventory-actions">
                          <button
                            className="secondary-button"
                            onClick={() =>
                              startStockAction(
                                item.product_id,
                                "add"
                              )
                            }
                          >
                            + Stock
                          </button>

                          <button
                            className="secondary-button"
                            onClick={() =>
                              startStockAction(
                                item.product_id,
                                "remove"
                              )
                            }
                          >
                            - Stock
                          </button>

                          <button
                            className="secondary-button"
                            onClick={() =>
                              startEdit(item)
                            }
                          >
                            Limits
                          </button>
                        </div>

                        {editingProductId ===
                          item.product_id && (
                          <div className="inventory-inline-form">
                            <input
                              type="number"
                              min="0"
                              value={
                                editData.minimum_stock_level
                              }
                              onChange={(
                                event
                              ) =>
                                setEditData(
                                  (
                                    previous
                                  ) => ({
                                    ...previous,
                                    minimum_stock_level:
                                      event
                                        .target
                                        .value,
                                  })
                                )
                              }
                              placeholder="Minimum"
                            />

                            <input
                              type="number"
                              min="1"
                              value={
                                editData.maximum_stock_level
                              }
                              onChange={(
                                event
                              ) =>
                                setEditData(
                                  (
                                    previous
                                  ) => ({
                                    ...previous,
                                    maximum_stock_level:
                                      event
                                        .target
                                        .value,
                                  })
                                )
                              }
                              placeholder="Maximum"
                            />

                            <button
                              className="primary-button"
                              disabled={
                                saving
                              }
                              onClick={() =>
                                handleUpdateInventory(
                                  item.product_id
                                )
                              }
                            >
                              Save
                            </button>

                            <button
                              className="secondary-button"
                              onClick={
                                cancelEdit
                              }
                            >
                              Cancel
                            </button>
                          </div>
                        )}

                        {stockProductId ===
                          item.product_id && (
                          <div className="inventory-inline-form">
                            <input
                              type="number"
                              min="1"
                              value={
                                stockQuantity
                              }
                              onChange={(
                                event
                              ) =>
                                setStockQuantity(
                                  event.target
                                    .value
                                )
                              }
                              placeholder="Quantity"
                            />

                            <button
                              className="primary-button"
                              disabled={
                                saving
                              }
                              onClick={
                                handleStockUpdate
                              }
                            >
                              {saving
                                ? "Updating..."
                                : stockAction ===
                                  "add"
                                ? "Add"
                                : "Remove"}
                            </button>

                            <button
                              className="secondary-button"
                              onClick={
                                cancelStockAction
                              }
                            >
                              Cancel
                            </button>
                          </div>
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

export default AdminInventory;