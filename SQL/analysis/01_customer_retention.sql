WITH customer_orders AS (
    SELECT c.customer_unique_id,
        COUNT(DISTINCT o.order_id) AS number_of_orders
    FROM public.customers AS c
        JOIN public.orders AS o ON c.customer_id = o.customer_id
    WHERE o.order_status = 'delivered'
    GROUP BY c.customer_unique_id
)
SELECT CASE
        WHEN number_of_orders = 1 THEN 'One-time customer'
        WHEN number_of_orders >= 2 THEN 'Repeat customer'
    END AS customer_type,
    COUNT(*) AS customer_count
FROM customer_orders
GROUP BY CASE
        WHEN number_of_orders = 1 THEN 'One-time customer'
        WHEN number_of_orders >= 2 THEN 'Repeat customer'
    END
ORDER BY customer_count DESC;