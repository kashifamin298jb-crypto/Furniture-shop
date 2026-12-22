import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-primary text-white mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <h3 className="font-heading text-2xl mb-4">
              Furniture<span className="text-accent">Shop</span>
            </h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Premium furniture for your dream home. Quality craftsmanship since 2020.
            </p>
            <div className="flex gap-4 mt-4">
              <a href="#" className="text-gray-400 hover:text-accent transition">📘</a>
              <a href="#" className="text-gray-400 hover:text-accent transition">📷</a>
              <a href="#" className="text-gray-400 hover:text-accent transition">🐦</a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading text-lg mb-4 text-accent">Quick Links</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/" className="hover:text-accent transition">Home</Link></li>
              <li><Link to="/shop" className="hover:text-accent transition">Shop</Link></li>
              <li><Link to="/bridal-sets" className="hover:text-accent transition">Bridal Sets</Link></li>
              <li><Link to="/about" className="hover:text-accent transition">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-accent transition">Contact</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="font-heading text-lg mb-4 text-accent">Customer Service</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="#" className="hover:text-accent transition">Shipping Info</a></li>
              <li><a href="#" className="hover:text-accent transition">Returns</a></li>
              <li><a href="#" className="hover:text-accent transition">FAQs</a></li>
              <li><a href="#" className="hover:text-accent transition">Track Order</a></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-heading text-lg mb-4 text-accent">Newsletter</h4>
            <p className="text-sm text-gray-400 mb-3">
              Get 10% off your first order.
            </p>
            <form className="flex" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Your email"
                className="flex-1 px-3 py-2 rounded-l-lg text-primary text-sm focus:outline-none"
              />
              <button
                type="submit"
                className="bg-accent text-primary px-4 py-2 rounded-r-lg text-sm font-medium hover:bg-accent-light transition"
              >
                Join
              </button>
            </form>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-gray-700 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-400">
          <p>© 2026 FurnitureShop. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-accent transition">Privacy Policy</a>
            <a href="#" className="hover:text-accent transition">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
