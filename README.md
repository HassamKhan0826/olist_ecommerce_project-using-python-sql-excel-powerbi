# 🛒 Olist E-Commerce Business Analytics
### End-to-End Business Data Analyst Portfolio Project | Python → SQL → Excel → Interactive Dashboard

<p align="center">

  <a href="https://hassamkhan0826.github.io/olist_ecommerce_project-using-python-sql-excel-powerbi/">
    <img src="https://img.shields.io/badge/🚀%20Live%20Dashboard-Open%20Dashboard-2F75B5?style=for-the-badge">
  </a>

  <img src="https://img.shields.io/badge/Python-EDA%20%26%20Analysis-3776AB?style=for-the-badge&logo=python&logoColor=white">

  <img src="https://img.shields.io/badge/PostgreSQL-SQL%20Analysis-336791?style=for-the-badge&logo=postgresql&logoColor=white">

  <img src="https://img.shields.io/badge/Microsoft%20Excel-Business%20Analysis-217346?style=for-the-badge&logo=microsoftexcel&logoColor=white">

  <img src="https://img.shields.io/badge/Power%20BI-Dashboard-F2C811?style=for-the-badge&logo=powerbi&logoColor=black">

</p>

---

## 🚀 Live Interactive Dashboard

### 👉 [Open the Live Olist E-Commerce Dashboard](https://hassamkhan0826.github.io/olist_ecommerce_project-using-python-sql-excel-powerbi/)

The dashboard provides an interactive business view of:

- Revenue and order performance
- Customer behavior
- Repeat vs. one-time customers
- Payment methods
- Delivery performance
- Delivery delays by state
- Review-score relationships
- Seller performance
- Product and category performance
- Geographic performance
- Monthly business trends

The dashboard is deployed using GitHub Pages and runs client-side using JavaScript and prepared analytical data.

---

# 📌 Project Overview

This project is an end-to-end analysis of the **Olist Brazilian E-Commerce dataset**, designed as a realistic Business/Data Analyst project rather than a single-tool visualization exercise.

The project follows the complete analytical workflow:

