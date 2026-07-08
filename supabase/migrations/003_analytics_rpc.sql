-- ============================================================
-- Admin Analytics RPCs
-- ============================================================

-- Get best selling products
CREATE OR REPLACE FUNCTION get_best_selling_products(limit_count int DEFAULT 5)
RETURNS TABLE (
  product_name text,
  total_sold bigint
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    oi.product_name,
    SUM(oi.quantity)::bigint as total_sold
  FROM order_items oi
  JOIN orders o ON o.id = oi.order_id
  WHERE o.status = 'completed'
  GROUP BY oi.product_name
  ORDER BY total_sold DESC
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get sales by category
CREATE OR REPLACE FUNCTION get_sales_by_category()
RETURNS TABLE (
  category_name text,
  total_revenue numeric,
  order_count bigint
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.name as category_name,
    SUM(oi.price_at_purchase * oi.quantity) as total_revenue,
    COUNT(DISTINCT o.id)::bigint as order_count
  FROM categories c
  JOIN products p ON p.category_id = c.id
  JOIN order_items oi ON oi.product_id = p.id
  JOIN orders o ON o.id = oi.order_id
  WHERE o.status = 'completed'
  GROUP BY c.id, c.name
  ORDER BY total_revenue DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get product review stats
CREATE OR REPLACE FUNCTION get_product_review_stats(p_product_id uuid)
RETURNS TABLE (
  avg_rating numeric,
  review_count bigint
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ROUND(AVG(rating)::numeric, 1) as avg_rating,
    COUNT(*)::bigint as review_count
  FROM reviews
  WHERE product_id = p_product_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
