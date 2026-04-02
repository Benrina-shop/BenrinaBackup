import { MessageCircle } from "lucide-react";

export default function WhatsAppButton() {
  const whatsappNumber = "94714264826";
  const message = encodeURIComponent("Hi! I'm interested in your shoes. Can you help me?");

  return (
    <a
      href={`https://wa.me/${whatsappNumber}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[hsl(142,70%,45%)] shadow-lg hover:scale-110 transition-transform"
      aria-label="Contact us on WhatsApp"
    >
      <MessageCircle className="h-7 w-7 text-primary-foreground" />
    </a>
  );
}
