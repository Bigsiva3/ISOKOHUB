import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { supabase } from "./supabase";

import ProtectedRoute from "./ProtectedRoute";
import Wishlist from "./Wishlist";
import Home from "./Home";
import AddProduct from "./AddProduct";
import ProductList from "./ProductList";
import ProductDetails from "./ProductDetails";
import EditProduct from "./EditProduct";
import Cart from "./Cart";
import Checkout from "./Checkout";
import AdminDashboard from "./AdminDashboard";
import MyOrders from "./MyOrders";
import OrderDetails from "./OrderDetails";
import Profile from "./Profile";

import Login from "./pages/Login";
import Register from "./pages/Register";

function App() {
  const [session, setSession] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
  }

  return (
    <BrowserRouter>

      <nav
        style={{
          padding: "15px",
          background: "#1f2937",
          display: "flex",
          gap: "20px",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <Link to="/" style={{ color: "white", textDecoration: "none" }}>
          🏠 Home
        </Link>

        <Link to="/products" style={{ color: "white", textDecoration: "none" }}>
          📦 Products
        </Link>

        <Link to="/add" style={{ color: "white", textDecoration: "none" }}>
          ➕ Add Product
        </Link>

        <Link to="/cart" style={{ color: "white", textDecoration: "none" }}>
          🛒 Cart
        </Link>

        <Link to="/my-orders" style={{ color: "white", textDecoration: "none" }}>
          📦 My Orders
        </Link>

        <Link to="/profile" style={{ color: "white", textDecoration: "none" }}>
          👤 My Profile
        </Link>
<Link to="/wishlist" style={{ color: "white", textDecoration: "none" }}>
  ❤️ Wishlist
</Link>
        <Link to="/checkout" style={{ color: "white", textDecoration: "none" }}>
          💳 Checkout
        </Link>

        <Link to="/admin" style={{ color: "white", textDecoration: "none" }}>
          📊 Admin
        </Link>

        {!session ? (
          <>
            <Link to="/login" style={{ color: "white", textDecoration: "none" }}>
              Login
            </Link>

            <Link to="/register" style={{ color: "white", textDecoration: "none" }}>
              Register
            </Link>
          </>
        ) : (
          <>
            <span style={{ color: "white", marginLeft: "auto" }}>
              {session.user.email}
            </span>

            <button
              onClick={handleLogout}
              style={{
                padding: "8px 15px",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              Logout
            </button>
          </>
        )}
      </nav>

      <Routes>

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/products"
          element={<ProductList />}
        />

        <Route
          path="/product/:id"
          element={<ProductDetails />}
        />

        <Route
          path="/cart"
          element={<Cart />}
        />

        <Route
          path="/checkout"
          element={
            <ProtectedRoute session={session}>
              <Checkout />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-orders"
          element={
            <ProtectedRoute session={session}>
              <MyOrders />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute session={session}>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
  path="/wishlist"
  element={
    <ProtectedRoute session={session}>
      <Wishlist />
    </ProtectedRoute>
  }
/>
        <Route
          path="/order/:id"
          element={
            <ProtectedRoute session={session}>
              <OrderDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/add"
          element={
            <ProtectedRoute session={session}>
              <AddProduct />
            </ProtectedRoute>
          }
        />

        <Route
          path="/edit/:id"
          element={
            <ProtectedRoute session={session}>
              <EditProduct />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={<AdminDashboard />}
        />

        <Route
          path="/admin/order/:id"
          element={<OrderDetails />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;