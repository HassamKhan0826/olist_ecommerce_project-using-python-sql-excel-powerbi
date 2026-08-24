SELECT CASE
        WHEN order_delivered_customer_date <= order_estimated_delivery_date THEN 'On Time'
        WHEN order_delivered_customer_date > order_estimated_delivery_date THEN 'Late'
        ELSE 'Not Delivered'
    END AS delivery_status,
    COUNT(*) AS order_count
FROM public.orders
GROUP BY CASE
        WHEN order_delivered_customer_date <= order_estimated_delivery_date THEN 'On Time'
        WHEN order_delivered_customer_date > order_estimated_delivery_date THEN 'Late'
        ELSE 'Not Delivered'
    END
ORDER BY order_count DESC;
SELECT ROUND(
        AVG(
            EXTRACT(
                DAY
                FROM (
                        order_delivered_customer_date - order_estimated_delivery_date
                    )
            )
        ),
        2
    ) AS average_delay_days
FROM public.orders
WHERE order_delivered_customer_date > order_estimated_delivery_date;