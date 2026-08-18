import { Navigate, Route, Routes } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Orders from "./pages/Orders";
import OrderDetails from "./pages/OrderDetails";
import Payment from "./pages/Payment";
import PaymentSuccess from "./pages/PaymentSuccess";
import Notifications from "./pages/Notifications";
import Payments from "./pages/Payments";
import AdminDashboard from "./pages/AdminDashboard";
import AdminProducts from "./pages/AdminProducts";
import AdminCategories from "./pages/AdminCategories";
import AdminInventory from "./pages/AdminInventory";
import AdminOrders from "./pages/AdminOrders";
import AdminPayments from "./pages/AdminPayments";
import AdminUsers from "./pages/AdminUsers";

import "./App.css";

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate to="/login" replace />
        }
      />

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      <Route
        path="/dashboard"
        element={<Dashboard />}
      />

      <Route
        path="/products"
        element={<Products />}
      />

      <Route
        path="/products/:product_id"
        element={<ProductDetails />}
      />

      <Route
        path="/cart"
        element={<Cart />}
      />

      <Route
        path="/orders"
        element={<Orders />}
      />

      <Route
        path="/orders/:order_id"
        element={<OrderDetails />}
      />

      <Route
        path="/orders/:order_id/payment"
        element={<Payment />}
      />

      <Route
        path="/payment-success/:payment_id"
        element={<PaymentSuccess />}
      />

      <Route
        path="*"
        element={
          <Navigate
            to="/login"
            replace
          />
        }
      />
      <Route
        path="/notifications"
        element={<Notifications />}
      />
      <Route
        path="/payments"
        element={<Payments />}
      />
      <Route
      path="/admin/dashboard"
      element={<AdminDashboard />}
      />
      <Route
      path="/admin/products"
      element={<AdminProducts />}
      />
      <Route
      path="/admin/categories"
      element={<AdminCategories />}
      />
      <Route
      path="/admin/inventory"
      element={<AdminInventory />}
      />
      <Route
      path="/admin/orders"
      element={<AdminOrders />}
      />
      <Route
      path="/admin/payments"
      element={<AdminPayments />}
      />
      <Route
      path="/admin/users"
      element={<AdminUsers />}
      />
    </Routes>
  );
}

export default App;