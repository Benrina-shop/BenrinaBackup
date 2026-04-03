import jsPDF from "jspdf";

interface OrderPdfData {
  orderId: string;
  customerName: string;
  phone: string;
  whatsapp: string;
  address: string;
  notes: string | null;
  items: { name: string; size: string; quantity: number; price: number }[];
  total: number;
  date: string;
}

export function generateOrderPdf(data: OrderPdfData) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 20;

  // Header
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("BENRINA", pageWidth / 2, y, { align: "center" });
  y += 8;
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100);
  doc.text("Order Confirmation", pageWidth / 2, y, { align: "center" });
  y += 12;

  // Divider
  doc.setDrawColor(200);
  doc.line(20, y, pageWidth - 20, y);
  y += 10;

  // Order info
  doc.setTextColor(0);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("Order ID:", 20, y);
  doc.setFont("helvetica", "normal");
  doc.text(data.orderId.slice(0, 8).toUpperCase(), 55, y);

  doc.setFont("helvetica", "bold");
  doc.text("Date:", pageWidth / 2, y);
  doc.setFont("helvetica", "normal");
  doc.text(new Date(data.date).toLocaleString(), pageWidth / 2 + 20, y);
  y += 12;

  // Customer details section
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Customer Details", 20, y);
  y += 8;

  doc.setFontSize(10);
  const details = [
    ["Name", data.customerName],
    ["Phone", data.phone],
    ["WhatsApp", data.whatsapp],
    ["Address", data.address],
  ];
  if (data.notes) details.push(["Notes", data.notes]);

  details.forEach(([label, value]) => {
    doc.setFont("helvetica", "bold");
    doc.text(`${label}:`, 20, y);
    doc.setFont("helvetica", "normal");
    const lines = doc.splitTextToSize(value, pageWidth - 75);
    doc.text(lines, 55, y);
    y += lines.length * 5 + 3;
  });

  y += 5;

  // Items table
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Order Items", 20, y);
  y += 8;

  // Table header
  doc.setFillColor(240, 240, 240);
  doc.rect(20, y - 4, pageWidth - 40, 8, "F");
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("Item", 22, y);
  doc.text("Size", 100, y);
  doc.text("Qty", 125, y);
  doc.text("Price", 145, y);
  doc.text("Total", 170, y);
  y += 8;

  // Table rows
  doc.setFont("helvetica", "normal");
  data.items.forEach((item) => {
    const itemTotal = item.price * item.quantity;
    doc.text(item.name.substring(0, 35), 22, y);
    doc.text(item.size, 100, y);
    doc.text(String(item.quantity), 125, y);
     doc.text(`LKR ${item.price.toFixed(2)}`, 145, y);
     doc.text(`LKR ${itemTotal.toFixed(2)}`, 170, y);
    y += 7;
  });

  // Total
  y += 3;
  doc.line(20, y, pageWidth - 20, y);
  y += 8;
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text("Total:", 130, y);
  doc.text(`LKR ${data.total.toFixed(2)}`, 170, y);
  y += 15;

  // Footer note
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(120);
  doc.text(
    "Thank you for your order! Our team will contact you on WhatsApp to confirm and arrange delivery.",
    pageWidth / 2,
    y,
    { align: "center", maxWidth: pageWidth - 40 }
  );

  // Save
  doc.save(`BENRINA-Order-${data.orderId.slice(0, 8).toUpperCase()}.pdf`);
}
