import { Facebook, Instagram, Mail } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-nav px-4 py-4 md:px-16 lg:px-28 mt-auto">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* About */}
        <div>
          <h2 className="text-lg font-bold text-title mb-4">About Us</h2>
          <p className="text-primary text-sm leading-relaxed">
            Deserunt id laboris mollit dolor ullamco non. Cillum aute esse labore
            exercitation amet fugiat elit duis anim veniam quis ex.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h2 className="text-lg font-bold text-title mb-4">Quick Links</h2>
          <ul className="text-primary space-y-2">
            <li>
              <Link to="/" className="hover:text-title transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link to="/course-list" className="hover:text-title transition-colors">
                Course
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-title transition-colors">
                Contact
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h2 className="text-lg font-bold text-title mb-4">Contact</h2>
          <ul className="text-primary flex flex-col space-y-3">
            <li>
              <a href="#" className="flex items-center gap-2 hover:text-title transition-colors">
                Instagram <Instagram size={18} />
              </a>
            </li>
            <li>
              <a href="#" className="flex items-center gap-2 hover:text-title transition-colors">
                Facebook <Facebook size={18} />
              </a>
            </li>
            <li>
              <a href="#" className="flex items-center gap-2 hover:text-title transition-colors">
                Gmail <Mail size={18} />
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-title pt-4 text-center mt-4 text-sm text-primary">
        <p>Copyright ©2024 Bright. All Rights Reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
