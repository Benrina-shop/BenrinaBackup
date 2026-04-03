import { useSearchParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ProductCard from "@/components/ProductCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { useState, useMemo } from "react";
import { Search } from "lucide-react";

const defaultCategories = ["men", "women", "kids", "slippers", "sneakers"];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";
  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");

  const { data: products, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Dynamic categories from products
  const categories = (() => {
    const fromProducts = products?.map((p) => p.category) || [];
    const all = new Set([...defaultCategories, ...fromProducts]);
    return ["all", ...Array.from(all).sort()];
  })();

  const filtered = useMemo(() => {
    if (!products) return [];
    let result = products;
    if (category !== "all") result = result.filter((p) => p.category === category);
    if (search.trim()) {
      const s = search.toLowerCase();
      result = result.filter(
        (p) => p.name.toLowerCase().includes(s) || p.description?.toLowerCase().includes(s)
      );
    }
    if (sort === "price-low") result = [...result].sort((a, b) => Number(a.price) - Number(b.price));
    else if (sort === "price-high") result = [...result].sort((a, b) => Number(b.price) - Number(a.price));
    return result;
  }, [products, category, search, sort]);

  const handleCategoryChange = (val: string) => {
    setCategory(val);
    if (val === "all") searchParams.delete("category");
    else searchParams.set("category", val);
    setSearchParams(searchParams);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="container py-8 flex-1">
        <h1 className="font-display text-3xl font-bold mb-8">
          {category === "all" ? "All Products" : `${category.charAt(0).toUpperCase() + category.slice(1)}'s Collection`}
        </h1>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={category} onValueChange={handleCategoryChange}>
            <SelectTrigger className="w-full md:w-44">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((c) => (
                <SelectItem key={c} value={c}>
                  {c === "all" ? "All Categories" : c.charAt(0).toUpperCase() + c.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="w-full md:w-44">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="price-low">Price: Low to High</SelectItem>
              <SelectItem value="price-high">Price: High to Low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-square rounded-lg bg-muted" />
                <div className="mt-3 h-4 rounded bg-muted w-3/4" />
                <div className="mt-2 h-4 rounded bg-muted w-1/4" />
              </div>
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {filtered.map((p) => (
              <ProductCard
                key={p.id}
                id={p.id}
                name={p.name}
                price={Number(p.price)}
                image={p.images?.[0] || ""}
                category={p.category}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">No products found.</p>
            <Link to="/products">
              <Button variant="link" className="mt-2">Clear filters</Button>
            </Link>
          </div>
        )}
      </div>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
