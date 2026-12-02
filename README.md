# Medusa Analytics Plugin

[![npm version](https://img.shields.io/npm/v/@agilo/medusa-analytics-plugin/latest?label=npm%20latest)](https://www.npmjs.com/package/@agilo/medusa-analytics-plugin)
[![npm license](https://img.shields.io/npm/l/@agilo/medusa-analytics-plugin)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)

Get actionable insights into your store's performance directly from Medusa Admin. Review sales, product variants, customer activity, and returns with date-filtered KPIs, charts, and tables, then track key metrics from the Orders, Products, and Customers pages.

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/analytics-orders-plugin-dark.png"><img src="docs/screenshots/analytics-orders-plugin-light.png" alt="Orders analytics in Medusa Admin"></picture>

[Analytics](#analytics) · [Widgets](#widgets) · [Screenshots](#screenshots) · [Install](#install) · [Compatibility](#compatibility) · [License](#license)

## Analytics

Choose a preset or a custom UTC calendar date range to review store performance.

| Tab       | Includes                                                                                                               |
| --------- | ---------------------------------------------------------------------------------------------------------------------- |
| Orders    | Total orders and sales, orders and sales over time, top regions by sales, and order status breakdown.                  |
| Products  | Top-selling products by variant, out-of-stock variants, and low-stock variants.                                        |
| Customers | Total, new, and returning customers; new vs. returning customers; and top customers by sales.                          |
| Returns   | Total returns, return rate, returned value by currency, returns over time, return reasons, and most-returned products. |

Returns are counted when requested, received, or partially received. Open and canceled returns are excluded; returns associated with exchanges and claims are included. Return totals and charts use the return creation date. Return rate and most-returned products use orders placed in the selected period, so recent orders may have had less time to be returned.

## Widgets

Widgets appear above the Orders, Products, and Customers lists. Each has its own date range selector.

| Page      | Widgets                                                                                    |
| --------- | ------------------------------------------------------------------------------------------ |
| Orders    | Total sales, total orders, and average order value.                                        |
| Products  | Top-selling products, low-stock variants, and least-selling products.                      |
| Customers | New vs. returning customers, top customer groups by sales, and average sales per customer. |

## Screenshots

These focused screenshots show the plugin without the surrounding Medusa Admin navigation. GitHub selects the image that matches the viewer's color scheme.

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

## Install

Install the package in your Medusa application:

    yarn add @agilo/medusa-analytics-plugin

Add the plugin to `medusa-config.ts`:

    plugins: [
      {
        resolve: '@agilo/medusa-analytics-plugin',
        options: {},
      },
    ],

Keep your other plugins, then install dependencies and start Medusa:

    yarn
    yarn dev

Open **Analytics** in Medusa Admin.

## Compatibility

- Medusa v2.11.0 and later.
- Node.js 20 and later.

## License

MIT. See [LICENSE](LICENSE).
