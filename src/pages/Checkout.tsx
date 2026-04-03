import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useCart } from "@/lib/cart";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CheckCircle2, Loader2, Download } from "lucide-react";
import { generateOrderPdf } from "@/lib/generateOrderPdf";

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const orderDataRef = useRef<any>(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    whatsapp: "",
    address: "",
    notes: "",
  });

  if (items.length === 0 && !success) {
    navigate("/cart");
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.whatsapp.trim() || !form.address.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          customer_name: form.name.trim(),
          phone: form.phone.trim(),
          whatsapp: form.whatsapp.trim(),
          address: form.address.trim(),
          notes: form.notes.trim() || null,
          total,
        })
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItems = items.map((item) => ({
        order_id: order.id,
        product_id: item.productId,
        product_name: item.name,
        size: item.size,
        quantity: item.quantity,
        price: item.price,
      }));

      const { error: itemsError } = await supabase.from("order_items").insert(orderItems);
      if (itemsError) throw itemsError;

      orderDataRef.current = {
        orderId: order.id,
        customerName: form.name.trim(),
        phone: form.phone.trim(),
        whatsapp: form.whatsapp.trim(),
        address: form.address.trim(),
        notes: form.notes.trim() || null,
        items: items.map((i) => ({ name: i.name, size: i.size, quantity: i.quantity, price: i.price })),
        total,
        date: order.created_at,
      };

      clearCart();
      setSuccess(true);
    } catch (err) {
      console.error(err);
      toast.error("Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = () => {
    if (orderDataRef.current) {
      generateOrderPdf(orderDataRef.current);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <div className="container py-20 text-center flex-1">
          <CheckCircle2 className="mx-auto h-20 w-20 text-[hsl(var(--success))] mb-6" />
          <h1 className="font-display text-3xl font-bold mb-3">Order Placed Successfully!</h1>
          <p className="text-muted-foreground max-w-md mx-auto mb-8">
            Thank you for your order! Our team will contact you shortly on WhatsApp to confirm your order and arrange delivery.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="outline" size="lg" onClick={handleDownloadPdf}>
              <Download className="mr-2 h-4 w-4" />
              Download Receipt (PDF)
            </Button>
            <Button size="lg" onClick={() => navigate("/")}>Continue Shopping</Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="container py-8 flex-1">
        <h1 className="font-display text-3xl font-bold mb-8">Checkout</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
            <div className="rounded-xl border bg-card p-6 space-y-4">
              <h2 className="font-display text-xl font-bold">Delivery Information</h2>
              <div>
                <Label htmlFor="name">Full Name *</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Enter your full name" required maxLength={100} />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 234 567 8900" required maxLength={20} />
                </div>
                <div>
                  <Label htmlFor="whatsapp">WhatsApp Number *</Label>
                  <Input id="whatsapp" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} placeholder="+1 234 567 8900" required maxLength={20} />
                </div>
              </div>
              <div>
                <Label htmlFor="address">Delivery Address *</Label>
                <Textarea id="address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Full delivery address" required maxLength={500} rows={3} />
              </div>
              <div>
                <Label htmlFor="notes">Order Notes (Optional)</Label>
                <Textarea id="notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Any special instructions..." maxLength={500} rows={2} />
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full rounded-full py-6 text-base" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Place Order
            </Button>
          </form>

          <div className="rounded-xl border bg-card p-6 h-fit sticky top-24">
            <h2 className="font-display text-xl font-bold mb-4">Order Summary</h2>
            <div className="space-y-3 mb-6">
              {items.map((item) => (
                <div key={`${item.productId}-${item.size}`} className="flex justify-between text-sm">
                  <span>
                    {item.name} × {item.quantity}
                    <br />
                    <span className="text-muted-foreground text-xs">Size: {item.size}</span>
                  </span>
                  <span className="font-medium">LKR {(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="border-t pt-3 flex justify-between font-bold text-lg">
              <span>Total</span>
              <span className="text-primary">LKR {total.toFixed(2)}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              No online payment needed. We'll contact you to confirm and arrange delivery.
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
