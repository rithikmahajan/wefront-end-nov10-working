import { Route, BrowserRouter as Router, Routes } from "react-router";
import { Toaster } from 'react-hot-toast';
import Home from "./pages/Home";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Login from "./pages/Auth/Login";
import LoginPhone from "./pages/Auth/LoginPhone";
import Signup from "./pages/Auth/Signup";
import SignupPhone from "./pages/Auth/SignupPhone";
import VerifyOtp from "./pages/Auth/VerifyOtp";
import ForgotPassword from "./pages/ForgotPassword";
import NewPassword from "./pages/Auth/NewPassword";
import PasswordChanged from "./pages/Auth/PasswordChanged";
import VerifyEmail from "./pages/Auth/VerifyEmail";
import AcceptTermsAndConditions from "./pages/Auth/AcceptTermsAndConditions";
import PickPreference from "./pages/Auth/PickPreference";
import ProductList from "./pages/ProductList";
import Browse from "./pages/Browse";
import Wishlist from "./pages/Wishlist";
import Search from "./pages/Search";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Tryon from "./pages/Tryon";
import Order from "./pages/Order";
import TrackOrder from "./pages/TrackOrder";
import ReturnExchangeOrder from "./pages/ReturnExchangeOrder";
import ReturnOrder from "./pages/ReturnOrder";
import ProductReview from "./pages/ProductReview";
import Help from "./pages/Help";
import Support from "./pages/Support";
import Feedback from "./pages/Feedback";
import Profile from "./pages/Profile";
import Address from "./pages/Address";
import OrderConfirmation from "./pages/OrderConfirmation";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import SizeChart from "./pages/sizechart";
import ShippingAndDelivery from "./pages/ShippingAndDelivery";
import useCartWishlistSync from "./hooks/useCartWishlistSync";


const App = () => {
  // Sync cart and wishlist counts from backend on app mount
  useCartWishlistSync({
    fetchOnMount: true,
    refetchInterval: null // Set to 60000 for 1-minute auto-refresh if needed
  });

  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <Toaster 
          position="top-center"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#4ade80',
                secondary: '#fff',
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
        <Header  />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/login-phone" element={<LoginPhone />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/signup-phone" element={<SignupPhone />} />
            <Route path="/verify-otp" element={<VerifyOtp />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/new-password" element={<NewPassword />} />
            <Route path="/password-changed" element={<PasswordChanged />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/accept-tnc" element={<AcceptTermsAndConditions />} />
            <Route path="/pick-preference" element={<PickPreference />} />
            <Route path="/products" element={<ProductList />} />
            <Route path="/browse/:type" element={<Browse />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/search" element={<Search />} />
            <Route path="/products/:productId" element={<ProductDetail />} />
            <Route path="/size-chart/:productId" element={<SizeChart />} />
            <Route path="/try-on" element={<Tryon />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/order" element={<Order />} />
            <Route path="/orders" element={<Order />} />
            <Route path="/order-confirmation" element={<OrderConfirmation />} />
            <Route path="/track-order" element={<TrackOrder />} />
            <Route path="/return-exchange-order" element={<ReturnExchangeOrder />} />
            <Route path="/return-order" element={<ReturnOrder />} />
            <Route path="/review" element={<ProductReview />} />
            <Route path="/product-review/:productId" element={<ProductReview />} />
            <Route path="/help" element={<Help />} />
            <Route path="/support" element={<Support />} />
            <Route path="/feedback" element={<Feedback />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/address" element={<Address />} />
            <Route path="/about-us" element={<AboutUs />} />
            <Route path="/contact-us" element={<ContactUs />} />
            <Route path="/faq" element={<Help />} />
            <Route path="/shipping-and-delivery" element={<ShippingAndDelivery />} />

            {/* <Route path="*" element={<PageNotFound />} /> */}
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
};

export default App;