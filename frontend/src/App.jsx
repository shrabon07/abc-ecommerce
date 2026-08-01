import { Outlet, Route, Routes } from "react-router-dom";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Cart from "./pages/shop/Cart";
import Checkout from "./pages/shop/Checkout";
import Contact from "./pages/shop/Contact";
import Home from "./pages/shop/Home";
import Login from "./pages/shop/Login";
import NewsDetail from "./pages/shop/NewsDetail";
import NewsList from "./pages/shop/NewsList";
import OrderDetail from "./pages/shop/OrderDetail";
import Orders from "./pages/shop/Orders";
import ProductDetail from "./pages/shop/ProductDetail";
import Register from "./pages/shop/Register";
import Shop from "./pages/shop/Shop";
import TrackOrder from "./pages/shop/TrackOrder";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminLogin from "./pages/admin/AdminLogin";
import Dashboard from "./pages/admin/Dashboard";
import Pos from "./pages/admin/Pos";
import AdminOrders from "./pages/admin/Orders";
import AdminOrderDetail from "./pages/admin/OrderDetail";
import Products from "./pages/admin/Products";
import Stock from "./pages/admin/Stock";
import Customers from "./pages/admin/Customers";
import Suppliers from "./pages/admin/Suppliers";
import Employees from "./pages/admin/Employees";
import Salaries from "./pages/admin/Salaries";
import Expenses from "./pages/admin/Expenses";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route
        path="/admin/login"
        element={
          <div className="min-h-screen">
            <AdminLogin />
          </div>
        }
      />
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute role="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="pos" element={<Pos />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="orders/:id" element={<AdminOrderDetail />} />
        <Route path="products" element={<Products />} />
        <Route path="stock" element={<Stock />} />
        <Route path="customers" element={<Customers />} />
        <Route path="suppliers" element={<Suppliers />} />
        <Route path="employees" element={<Employees />} />
        <Route path="salaries" element={<Salaries />} />
        <Route path="expenses" element={<Expenses />} />
      </Route>

      <Route
        element={
          <>
            <Navbar />
            <main className="flex-1">
              <Outlet />
            </main>
            <Footer />
          </>
        }
      >
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="shop/:id" element={<ProductDetail />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="track" element={<TrackOrder />} />
        <Route path="news" element={<NewsList />} />
        <Route path="news/:id" element={<NewsDetail />} />
        <Route path="contact" element={<Contact />} />
        <Route
          path="orders"
          element={
            <ProtectedRoute role="customer">
              <Orders />
            </ProtectedRoute>
          }
        />
        <Route
          path="orders/:id"
          element={
            <ProtectedRoute role="customer">
              <OrderDetail />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
