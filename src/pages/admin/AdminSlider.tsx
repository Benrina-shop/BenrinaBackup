import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Trash2, Plus, ArrowUp, ArrowDown, Loader2 } from "lucide-react";

export default function AdminSlider() {
  const queryClient = useQueryClient();
  const [imageUrl, setImageUrl] = useState("");
  const [title, setTitle] = useState("");
  const [adding, setAdding] = useState(false);

  const { data: slides, isLoading } = useQuery({
    queryKey: ["admin-slider-images"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("slider_images")
        .select("*")
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin-slider-images"] });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl.trim()) return;
    setAdding(true);
    const maxOrder = slides?.length ? Math.max(...slides.map((s) => s.sort_order)) + 1 : 0;
    const { error } = await supabase.from("slider_images").insert({
      image_url: imageUrl.trim(),
      title: title.trim() || null,
      sort_order: maxOrder,
    });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Slide added");
      setImageUrl("");
      setTitle("");
      refresh();
    }
    setAdding(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this slide?")) return;
    const { error } = await supabase.from("slider_images").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Slide deleted");
      refresh();
    }
  };

  const toggleActive = async (id: string, current: boolean) => {
    const { error } = await supabase.from("slider_images").update({ is_active: !current }).eq("id", id);
    if (error) toast.error(error.message);
    else refresh();
  };

  const moveSlide = async (id: string, direction: "up" | "down") => {
    if (!slides) return;
    const idx = slides.findIndex((s) => s.id === id);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= slides.length) return;

    await Promise.all([
      supabase.from("slider_images").update({ sort_order: slides[swapIdx].sort_order }).eq("id", slides[idx].id),
      supabase.from("slider_images").update({ sort_order: slides[idx].sort_order }).eq("id", slides[swapIdx].id),
    ]);
    refresh();
  };

  return (
    <AdminLayout>
      <h1 className="font-display text-3xl font-bold mb-8">Hero Slider</h1>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Add New Slide</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1">
              <Label>Image URL</Label>
              <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." required />
            </div>
            <div className="flex-1">
              <Label>Title (optional)</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Slide title" />
            </div>
            <Button type="submit" disabled={adding}>
              {adding ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
              Add Slide
            </Button>
          </form>
        </CardContent>
      </Card>

      {isLoading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : (
        <div className="space-y-4">
          {slides?.map((slide, idx) => (
            <Card key={slide.id}>
              <CardContent className="flex items-center gap-4 p-4">
                <img src={slide.image_url} alt={slide.title || "Slide"} className="h-20 w-32 rounded object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{slide.title || "Untitled"}</p>
                  <p className="text-xs text-muted-foreground truncate">{slide.image_url}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={slide.is_active} onCheckedChange={() => toggleActive(slide.id, slide.is_active)} />
                  <Button variant="ghost" size="icon" onClick={() => moveSlide(slide.id, "up")} disabled={idx === 0}>
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => moveSlide(slide.id, "down")} disabled={idx === (slides?.length || 0) - 1}>
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button variant="destructive" size="icon" onClick={() => handleDelete(slide.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
