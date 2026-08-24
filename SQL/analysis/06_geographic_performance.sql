SELECT c.customer_state,
    COUNT(DISTINCT o.order_id) AS orders,
    ROUND(SUM(oi.price), 2) AS revenue,
    ROUND(
        AVG(
            EXTRACT(
                DAY
                FROM (
                        o.order_delivered_customer_date - o.order_estimated_delivery_date
                    )
            )
        ),
        2
    ) AS avg_delivery_variance_days,
    ROUND(AVG(r.review_score), 2) AS avg_review_score
FROM public.customers AS c
    JOIN public.orders AS o ON c.customer_id = o.customer_id
    JOIN public.order_items AS oi ON o.order_id = oi.order_id
    LEFT JOIN public.order_reviews AS r ON o.order_id = r.order_id
WHERE o.order_status = 'delivered'
GROUP BY c.customer_state
HAVING COUNT(DISTINCT o.order_id) >= 100
ORDER BY revenue DESC;