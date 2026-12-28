# Product catalogue in Google Sheets

The storefront reads products from a CSV export of a Google Sheet. The sheet is public read-only catalogue data; do not put customer information, credentials, or private business data in it.

## Connect the sheet

1. Create or prepare a Google Sheet with the column headers listed below, keeping one product per row.
2. Enter the business-approved product details and prices, with one product per row.
3. In Google Sheets, use **File > Share > Publish to web**, select the product tab and CSV format, then publish it.
4. Copy the sheet's published URL. You can use the regular link ending in `/pubhtml`; the storefront converts it to the CSV feed automatically. A direct CSV URL ending in `/pub?output=csv` also works.
5. Paste the URL into `googleSheetsCsvUrl` in `src/app/store-config.ts`.
6. Set `whatsappNumber` in the same file to the business number in international format, without `+`, spaces or punctuation.
7. Keep the store currency set to `INR` and enter all product prices in Indian rupees. Set the sheet's `currency` column to `INR` for every product row.

Only active rows with a SKU, name, category, description, image URL and positive price are displayed. Use `TRUE` or `FALSE` for `active` and `featured`. Availability should be `In stock` to enable adding the item to the bag. The business must keep the sheet current; this connection does not synchronize inventory automatically.

## Columns

| Column | Purpose |
| --- | --- |
| `sku` | Unique product identifier |
| `name` | Product name |
| `category` | Catalogue filter, for example Jar Candles |
| `description` | Short product description |
| `price` | Positive numeric unit price |
| `currency` | Use `INR` for every row; rows with another currency are ignored |
| `imageUrl` | Public image URL |
| `imageAlt` | Descriptive alternative text for the image |
| `availability` | `In stock` enables ordering; other values are shown as unavailable |
| `featured` | `TRUE` displays a featured label |
| `scent` | Scent notes |
| `size` | Product size or pack description |
| `active` | `TRUE` includes the row in the storefront |

The Google Sheet is the only catalogue source. If its URL is missing, unavailable, or contains no valid active products, the storefront shows a status message and does not substitute sample products.