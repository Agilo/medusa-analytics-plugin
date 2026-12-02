import type { ProductAnalyticsResponse } from '../../api/admin/agilo-analytics/products/route';

type Product = ProductAnalyticsResponse['productQuantitySold'][number];

export function buildProductVariantChart(products: Product[]) {
  const titles = Array.from(
    new Set(
      products.flatMap((product) =>
        product.variants.map((variant) => variant.title),
      ),
    ),
  ).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const keys = new Map(
    titles.map((title, index) => [title, `variant_${index}`]),
  );
  const data = products.map((product) => {
    const row: Record<string, string | number> = {
      productTitle: product.productTitle,
    };
    product.variants.forEach((variant) => {
      const key = keys.get(variant.title)!;
      row[key] = (Number(row[key]) || 0) + variant.quantity;
    });
    return row;
  });
  return {
    data,
    dataKeys: titles.map((title) => keys.get(title)!),
    seriesNames: Object.fromEntries(
      titles.map((title) => [keys.get(title)!, title]),
    ),
  };
}
