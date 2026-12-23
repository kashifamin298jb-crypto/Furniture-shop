import AdminReturns from "./pages/admin/AdminReturns";
import HelpPage from "./pages/help/HelpPage";
import { helpLinks } from "./pages/help/links";
import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import About from "./pages/About";
import BridalSets from "./pages/BridalSets";
import Contact from "./pages/Contact";
import OrderSuccess from "./pages/OrderSuccess";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ProductDetail from "./pages/ProductDetail";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import AdminOrders from "./pages/admin/AdminOrders";
import Toast from "./components/Toast";
import CartDrawer from "./components/CartDrawer";
import Assistant from "./components/Assistant";
import Footer from "./components/Footer";

function App() {
  return (
    <AuthProvider>
      <Navbar />
      <Toast />
      <CartDrawer />
      <Routes>
        {helpLinks.map(([slug]) => <Route key={slug} path={"/"+slug} element={<HelpPage slug={slug} />} />)}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/about" element={<About />} />
        <Route path="/bridal-sets" element={<BridalSets />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/order-success" element={<OrderSuccess />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
       <Route path="/checkout" element={<Checkout />} />
        <Route
          path="/my-orders"
          element={
            <ProtectedRoute>
              <MyOrders />
            </ProtectedRoute>
          }
        />
        <Route path="/admin/returns" element={<ProtectedRoute adminOnly><AdminReturns/></ProtectedRoute>} />
        <Route
          path="/admin/orders"
          element={
            <ProtectedRoute adminOnly>
              <AdminOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
      <Assistant />
      <Footer />
    </AuthProvider>
  );
}

export default App;