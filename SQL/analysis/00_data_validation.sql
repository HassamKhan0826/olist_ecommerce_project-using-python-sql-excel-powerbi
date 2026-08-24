SELECT 'customers' AS table_name,
    COUNT(*) AS row_count
FROM public.customers
UNION ALL
SELECT 'orders',
    COUNT(*)
FROM public.orders
UNION ALL
SELECT 'order_items',
    COUNT(*)
FROM public.order_items
UNION ALL
SELECT 'products',
    COUNT(*)
FROM public.products
UNION ALL
SELECT 'sellers',
    COUNT(*)
FROM public.sellers
UNION ALL
SELECT 'order_payments',
    COUNT(*)
FROM public.order_payments
UNION ALL
SELECT 'order_reviews',
    COUNT(*)
FROM public.order_reviews
UNION ALL
SELECT 'geolocation',
    COUNT(*)
FROM public.geolocation
UNION ALL
SELECT 'product_category_translation',
    COUNT(*)
FROM public.product_category_translation
ORDER BY table_name;