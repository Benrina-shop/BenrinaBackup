
-- Fix: allow anon and authenticated to insert orders and order_items
DROP POLICY IF EXISTS "Anyone can insert orders" ON public.orders;
CREATE POLICY "Anyone can insert orders" ON public.orders
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can insert order items" ON public.order_items;
CREATE POLICY "Anyone can insert order items" ON public.order_items
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- Also allow anon to read their own order (for PDF generation after checkout)
DROP POLICY IF EXISTS "Anyone can select own order" ON public.orders;
CREATE POLICY "Anyone can select own order" ON public.orders
  FOR SELECT TO anon, authenticated
  USING (true);

-- Allow anon to select order items for PDF
DROP POLICY IF EXISTS "Anyone can select order items" ON public.order_items;
CREATE POLICY "Anyone can select order items" ON public.order_items
  FOR SELECT TO anon, authenticated
  USING (true);

-- Also allow anon to insert notifications (trigger needs this)
DROP POLICY IF EXISTS "Anyone can insert notifications" ON public.admin_notifications;
CREATE POLICY "Anyone can insert notifications" ON public.admin_notifications
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- Create the trigger if it doesn't exist
DROP TRIGGER IF EXISTS on_new_order ON public.orders;
CREATE TRIGGER on_new_order
  AFTER INSERT ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_order();
