WITH customer_orders AS (
    SELECT c.customer_unique_id,
        o.order_id,
        o.order_purchase_timestamp,
        ROW_NUMBER() OVER (
            PARTITION BY c.customer_unique_id
            ORDER BY o.order_purchase_timestamp
        ) AS purchase_number,
        LAG(o.order_purchase_timestamp) OVER (
            PARTITION BY c.customer_unique_id
            ORDER BY o.order_purchase_timestamp
        ) AS previous_purchase_date
    FROM public.customers AS c
        JOIN public.orders AS o ON c.customer_id = o.customer_id
    WHERE o.order_status = 'delivered'
)
SELECT purchase_number,
    COUNT(*) AS orders,
    ROUND(
        AVG(
            EXTRACT(
                DAY
                FROM (
                        order_purchase_timestamp - previous_purchase_date
                    )
            )
        ),
        2
    ) AS avg_days_since_previous_purchase
FROM customer_orders
WHERE purchase_number >= 2
GROUP BY purchase_number
ORDER BY purchase_number;