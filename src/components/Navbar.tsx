import { Link } from "react-router-dom";
import { ShoppingCart, Search, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { useState } from "react";
import logo from "@/assets/benrina-logo.jpeg";

export default function Navbar() {
  const { itemCount } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="BENRINA" className="h-10 w-10 rounded-full object-cover" />
          <span className="font-display text-2xl font-bold text-primary">BENRINA</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link to="/" className="text-foreground/80 hover:text-primary transition-colors">Home</Link>
          <Link to="/products" className="text-foreground/80 hover:text-primary transition-colors">Shop</Link>
          <Link to="/products?category=men" className="text-foreground/80 hover:text-primary transition-colors">Men</Link>
          <Link to="/products?category=women" className="text-foreground/80 hover:text-primary transition-colors">Women</Link>
          <Link to="/products?category=kids" className="text-foreground/80 hover:text-primary transition-colors">Kids</Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/products">
            <Button variant="ghost" size="icon"><Search className="h-5 w-5" /></Button>
          </Link>
          <Link to="/cart" className="relative">
            <Button variant="ghost" size="icon">
              <ShoppingCart className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                  {itemCount}
                </span>
              )}
            </Button>
          </Link>
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="md:hidden border-t bg-background p-4 flex flex-col gap-3 animate-fade-in">
          <Link to="/" onClick={() => setMobileOpen(false)} className="text-foreground/80 hover:text-primary transition-colors py-2">Home</Link>
          <Link to="/products" onClick={() => setMobileOpen(false)} className="text-foreground/80 hover:text-primary transition-colors py-2">Shop</Link>
          <Link to="/products?category=men" onClick={() => setMobileOpen(false)} className="text-foreground/80 hover:text-primary transition-colors py-2">Men</Link>
          <Link to="/products?category=women" onClick={() => setMobileOpen(false)} className="text-foreground/80 hover:text-primary transition-colors py-2">Women</Link>
          <Link to="/products?category=kids" onClick={() => setMobileOpen(false)} className="text-foreground/80 hover:text-primary transition-colors py-2">Kids</Link>
        </nav>
      )}
    </header>
  );
}
