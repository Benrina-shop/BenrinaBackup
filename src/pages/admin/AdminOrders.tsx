import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/AdminLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Eye, MessageCircle, Search, Trash2, Phone } from "lucide-react";

const statuses = ["pending", "confirmed", "shipped", "completed", "cancelled"];

const statusColor: Record<string, string> = {
  pending: "bg-warning text-warning-foreground",
  confirmed: "bg-info text-info-foreground",
  shipped: "bg-primary text-primary-foreground",
  completed: "bg-success text-success-foreground",
  cancelled: "bg-destructive text-destructive-foreground",
};

export default function AdminOrders() {
  const queryClient = useQueryClient();
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const { data: orders, isLoading } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: orderItems } = useQuery({
    queryKey: ["order-items", selectedOrder?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("order_items")
        .select("*")
        .eq("order_id", selectedOrder.id);
      if (error) throw error;
      return data;
    },
    enabled: !!selectedOrder,
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("orders").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      toast.success("Order status updated!");
    },
  });

  const deleteOrder = useMutation({
    mutationFn: async (id: string) => {
      // Delete items first, then order
      await supabase.from("order_items").delete().eq("order_id", id);
      await supabase.from("admin_notifications").delete().eq("order_id", id);
      const { error } = await supabase.from("orders").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      setSelectedOrder(null);
      toast.success("Order deleted!");
    },
  });

  const filtered = orders?.filter((o) => {
    const matchesStatus = filter === "all" || o.status === filter;
    const matchesSearch = o.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      o.phone.includes(search) ||
      o.id.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  }) || [];

  const formatWhatsAppNumber = (num: string) => {
    let digits = num.replace(/[^0-9]/g, "");
    // Sri Lankan numbers: convert local format (07x) to international (947x)
    if (digits.startsWith("0")) {
      digits = "94" + digits.slice(1);
    }
    // If number doesn't start with country code, assume Sri Lanka
    if (!digits.startsWith("94") && digits.length <= 10) {
      digits = "94" + digits;
    }
    return digits;
  };

  const getWhatsAppLink = (order: any) => {
    const items = orderItems?.map((i) => `${i.product_name} (Size: ${i.size}) x${i.quantity}`).join("\n") || "";
    const msg = encodeURIComponent(
      `Hi ${order.customer_name}! 👋\n\nThank you for your order at BENRINA!\n\n📦 Order Details:\n${items}\n\n💰 Total: LKR ${Number(order.total).toFixed(2)}\n📍 Delivery: ${order.address}\n\nWe'd like to confirm your order. Please reply to proceed!`
    );
    return `https://api.whatsapp.com/send?phone=${formatWhatsAppNumber(order.whatsapp)}&text=${msg}`;
  };

  const openWhatsAppChat = (order: any) => {
    const url = getWhatsAppLink(order);

    if (window.top && window.top !== window) {
      window.top.location.href = url;
      return;
    }

    const popup = window.open(url, "_blank", "noopener,noreferrer");
    if (!popup) {
      window.location.href = url;
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <h1 className="font-display text-3xl font-bold">Orders</h1>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, phone, ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 w-60"
            />
          </div>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Orders</SelectItem>
              {statuses.map((s) => (
                <SelectItem key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="text-sm text-muted-foreground mb-4">
        Showing {filtered.length} of {orders?.length || 0} orders
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />)}
        </div>
      ) : filtered.length > 0 ? (
        <div className="rounded-xl border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-3 font-medium">Customer</th>
                  <th className="text-left p-3 font-medium">Total</th>
                  <th className="text-left p-3 font-medium">Status</th>
                  <th className="text-left p-3 font-medium">Date</th>
                  <th className="text-left p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => (
                  <tr key={order.id} className="border-t hover:bg-muted/30 transition-colors">
                    <td className="p-3">
                      <p className="font-medium">{order.customer_name}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Phone className="h-3 w-3" /> {order.phone}
                      </p>
                    </td>
                    <td className="p-3 font-bold">LKR {Number(order.total).toFixed(2)}</td>
                    <td className="p-3">
                      <Select
                        value={order.status}
                        onValueChange={(val) => updateStatus.mutate({ id: order.id, status: val })}
                      >
                        <SelectTrigger className="w-32 h-8">
                          <Badge className={statusColor[order.status]}>{order.status}</Badge>
                        </SelectTrigger>
                        <SelectContent>
                          {statuses.map((s) => (
                            <SelectItem key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="p-3 text-muted-foreground">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-3">
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => setSelectedOrder(order)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          onClick={() => {
                            if (confirm("Delete this order permanently?")) deleteOrder.mutate(order.id);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <p className="text-center text-muted-foreground py-12">No orders found.</p>
      )}

      {/* Order Details Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Order Details</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="text-xs text-muted-foreground">ID: {selectedOrder.id}</div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Customer</p>
                  <p className="font-medium">{selectedOrder.customer_name}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Phone</p>
                  <p className="font-medium">{selectedOrder.phone}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">WhatsApp</p>
                  <p className="font-medium">{selectedOrder.whatsapp}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <Badge className={statusColor[selectedOrder.status]}>{selectedOrder.status}</Badge>
                </div>
                <div className="col-span-2">
                  <p className="text-muted-foreground">Address</p>
                  <p className="font-medium">{selectedOrder.address}</p>
                </div>
                {selectedOrder.notes && (
                  <div className="col-span-2">
                    <p className="text-muted-foreground">Notes</p>
                    <p className="font-medium">{selectedOrder.notes}</p>
                  </div>
                )}
                <div>
                  <p className="text-muted-foreground">Date</p>
                  <p className="font-medium">{new Date(selectedOrder.created_at).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Total</p>
                  <p className="font-bold text-primary text-lg">LKR {Number(selectedOrder.total).toFixed(2)}</p>
                </div>
              </div>

              {/* Items */}
              <div>
                <p className="font-medium mb-2">Items</p>
                {orderItems ? (
                  <div className="space-y-2">
                    {orderItems.map((item) => (
                      <div key={item.id} className="flex justify-between p-2 rounded bg-muted/50 text-sm">
                        <span>{item.product_name} (Size: {item.size}) × {item.quantity}</span>
                        <span className="font-medium">LKR {(Number(item.price) * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Loading items...</p>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button
                  type="button"
                  className="flex-1 bg-success text-success-foreground hover:bg-success/90"
                  onClick={() => window.open(getWhatsAppLink(selectedOrder), "_blank", "noopener,noreferrer")}
                >
                  <MessageCircle className="mr-2 h-4 w-4" />
                  WhatsApp
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    if (confirm("Delete this order permanently?")) deleteOrder.mutate(selectedOrder.id);
                  }}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
