import { Link } from "react-router-dom";
import { Facebook } from "lucide-react";
import logo from "@/assets/benrina-logo.jpeg";

export default function Footer() {
  return (
    <footer className="border-t bg-muted/50 mt-auto">
      <div className="container py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <img src={logo} alt="BENRINA" className="h-8 w-8 rounded-full object-cover" />
            <h3 className="font-display text-xl font-bold text-primary">BENRINA</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            Premium footwear for every step of your journey. Quality shoes, slippers & sneakers.
          </p>
        </div>
        <div>
          <h4 className="font-display text-lg font-semibold mb-3">Quick Links</h4>
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <Link to="/products" className="hover:text-primary transition-colors">Shop All</Link>
            <Link to="/products?category=men" className="hover:text-primary transition-colors">Men</Link>
            <Link to="/products?category=women" className="hover:text-primary transition-colors">Women</Link>
            <Link to="/products?category=slippers" className="hover:text-primary transition-colors">Slippers</Link>
          </div>
        </div>
        <div>
          <h4 className="font-display text-lg font-semibold mb-3">Contact</h4>
          <p className="text-sm text-muted-foreground mb-3">
            Reach us on WhatsApp for quick support and order inquiries.
          </p>
          <div className="flex items-center gap-3">
            <a
              href="https://wa.me/94714264826"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-primary transition-colors text-sm"
            >
              WhatsApp: 0714264826
            </a>
          </div>
          <div className="mt-3">
            <a
              href="https://www.facebook.com/share/1CP4Pm8en2/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-sm"
            >
              <Facebook className="h-4 w-4" /> Facebook
            </a>
          </div>
        </div>
      </div>
      <div className="border-t py-4 text-center text-xs text-muted-foreground flex items-center justify-center gap-4">
        <span>© {new Date().getFullYear()} StepStyle. All rights reserved.</span>
        <Link to="/admin/login" className="hover:text-primary transition-colors">Admin</Link>
      </div>
    </footer>
  );
}
