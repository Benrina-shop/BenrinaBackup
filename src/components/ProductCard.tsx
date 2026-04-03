import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";

interface ProductCardProps {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
}

export default function ProductCard({ id, name, price, image, category }: ProductCardProps) {
  return (
    <Link to={`/product/${id}`}>
      <Card className="group overflow-hidden border-0 shadow-sm hover:shadow-md transition-all duration-300">
        <div className="aspect-square overflow-hidden bg-muted">
          <img
            src={image || "/placeholder.svg"}
            alt={name}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>
        <CardContent className="p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1">
            {category}
          </p>
          <h3 className="font-display text-lg font-semibold leading-tight mb-2 group-hover:text-primary transition-colors">
            {name}
          </h3>
          <p className="text-lg font-bold text-primary">LKR {price.toFixed(2)}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
