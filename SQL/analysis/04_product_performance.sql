SELECT COALESCE(
        pct.product_category_name_english,
        p.product_category_name,
        'Unknown'
    ) AS product_category,
    ROUND(SUM(oi.price), 2) AS revenue,
    COUNT(DISTINCT oi.order_id) AS orders,
    ROUND(AVG(oi.freight_value), 2) AS avg_freight,
    ROUND(AVG(r.review_score), 2) AS avg_review_score
FROM public.order_items AS oi
    JOIN public.products AS p ON oi.product_id = p.product_id
    LEFT JOIN public.product_category_translation AS pct ON p.product_category_name = pct.product_category_name
    LEFT JOIN public.order_reviews AS r ON oi.order_id = r.order_id
GROUP BY COALESCE(
        pct.product_category_name_english,
        p.product_category_name,
        'Unknown'
    )
ORDER BY revenue DESC
LIMIT 15;