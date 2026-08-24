SELECT CASE
        WHEN EXTRACT(
            DAY
            FROM (
                    o.order_delivered_customer_date - o.order_purchase_timestamp
                )
        ) <= 10 THEN '0-10 days'
        WHEN EXTRACT(
            DAY
            FROM (
                    o.order_delivered_customer_date - o.order_purchase_timestamp
                )
        ) <= 20 THEN '11-20 days'
        WHEN EXTRACT(
            DAY
            FROM (
                    o.order_delivered_customer_date - o.order_purchase_timestamp
                )
        ) <= 30 THEN '21-30 days'
        ELSE '30+ days'
    END AS delivery_group,
    COUNT(DISTINCT o.order_id) AS order_count,
    ROUND(AVG(r.review_score), 2) AS average_review_score
FROM public.orders AS o
    JOIN public.order_reviews AS r ON o.order_id = r.order_id
WHERE o.order_status = 'delivered'
    AND o.order_delivered_customer_date IS NOT NULL
GROUP BY CASE
        WHEN EXTRACT(
            DAY
            FROM (
                    o.order_delivered_customer_date - o.order_purchase_timestamp
                )
        ) <= 10 THEN '0-10 days'
        WHEN EXTRACT(
            DAY
            FROM (
                    o.order_delivered_customer_date - o.order_purchase_timestamp
                )
        ) <= 20 THEN '11-20 days'
        WHEN EXTRACT(
            DAY
            FROM (
                    o.order_delivered_customer_date - o.order_purchase_timestamp
                )
        ) <= 30 THEN '21-30 days'
        ELSE '30+ days'
    END
ORDER BY delivery_group;