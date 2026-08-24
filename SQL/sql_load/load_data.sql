-- ============================================================
-- OLIST E-COMMERCE PROJECT
-- LOAD RAW CSV DATA INTO POSTGRESQL
-- ============================================================
-- ============================================================
COPY public.customers
FROM 'H:/Projects/olist_ecommerce_project/sql/raw_csv_files/olist_customers_dataset.csv' DELIMITER ',' CSV HEADER;
COPY public.products
FROM 'H:/Projects/olist_ecommerce_project/sql/raw_csv_files/olist_products_dataset.csv' DELIMITER ',' CSV HEADER;
COPY public.sellers
FROM 'H:/Projects/olist_ecommerce_project/sql/raw_csv_files/olist_sellers_dataset.csv' DELIMITER ',' CSV HEADER;
COPY public.product_category_translation
FROM 'H:/Projects/olist_ecommerce_project/sql/raw_csv_files/product_category_name_translation.csv' DELIMITER ',' CSV HEADER;
COPY public.orders
FROM 'H:/Projects/olist_ecommerce_project/sql/raw_csv_files/olist_orders_dataset.csv' DELIMITER ',' CSV HEADER;
COPY public.order_items
FROM 'H:/Projects/olist_ecommerce_project/sql/raw_csv_files/olist_order_items_dataset.csv' DELIMITER ',' CSV HEADER;
COPY public.order_payments
FROM 'H:/Projects/olist_ecommerce_project/sql/raw_csv_files/olist_order_payments_dataset.csv' DELIMITER ',' CSV HEADER;
ALTER TABLE public.order_reviews DROP CONSTRAINT order_reviews_pkey;
ALTER TABLE public.order_reviews
ADD COLUMN review_record_id BIGINT GENERATED ALWAYS AS IDENTITY;
ALTER TABLE public.order_reviews
ADD CONSTRAINT order_reviews_pkey PRIMARY KEY (review_record_id);
COPY public.geolocation
FROM 'H:/Projects/olist_ecommerce_project/sql/raw_csv_files/olist_geolocation_dataset.csv' DELIMITER ',' CSV HEADER;
ALTER TABLE public.order_reviews DROP CONSTRAINT order_reviews_order_id_fkey;
COPY public.order_reviews (
    review_id,
    order_id,
    review_score,
    review_comment_title,
    review_comment_message,
    review_creation_date,
    review_answer_timestamp
)
FROM 'H:/Projects/olist_ecommerce_project/sql/raw_csv_files/olist_order_reviews_dataset.csv' DELIMITER ',' CSV HEADER;