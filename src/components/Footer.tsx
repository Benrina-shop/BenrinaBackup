import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t bg-muted/50 mt-auto">
      <div className="container py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="font-display text-xl font-bold text-primary mb-3">StepStyle</h3>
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
          <p className="text-sm text-muted-foreground">
            Reach us on WhatsApp for quick support and order inquiries.
          </p>
        </div>
      </div>
      <div className="border-t py-4 text-center text-xs text-muted-foreground flex items-center justify-center gap-4">
        <span>© {new Date().getFullYear()} StepStyle. All rights reserved.</span>
        <Link to="/admin/login" className="hover:text-primary transition-colors">Admin</Link>
      </div>
    </footer>
  );
}
