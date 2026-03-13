import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#2C2C2C] text-white">
      <div className="max-w-7xl mx-auto px-8 lg:px-16 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* About Section */}
          <div>
            <h3 className="text-2xl font-bold mb-4">The Residency</h3>
            <p className="text-[#D4C5B0] leading-relaxed">
              Experience luxurious living in a serene environment designed for comfort and elegance.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4 uppercase tracking-widest">Quick Links</h4>
            <div className="space-y-2">
              <Link to="/" className="block text-[#D4C5B0] hover:text-[#C5A065] transition-colors">
                Home
              </Link>
              <Link to="/gallery" className="block text-[#D4C5B0] hover:text-[#C5A065] transition-colors">
                Gallery
              </Link>
              <Link to="/reviews" className="block text-[#D4C5B0] hover:text-[#C5A065] transition-colors">
                Reviews
              </Link>
              <Link to="/nearby" className="block text-[#D4C5B0] hover:text-[#C5A065] transition-colors">
                Nearby
              </Link>
              <Link to="/about" className="block text-[#D4C5B0] hover:text-[#C5A065] transition-colors">
                About
              </Link>
            </div>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-semibold mb-4 uppercase tracking-widest">Contact</h4>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#C5A065] flex-shrink-0 mt-0.5" />
                <span className="text-[#D4C5B0]">
                  123 Luxury Lane, Premium City, PC 12345
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-[#C5A065] flex-shrink-0" />
                <span className="text-[#D4C5B0]">+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-[#C5A065] flex-shrink-0" />
                <span className="text-[#D4C5B0]">info@theresidency.com</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#4A4A4A] text-center">
          <p className="text-[#D4C5B0] text-sm">
            &copy; {new Date().getFullYear()} The Residency. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;