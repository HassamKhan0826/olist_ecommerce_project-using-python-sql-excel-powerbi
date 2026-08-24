WITH customer_revenue AS (
    SELECT c.customer_unique_id,
        ROUND(SUM(oi.price), 2) AS revenue
    FROM public.customers AS c
        JOIN public.orders AS o ON c.customer_id = o.customer_id
        JOIN public.order_items AS oi ON o.order_id = oi.order_id
    WHERE o.order_status = 'delivered'
    GROUP BY c.customer_unique_id
)
SELECT customer_unique_id,
    revenue,
    RANK() OVER (
        ORDER BY revenue DESC
    ) AS revenue_rank,
    ROUND(
        revenue * 100.0 / SUM(revenue) OVER (),
        2
    ) AS revenue_percentage,
    ROUND(
        SUM(revenue) OVER (
            ORDER BY revenue DESC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
        ) * 100.0 / SUM(revenue) OVER (),
        2
    ) AS cumulative_revenue_percentage
FROM customer_revenue
ORDER BY revenue DESC
LIMIT 20;
/*
 1. Customer: 0a0a92112bd4c708ca5fde585afa872 - Revenue: 13,440.00 | Rank: 1 | Revenue %: 0.10% | Cumulative %: 0.10%
 2. Customer: da122df9eeddfedc1dc1f5349a1a690c - Revenue: 7,388.00 | Rank: 2 | Revenue %: 0.06% | Cumulative %: 0.16%
 3. Customer: 763cb81c96c8a0229c42c9fc6f662b93 - Revenue: 7,160.00 | Rank: 3 | Revenue %: 0.05% | Cumulative %: 0.21%
 4. Customer: dc4802a71eae9be1dd28f5d788ceb526 - Revenue: 6,735.00 | Rank: 4 | Revenue %: 0.05% | Cumulative %: 0.26%
 5. Customer: 459bef486812aa25204be022145caa62 - Revenue: 6,729.00 | Rank: 5 | Revenue %: 0.05% | Cumulative %: 0.31%
 6. Customer: ff4159b92c40ebe40454e3e67c35ed6 - Revenue: 6,499.00 | Rank: 6 | Revenue %: 0.05% | Cumulative %: 0.36%
 7. Customer: 4007669dec559734d6f53e029e360987 - Revenue: 5,934.60 | Rank: 7 | Revenue %: 0.04% | Cumulative %: 0.41%
 8. Customer: eebb5dda148d3893cdaf5b5ca3040ccb - Revenue: 4,690.00 | Rank: 8 | Revenue %: 0.04% | Cumulative %: 0.44%
 9. Customer: 48e1ac109decbb87765a3ead6854098 - Revenue: 4,590.00 | Rank: 9 | Revenue %: 0.03% | Cumulative %: 0.48%
 10. Customer: a229eba70ec1c2abef51f04987deb7a5 - Revenue: 4,400.00 | Rank: 10 | Revenue %: 0.03% | Cumulative %: 0.51%
 11. Customer: edde2314c6c30e864a128ac95d6b2112 - Revenue: 4,399.87 | Rank: 11 | Revenue %: 0.03% | Cumulative %: 0.54%
 12. Customer: fa562ef24d41361e476e748681810e1e - Revenue: 4,099.99 | Rank: 12 | Revenue %: 0.03% | Cumulative %: 0.58%
 13. Customer: c8460e4251689ba205045f3ea17884a1 - Revenue: 4,080.00 | Rank: 13 | Revenue %: 0.03% | Cumulative %: 0.61%
 14. Customer: ca27f3dac28fb1063faadd424c9d95fa - Revenue: 4,059.00 | Rank: 14 | Revenue %: 0.03% | Cumulative %: 0.64%
 15. Customer: 011875f0176909c5cf0b14a9138bb691 - Revenue: 3,999.90 | Rank: 15 | Revenue %: 0.03% | Cumulative %: 0.67%
 16. Customer: edf81e1f3070b9dac83ec83dacdb9bc - Revenue: 3,999.00 | Rank: 16 | Revenue %: 0.03% | Cumulative %: 0.70%
 17. Customer: 5e713be0853d8986528d7869a0811d... - Revenue: 3,980.00 | Rank: 17 | Revenue %: 0.03% | Cumulative %: 0.73%
 18. Customer: f0767ae738c3d90e7b737d7b8b8bb4d1 - Revenue: 3,930.00 | Rank: 18 | Revenue %: 0.03% | Cumulative %: 0.76%
 19. Customer: 58483a1c055dfb600f57c5b867174542 - Revenue: 3,899.00 | Rank: 19 | Revenue %: 0.03% | Cumulative %: 0.79%
 20. Customer: 3fec1a051777762f79472253113d568a - Revenue: 3,700.00 | Rank: 20 | Revenue %: 0.03% | Cumulative %: 0.81%
 */