```text
Raw Olist Data
      ↓
Data Understanding & Cleaning
      ↓
Python EDA
      ↓
Business Question Development
      ↓
PostgreSQL Data Modeling & SQL Analysis
      ↓
Excel Business Analysis
      ↓
Interactive Business Dashboard
      ↓
Business Insights & Recommendations

The objective was to move from raw transactional data to actionable business insights across:

Sales performance
Customer behavior
Product performance
Delivery operations
Customer satisfaction
Seller performance
Geographic performance
Revenue concentration
Repeat purchasing behavior
🎯 Business Problem

Olist operates as a Brazilian e-commerce marketplace connecting customers with sellers.

From a business analytics perspective, management needs to understand:

How are sales performing, where is revenue coming from, what drives customer satisfaction, where are operational problems occurring, and which customers/products/sellers require attention?

The analysis therefore focuses on four major business areas:

💰 Commercial Performance
How are orders and revenue changing over time?
Which product categories generate the most revenue?
Which states contribute the most business?
How concentrated is revenue across categories?
👥 Customer Behavior
How many unique customers are there?
How frequently do customers purchase?
What proportion of orders come from repeat customers?
Which states have the strongest customer activity?
🚚 Operations & Logistics
How long does an order take to reach the customer?
What percentage of delivered orders are late?
Which states have the greatest delivery problems?
Does delivery performance affect customer satisfaction?
⭐ Customer Satisfaction
How does delivery time relate to review scores?
Do faster deliveries receive better reviews?
Where do operational problems translate into customer dissatisfaction?
📊 Dataset

The project uses the publicly available Olist Brazilian E-Commerce dataset.

The dataset contains multiple relational tables covering:

Orders
Customers
Order Items
Products
Sellers
Payments
Reviews
Product category translations

The project treats the dataset as a relational business database rather than as one flat spreadsheet.

This was important because different tables have different grains.

For example:

Customers
   │
   └── 1 → Many ── Orders
                       │
                       └── 1 → Many ── Order Items
                                             │
                                             ├── Products
                                             │
                                             └── Sellers

This relational structure was preserved during the SQL phase and considered again during the Excel/Data Model phase.

🧰 Tools & Technologies
Tool	Purpose
Python	Data preparation, EDA, statistical exploration and visualization
Pandas	Data manipulation and transformation
NumPy	Numerical analysis
Matplotlib	Visualization
Seaborn	Statistical visualization
Jupyter Notebook	Reproducible analysis
PostgreSQL	Relational data storage and SQL analysis
DBeaver / VS Code	SQL development
Microsoft Excel 365	Business analysis, formulas, lookups and reporting
XLOOKUP	Modern Excel table enrichment
PivotTables	Interactive aggregation and analysis
Power Pivot	Relational Data Model / advanced Excel analysis
Power BI	Business intelligence and dashboarding
JavaScript	Interactive web dashboard
GitHub	Version control and project documentation
GitHub Pages	Dashboard deployment
🧭 Project Methodology
Phase 1 — Python: Data Understanding & Exploratory Data Analysis

The first stage focused on understanding the raw Olist data before attempting business analysis.

Key activities
Loaded the raw datasets
Inspected table structures
Checked data types
Investigated missing values
Identified duplicate records
Converted date columns to datetime
Created analytical delivery metrics
Examined order status
Investigated delivery distributions
Studied review-score behavior
Explored customer geography
Analyzed product/category performance
Delivery Analysis

A key derived metric was:

delivery_days
=
actual_delivery_date
-
purchase_date

This allowed delivery performance to be analyzed quantitatively rather than simply using order status.

The analysis showed:

Mean delivery time ≈ 12 days
Median delivery time ≈ 10 days
Maximum observed delivery time ≈ 209 days

This highlighted a major operational issue:

Overall order fulfillment can appear healthy while a meaningful subset of customers experiences very long delivery times.

📦 Order Fulfillment Analysis

The analysis showed that approximately:

97% of orders were delivered

However, delivery completion alone did not tell the full story.

A significant number of delivered orders were still late.

This led to an important business distinction:

Delivered ≠ On-Time

Therefore, the analysis separated:

Delivered orders
Late deliveries
On-time deliveries
Delivery duration

This provides a more useful operational KPI framework.

⭐ Delivery Time vs. Customer Satisfaction

One of the most important analytical questions was:

Does delivery speed influence customer satisfaction?

Orders were grouped by review score and delivery duration.

The median delivery duration showed a clear pattern:

Review Score	Median Delivery Days
1 ⭐	~19 days
2 ⭐	Higher than high-rated orders
3 ⭐	Intermediate
4 ⭐	Lower
5 ⭐	~10 days

The relationship indicates that:

Faster delivery is associated with higher customer review scores.

This is an association, not proof of causation, but it provides a strong operational signal.

Business implication

Delivery performance should not be treated purely as a logistics KPI.

It is also a customer-experience KPI.

🧮 Phase 2 — PostgreSQL SQL Analysis

After understanding the data in Python, the project moved into PostgreSQL to perform relational business analysis.

The SQL phase focused on transforming raw tables into meaningful business questions.

SQL techniques used
SELECT
WHERE
GROUP BY
HAVING
ORDER BY
CASE
JOINs
INNER JOIN
LEFT JOIN
Aggregations
CTEs
Subqueries
Window functions
Conditional aggregation
Date functions
Customer-level analysis
Product-level analysis
Seller-level analysis

The SQL analysis is organized inside:

SQL/
├── analysis/
│   ├── 00_data_validation.sql
│   ├── 01_customer_retention.sql
│   ├── 02_delivery_performance.sql
│   ├── 03_delivery_customer_satisfaction.sql
│   ├── 04_product_performance.sql
│   ├── 05_seller_performance.sql
│   ├── 06_geographic_performance.sql
│   ├── 07_revenue_concentration.sql
│   └── 08_customer_purchase_behavior.sql
│
├── raw_csv_files/
└── sql_load/
👥 Customer Retention & Purchase Behavior

Customer behavior was analyzed at the customer_unique_id level rather than simply counting customer records.

This distinction is important because the same customer can place multiple orders.

The analysis therefore investigated:

Unique customers
Number of orders per customer
One-time customers
Repeat customers
Purchase frequency
Repeat purchase behavior
Business question

Is Olist generating repeat customer behavior or primarily one-time transactions?

This provides a foundation for future:

Customer segmentation
Retention analysis
RFM analysis
Customer lifetime value
Targeted marketing
💰 Product & Category Performance

Product-level analysis examined:

Units sold
Revenue
Average product price
Freight
Category performance
Category revenue concentration

The analysis showed that revenue is not distributed evenly across all product categories.

This creates an important management question:

Should Olist allocate equal commercial attention to every category?

The answer is likely no.

High-performing categories can receive:

More inventory attention
Better merchandising
Cross-selling opportunities
Targeted campaigns
Seller acquisition focus

while weaker categories require investigation before additional investment.

🌎 Geographic Performance

Customer-state analysis was performed to identify geographic differences in:

Order volume
Revenue
Average order value
Review scores
Delivery performance

The analysis showed that business activity is concentrated in major Brazilian markets while operational performance can vary substantially between states.

This creates opportunities for:

Regional marketing
Logistics optimization
Seller allocation
Delivery-network improvement
Customer-experience initiatives
🚚 Delivery & Operations Analysis

Delivery performance was analyzed using:

Delivery days
Late-delivery flags
Delivery status
State-level performance
Monthly trends
Review scores

A particularly important business finding was:

Delivery performance varies geographically and has a measurable relationship with customer satisfaction.

Therefore, Olist should not evaluate logistics only on national averages.

Regional operational KPIs are necessary.

🏪 Seller Performance

Seller-level analysis examined:

Seller revenue
Order volume
Average review score
Delivery performance
Average delivery time

This allows sellers to be evaluated across both:

Commercial Performance
        +
Operational Performance

A seller generating high revenue but consistently poor delivery performance may represent a different business risk from a low-volume seller with excellent operational performance.

This creates a foundation for seller segmentation and performance management.

📊 Phase 3 — Microsoft Excel Business Analysis

Excel was used as the business analyst reporting and validation layer.

The objective was not simply to reproduce Python and SQL.

Instead, the Excel phase focused on learning how an analyst can transform relational data into a flexible business reporting workflow.

Excel techniques explored
Excel Tables
Structured references
XLOOKUP
SUM
AVERAGE
IF
IFERROR
COUNTIF
COUNTIFS
SUMIF
SUMIFS
AVERAGEIF
AVERAGEIFS
UNIQUE
FILTER
SORT / SORTBY
Dynamic-array formulas
PivotTables
PivotCharts
Power Query
Power Pivot
Data Model concepts
Example: XLOOKUP

Customer state was brought into the order analysis using:

=XLOOKUP(
    customer_id,
    Customers[customer_id],
    Customers[customer_state]
)

This demonstrates how a Business/Data Analyst can enrich a reporting table without manually copying values between datasets.

🧠 Why Excel Was Important

The Excel phase established an important principle:

The same business question can be solved differently depending on the analytical tool.

For example:

Python
→ EDA + statistical exploration

SQL
→ relational analysis + reusable queries

Excel
→ business reporting + formulas + interactive analysis

Power BI
→ data model + DAX + interactive business intelligence

This makes the project demonstrate tool versatility rather than dependence on a single platform.

📊 Interactive Business Dashboard

The final web dashboard provides an interactive management layer over the completed analysis.

Dashboard Sections
1. Executive Overview

Provides high-level business KPIs including:

Revenue
Orders
Customers
Average Order Value
Average Delivery Time
Review Score
Revenue trends
Order trends
2. Order & Customer Behavior

Analyzes:

Order volume over time
Repeat-order share
Unique customers
Average orders per customer
Payment methods
Order status
Repeat vs. one-time customers
Orders by customer state
3. Delivery & Operations

Focuses on:

Average delivery days
On-time rate
Late-delivery rate
Approval time
Late delivery by state
Delivery-time distribution
Review score by delivery time
Delivery trends
4. Seller Performance

Provides:

Active sellers
Average revenue per seller
Average seller review
Top sellers by revenue
Bottom sellers by revenue
Seller-level operational metrics

Seller comparisons consider sellers with sufficient order volume where appropriate to avoid overinterpreting very small samples.

5. Product & Category Performance

Includes:

Active categories
Top category
Average freight ratio
Top categories by revenue
Revenue share by category
Category-level performance tables
🔍 Key Business Findings
1. Delivery completion is high, but delivery reliability requires deeper analysis

Approximately 97% of orders were delivered, but a substantial portion of delivered orders experienced delays.

Therefore:

Delivery completion should not be used as the only logistics KPI.

2. Faster delivery is associated with better customer satisfaction

The median delivery duration falls from approximately 19 days for 1-star reviews to approximately 10 days for 5-star reviews.

This suggests that delivery experience is closely connected to customer satisfaction.

3. Delivery performance varies geographically

State-level analysis reveals significant differences in delivery performance.

This indicates that national averages can hide regional operational problems.

4. Revenue is concentrated across product categories

Some categories contribute disproportionately to overall revenue.

This suggests that category strategy should consider:

Revenue contribution
Volume
Freight
Customer satisfaction
Growth potential

rather than treating all categories equally.

5. Customer behavior is dominated by purchase frequency differences

The distinction between one-time and repeat customers provides an important foundation for retention analysis.

Customers should therefore be analyzed by behavior rather than only by demographic/geographic attributes.

6. Seller performance should be evaluated using multiple dimensions

Revenue alone is insufficient.

A stronger seller-performance framework combines:

Revenue
+
Orders
+
Review Score
+
Delivery Time
+
Late Delivery Rate

This provides a more balanced view of seller quality.

💡 Business Recommendations
🚚 1. Prioritize regional logistics optimization

Identify states with consistently high delivery times or late-delivery rates.

Investigate:

Carrier performance
Seller location
Customer location
Freight costs
Delivery routes
Regional fulfillment capacity
⭐ 2. Treat delivery as a customer-experience KPI

Because faster delivery is associated with higher review scores, delivery improvements should be connected to customer-experience objectives.

Possible actions:

Improve delivery estimates
Prioritize high-risk routes
Monitor late-order alerts
Improve seller dispatch performance
🛍️ 3. Focus commercial resources on high-value categories

Use category revenue concentration to prioritize:

Inventory
Promotions
Seller acquisition
Merchandising
Cross-selling
👥 4. Develop customer retention programs

Separate:

One-time Customers
        vs.
Repeat Customers

Then investigate why customers do or do not return.

Potential future strategies include:

Personalized campaigns
Category recommendations
Loyalty incentives
Re-engagement campaigns
RFM segmentation
🏪 5. Establish seller performance monitoring

Create a seller scorecard combining:

Revenue
Order volume
Delivery reliability
Customer reviews

High-revenue but low-service sellers should receive targeted operational attention.

📈 KPI Framework

The project uses the following core KPI categories.

Commercial
KPI	Purpose
Revenue	Measure commercial value
Orders	Measure transaction volume
Average Order Value	Measure order economics
Revenue by Category	Identify commercial concentration
Revenue by State	Identify geographic contribution
Customer
KPI	Purpose
Unique Customers	Measure customer base
Repeat Customer Rate	Measure retention
Average Review Score	Measure customer satisfaction
Orders per Customer	Measure purchasing frequency
Operations
KPI	Purpose
Delivered Orders	Measure fulfillment
On-Time Rate	Measure delivery reliability
Late Delivery Rate	Identify operational problems
Average Delivery Days	Measure fulfillment speed
Approval Time	Measure order-processing efficiency
Seller
KPI	Purpose
Active Sellers	Measure seller ecosystem
Revenue per Seller	Measure seller contribution
Seller Review Score	Measure seller/customer experience
Seller Delivery Time	Measure operational performance
📁 Repository Structure
olist_ecommerce_project-using-python-sql-excel-powerbi/
│
├── Dashboard/
│   └── ready to use/
│       ├── index.html
│       ├── app.js
│       └── dashboard_data.js
│
├── Excel/
│   ├── cleaned-final_excel/
│   └── raw_csv's/
│
├── Notebooks/
│   ├── 01_data_understanding.ipynb
│   └── ...
│
├── SQL/
│   ├── analysis/
│   │   ├── 00_data_validation.sql
│   │   ├── 01_customer_retention.sql
│   │   ├── 02_delivery_performance.sql
│   │   ├── 03_delivery_customer_satisfaction.sql
│   │   ├── 04_product_performance.sql
│   │   ├── 05_seller_performance.sql
│   │   ├── 06_geographic_performance.sql
│   │   ├── 07_revenue_concentration.sql
│   │   └── 08_customer_purchase_behavior.sql
│   │
│   ├── raw_csv_files/
│   └── sql_load/
│
├── Reports/
│
└── README.md
🔄 End-to-End Analytical Workflow

The project follows this workflow:

                 RAW DATA
                    │
                    ▼
          ┌───────────────────┐
          │ Python / Pandas   │
          │ Data Cleaning     │
          │ EDA              │
          │ Visualization    │
          └─────────┬─────────┘
                    │
                    ▼
          ┌───────────────────┐
          │   PostgreSQL      │
          │ Relational Model  │
          │ JOINs             │
          │ CTEs              │
          │ Window Functions  │
          │ Business Queries  │
          └─────────┬─────────┘
                    │
                    ▼
          ┌───────────────────┐
          │ Microsoft Excel   │
          │ XLOOKUP            │
          │ Formulas           │
          │ PivotTables        │
          │ Power Query        │
          │ Power Pivot        │
          └─────────┬─────────┘
                    │
                    ▼
          ┌───────────────────┐
          │ Business Dashboard │
          │ Interactive KPIs   │
          │ Trends             │
          │ Operations         │
          │ Customers         │
          │ Sellers            │
          │ Products          │
          └───────────────────┘
🧪 Data Quality & Analytical Considerations

Several data-quality considerations were addressed throughout the project.

Missing Values

Missing values were inspected during the Python data-understanding phase and considered when calculating analytical metrics.

Duplicate Records

Duplicate behavior was investigated carefully, especially after multi-table joins.

This was important because:

Joining an order-level table with an order-item-level table naturally creates multiple rows for orders containing multiple items.

Therefore, order-level metrics must be calculated at the correct grain.

Grain Awareness

The project explicitly distinguishes between:

Customer Grain
Order Grain
Order Item Grain
Product Grain
Seller Grain

This prevents incorrect aggregations and double counting.

⚠️ Limitations

This project uses a historical public dataset rather than live Olist production data.

Therefore:

Results represent the dataset period rather than current Olist performance.
Correlation between delivery speed and review score should not be interpreted as proof of causation.
Some operational metrics depend on the completeness of the available timestamps.
Seller and category conclusions should consider order volume before making decisions.
The analysis is descriptive and diagnostic rather than a production forecasting system.
🚀 Future Improvements

The project can be extended with:

Customer Analytics
RFM segmentation
Customer Lifetime Value
Cohort retention analysis
Customer churn modeling
Operations
Delivery-delay prediction
Seller risk scoring
Logistics cost optimization
SLA monitoring
Advanced Analytics
Predictive sales forecasting
Customer churn prediction
Product recommendation systems
Customer segmentation using clustering
Business Intelligence
Power BI semantic model
DAX measures
Drill-through pages
What-if analysis
Automated refresh
Executive KPI alerts
🎓 Skills Demonstrated

This project demonstrates practical experience with:

Data Analysis
Exploratory Data Analysis
Data cleaning
Data validation
Statistical reasoning
KPI development
Business-question formulation
Python
Pandas
NumPy
Matplotlib
Seaborn
Jupyter Notebook
Data transformation
Analytical feature engineering
SQL
PostgreSQL
Relational data modeling
Multi-table JOINs
Aggregations
CTEs
Subqueries
Window functions
Conditional logic
Business analysis queries
Excel
Microsoft 365
XLOOKUP
SUMIFS
COUNTIFS
AVERAGEIFS
IF / IFERROR
UNIQUE
FILTER
SORT / SORTBY
Excel Tables
PivotTables
PivotCharts
Power Query
Power Pivot
Data Model concepts
Business Intelligence
KPI design
Interactive dashboards
Business storytelling
Trend analysis
Geographic analysis
Customer analytics
Operational analytics
Seller performance analysis
Product/category analysis
Deployment
Git
GitHub
GitHub Pages
HTML
CSS
JavaScript
📌 Project Outcome

The main objective of this project was not simply to create charts.

It was to demonstrate the complete workflow of a Business/Data Analyst:

Understand the data → validate it → analyze it → ask business questions → quantify the answers → communicate the findings → build a decision-support dashboard.

The project therefore combines technical analysis with business reasoning across multiple analytical tools.

🌐 Links
🔗 Live Dashboard

Open Interactive Dashboard

🔗 GitHub Repository

View Full Repository

👤 Author

Hassam Khan

Business / Data Analytics Portfolio Project

⭐ If you find this project useful

Feel free to explore the repository, review the SQL analysis, notebooks, Excel work, and interactive dashboard.
