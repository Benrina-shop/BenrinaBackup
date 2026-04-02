CREATE TABLE public.slider_images (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  image_url TEXT NOT NULL,
  title TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.slider_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active slider images" ON public.slider_images FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins can insert slider images" ON public.slider_images FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update slider images" ON public.slider_images FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete slider images" ON public.slider_images FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

INSERT INTO public.slider_images (image_url, title, sort_order) VALUES
('https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1920&q=80', 'Walk in Style', 0),
('https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=1920&q=80', 'Premium Sneakers Collection', 1),
('https://images.unsplash.com/photo-1549298916-b41d501d3772?w=1920&q=80', 'Step Into Comfort', 2);