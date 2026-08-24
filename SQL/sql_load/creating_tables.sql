-- ============================================================
-- OLIST E-COMMERCE PROJECT
-- CREATE DATABASE TABLES
-- ============================================================
-- Make sure we are working inside the olist_ecommerce database
-- before executing this script.
-- ============================================================
-- 1. CUSTOMERS TABLE
-- ============================================================
CREATE TABLE public.customers (
    customer_id VARCHAR(50) PRIMARY KEY,
    customer_unique_id VARCHAR(50),
    customer_zip_code_prefix INT,
    customer_city TEXT,
    customer_state VARCHAR(2)
);
-- ============================================================
-- 2. ORDERS TABLE
-- ============================================================
CREATE TABLE public.orders (
    order_id VARCHAR(50) PRIMARY KEY,
    customer_id VARCHAR(50),
    order_status VARCHAR(30),
    order_purchase_timestamp TIMESTAMP,
    order_approved_at TIMESTAMP,
    order_delivered_carrier_date TIMESTAMP,
    order_delivered_customer_date TIMESTAMP,
    order_estimated_delivery_date TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES public.customers (customer_id)
);
-- ============================================================
-- 3. PRODUCTS TABLE
-- ============================================================
CREATE TABLE public.products (
    product_id VARCHAR(50) PRIMARY KEY,
    product_category_name VARCHAR(100),
    product_name_lenght INT,
    product_description_lenght INT,
    product_photos_qty INT,
    product_weight_g NUMERIC,
    product_length_cm NUMERIC,
    product_height_cm NUMERIC,
    product_width_cm NUMERIC
);
-- ============================================================
-- 4. SELLERS TABLE
-- ============================================================
CREATE TABLE public.sellers (
    seller_id VARCHAR(50) PRIMARY KEY,
    seller_zip_code_prefix INT,
    seller_city TEXT,
    seller_state VARCHAR(2)
);
-- ============================================================
-- 5. ORDER ITEMS TABLE
-- ============================================================
CREATE TABLE public.order_items (
    order_id VARCHAR(50),
    order_item_id INT,
    product_id VARCHAR(50),
    seller_id VARCHAR(50),
    shipping_limit_date TIMESTAMP,
    price NUMERIC(12, 2),
    freight_value NUMERIC(12, 2),
    PRIMARY KEY (order_id, order_item_id),
    FOREIGN KEY (order_id) REFERENCES public.orders (order_id),
    FOREIGN KEY (product_id) REFERENCES public.products (product_id),
    FOREIGN KEY (seller_id) REFERENCES public.sellers (seller_id)
);
-- ============================================================
-- 6. ORDER PAYMENTS TABLE
-- ============================================================
CREATE TABLE public.order_payments (
    order_id VARCHAR(50),
    payment_sequential INT,
    payment_type VARCHAR(30),
    payment_installments INT,
    payment_value NUMERIC(12, 2),
    PRIMARY KEY (order_id, payment_sequential),
    FOREIGN KEY (order_id) REFERENCES public.orders (order_id)
);
-- ============================================================
-- 7. ORDER REVIEWS TABLE
-- ============================================================
CREATE TABLE public.order_reviews (
    review_id VARCHAR(50) PRIMARY KEY,
    order_id VARCHAR(50),
    review_score INT,
    review_comment_title TEXT,
    review_comment_message TEXT,
    review_creation_date TIMESTAMP,
    review_answer_timestamp TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES public.orders (order_id)
);
-- ============================================================
-- 8. GEOLOCATION TABLE
-- ============================================================
CREATE TABLE public.geolocation (
    geolocation_zip_code_prefix INT,
    geolocation_lat NUMERIC,
    geolocation_lng NUMERIC,
    geolocation_city TEXT,
    geolocation_state VARCHAR(2)
);
-- ============================================================
-- 9. PRODUCT CATEGORY TRANSLATION TABLE
-- ============================================================
CREATE TABLE public.product_category_translation (
    product_category_name VARCHAR(100) PRIMARY KEY,
    product_category_name_english VARCHAR(100)
);
-- ============================================================
-- TABLE OWNERSHIP
-- ============================================================
ALTER TABLE public.customers OWNER TO postgres;
ALTER TABLE public.orders OWNER TO postgres;
ALTER TABLE public.products OWNER TO postgres;
ALTER TABLE public.sellers OWNER TO postgres;
ALTER TABLE public.order_items OWNER TO postgres;
ALTER TABLE public.order_payments OWNER TO postgres;
ALTER TABLE public.order_reviews OWNER TO postgres;
ALTER TABLE public.geolocation OWNER TO postgres;
ALTER TABLE public.product_category_translation OWNER TO postgres;
-- ============================================================
-- INDEXES ON FOREIGN KEY COLUMNS
-- ============================================================
CREATE INDEX idx_orders_customer_id ON public.orders (customer_id);
CREATE INDEX idx_order_items_product_id ON public.order_items (product_id);
CREATE INDEX idx_order_items_seller_id ON public.order_items (seller_id);
CREATE INDEX idx_order_payments_order_id ON public.order_payments (order_id);
CREATE INDEX idx_order_reviews_order_id ON public.order_reviews (order_id);
CREATE INDEX idx_geolocation_zip_code ON public.geolocation (geolocation_zip_code_prefix);