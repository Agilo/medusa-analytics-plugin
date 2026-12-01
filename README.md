<p align="center">
  <a href="https://www.medusajs.com">
    <img alt="Medusa logo" src="https://user-images.githubusercontent.com/59018053/229103726-e5b529a3-9b3f-4970-8a1f-c6af37f087bf.svg">
  </a>
</p>
<h1 align="center">
  Medusa Analytics Plugin
</h1>

<p align="center">
  Get actionable insights into your store's performance and make data-driven decisions right from the Medusa Admin dashboard.
</p>

## Overview

The Medusa Analytics Plugin is a lightweight analytics extension for the Medusa Admin dashboard. It provides store admins with a clear view of sales and product performance using focused KPIs, charts, and tables, all accessible directly within the Medusa Admin panel.

✅ Compatible with Medusa v2.11.0 and above

### Requirements

- **Medusa v2.11.0+** - This plugin requires Medusa v2.11.0 or later due to its dependency on the [Caching Module](https://docs.medusajs.com/resources/infrastructure-modules/caching), which was introduced in that version.

## Features

- **Date Range Picker** with presets: This Month, Last Month, Last 3 Months, Custom Range. Selected dates are interpreted as UTC calendar days across all analytics.
- **Tabbed Interface**: Switch between Orders, Products, Customers, and Returns analytics
- **Charts & KPIs**:
  - **Orders Tab**:
    - Total Orders (KPI)
    - Total Sales (KPI)
    - Orders Over Time (Line Chart)
    - Sales Over Time (Line Chart)
    - Top Regions by Sales (Bar Chart)
    - Order Status Breakdown (Pie Chart)
  - **Products Tab**:
    - Top-Selling Products by variant (Stacked Bar Chart)
    - Out-of-Stock Variants (Table)
    - Low Stock Variants (Table)
  - **Customers Tab**:
    - Total, new, and returning customer KPIs
    - New vs. Returning Customers (Chart)
    - Top Customers by Sales (Table)
  - **Returns Tab**:
    - Total Returns, Return Rate, and Returned Value KPIs
    - Returns Over Time (Line Chart)
    - Return Reasons (Bar Chart)
    - Most-Returned Products (Table)

### How returns are counted

- Confirmed returns include requested, received, and partially received returns. Open and canceled returns are excluded. Returns associated with exchanges and claims are included.
- Total Returns, Returned Value, Returns Over Time, and Return Reasons use the return creation date. Returned Value is shown per currency without conversion.
- Return Rate and Most-Returned Products use orders placed in the selected period, excluding draft and canceled orders. The rate counts orders with at least one return; returned products are grouped by variant and ranked by returned quantity.
- Recent order periods can show lower return rates because those orders have had less time to be returned.

### Widgets

The plugin also injects analytics widgets directly into existing admin list pages, so you can view key metrics without leaving your current context:

- **Orders Widget** — appears at the top of the Orders list page (`order.list.before` zone):
  - Total Sales (KPI)
  - Total Orders (KPI)
  - Average Order Value (KPI)

- **Products Widget** — appears at the top of the Products list page (`product.list.before` zone):
  - Top-Selling Products (Bar Chart)
  - Low Stock Variants (Bar Chart)
  - Least-Selling Products (Bar Chart)

- **Customers Widget** — appears at the top of the Customers list page (`customer.list.before` zone):
  - New vs. Returning Customers (Chart)
  - Top Customer Groups by Sales (Chart)
  - Average Sales per Customer (Chart)

Each widget includes its own interval selector (This Month, Last Month, Last 3 Months, Custom Range) for quick filtering.

## Screenshots

GitHub switches each image to match the viewer’s color scheme.

### Orders analytics

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/analytics-orders-plugin-dark.png"><img src="docs/screenshots/analytics-orders-plugin-light.png" alt="Orders analytics"></picture>

### Products analytics

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/analytics-products-plugin-dark.png"><img src="docs/screenshots/analytics-products-plugin-light.png" alt="Products analytics"></picture>

### Customers analytics

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/analytics-customers-plugin-dark.png"><img src="docs/screenshots/analytics-customers-plugin-light.png" alt="Customers analytics"></picture>

### Returns analytics

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/analytics-returns-plugin-dark.png"><img src="docs/screenshots/analytics-returns-plugin-light.png" alt="Returns analytics"></picture>

### Orders widgets

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/widget-orders-plugin-dark.png"><img src="docs/screenshots/widget-orders-plugin-light.png" alt="Orders widgets"></picture>

### Products widgets

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/widget-products-plugin-dark.png"><img src="docs/screenshots/widget-products-plugin-light.png" alt="Products widgets"></picture>

### Customers widgets

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/widget-customers-plugin-dark.png"><img src="docs/screenshots/widget-customers-plugin-light.png" alt="Customers widgets"></picture>

## Getting Started

1. **Install the plugin** in your Medusa project:
   ```bash
   yarn add @agilo/medusa-analytics-plugin
   ```
2. **Add the plugin** to your Medusa backend configuration. In `medusa-config.ts`, add the following to the `plugins` array:

   ```js
   plugins: [
     {
       resolve: '@agilo/medusa-analytics-plugin',
       options: {},
     },
     // ...other plugins
   ],
   ```

3. **Install dependencies:**
   ```bash
   yarn
   ```
4. **Start your Medusa server:**
   ```bash
   yarn dev
   ```
5. **Access the Analytics page** from the Medusa Admin dashboard.

## Contributing

We welcome contributions and feedback.
To get involved, [open an issue](https://github.com/Agilo/medusa-analytics-plugin/issues) or [submit a pull request](https://github.com/Agilo/medusa-analytics-plugin/pulls) on [GitHub →](https://github.com/Agilo/medusa-analytics-plugin)
