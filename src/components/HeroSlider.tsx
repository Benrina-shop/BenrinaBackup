import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export default function HeroSlider() {
  const [current, setCurrent] = useState(0);

  const { data: slides } = useQuery({
    queryKey: ["slider-images"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("slider_images")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const count = slides?.length || 0;

  const next = useCallback(() => {
    if (count > 0) setCurrent((c) => (c + 1) % count);
  }, [count]);

  const prev = useCallback(() => {
    if (count > 0) setCurrent((c) => (c - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (count <= 1) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [next, count]);

  if (!slides || slides.length === 0) {
    return (
      <section className="relative overflow-hidden bg-muted min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <h1 className="font-display text-4xl md:text-6xl font-bold mb-6">BENRINA</h1>
          <p className="text-lg text-muted-foreground mb-8">Premium Footwear Collection</p>
          <Link to="/products">
            <Button size="lg" className="rounded-full px-8 py-6">Shop Now</Button>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden">
      <div className="relative min-h-[70vh]">
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-700 ${
              i === current ? "opacity-100 z-10" : "opacity-0 z-0"
            }`}
          >
            <img
              src={slide.image_url}
              alt={slide.title || "Slide"}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-foreground/50" />
          </div>
        ))}

        <div className="container relative z-20 flex min-h-[70vh] flex-col items-center justify-center text-center py-20">
          <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-primary-foreground mb-6 animate-fade-in">
            {slides[current]?.title || "BENRINA"}
          </h1>
          <p className="text-lg md:text-xl text-primary-foreground/80 mb-8 max-w-2xl animate-fade-in">
            Discover our curated collection of premium shoes, sneakers & slippers for every occasion.
          </p>
          <Link to="/products">
            <Button size="lg" className="text-base px-8 py-6 rounded-full shadow-lg hover:scale-105 transition-transform">
              Shop Now
            </Button>
          </Link>
        </div>

        {count > 1 && (
          <>
            <button onClick={prev} className="absolute left-4 top-1/2 -translate-y-1/2 z-20 rounded-full bg-background/30 p-2 backdrop-blur hover:bg-background/60 transition-colors">
              <ChevronLeft className="h-6 w-6 text-primary-foreground" />
            </button>
            <button onClick={next} className="absolute right-4 top-1/2 -translate-y-1/2 z-20 rounded-full bg-background/30 p-2 backdrop-blur hover:bg-background/60 transition-colors">
              <ChevronRight className="h-6 w-6 text-primary-foreground" />
            </button>
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
              {slides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`h-2.5 rounded-full transition-all ${
                    i === current ? "w-8 bg-primary-foreground" : "w-2.5 bg-primary-foreground/50"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
