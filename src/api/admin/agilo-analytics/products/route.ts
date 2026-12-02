import { MedusaRequest, MedusaResponse } from '@medusajs/framework/http';
import { OrderDTO } from '@medusajs/framework/types';
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
} from '@medusajs/framework/utils';
import {
  dateOnlyRangeSchema,
  formatZodIssues,
  ANALYTICS_EXCLUDED_ORDER_STATUSES,
} from '../../../../utils/orders';

const DEFAULT_THRESHOLD = 5;

export const adminProductAnalyticsQuerySchema = dateOnlyRangeSchema;

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const result = adminProductAnalyticsQuerySchema.safeParse(req.query);
  if (!result.success) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      formatZodIssues(result.error),
    );
  }
  const validatedQuery = result.data;
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY);
  const productService = req.scope.resolve(Modules.PRODUCT);
  const inventoryService = req.scope.resolve(Modules.INVENTORY);
  const config = req.scope.resolve(ContainerRegistrationKeys.CONFIG_MODULE);

  const pluginConfig = config.plugins.find((p) =>
    typeof p === 'string'
      ? p === '@agilo/medusa-analytics-plugin'
      : p.resolve === '@agilo/medusa-analytics-plugin',
  );

  const threshold =
    typeof pluginConfig === 'string'
      ? DEFAULT_THRESHOLD
      : (pluginConfig?.options?.stock_threshold as number) || DEFAULT_THRESHOLD;

  const { data: orders } = (await query.graph({
    entity: 'order',
    fields: [
      'id',
      'items.quantity',
      'items.variant.id',
      'items.variant.title',
      'items.product.title',
      'items.*',
    ],
    pagination: {
      order: {
        created_at: 'asc',
      },
    },
    filters: {
      created_at: {
        $gte: validatedQuery.date_from + 'T00:00:00Z',
        $lte: validatedQuery.date_to + 'T23:59:59.999Z',
      },
      status: { $nin: [...ANALYTICS_EXCLUDED_ORDER_STATUSES] },
    },
  })) as { data: OrderDTO[] };

  const { variantQuantitySold, productQuantitySold } = orders
    .flatMap((order) => order.items ?? [])
    .reduce(
      (analytics, item) => {
        if (!item?.variant_id) {
          return analytics;
        }

        const variantId = item.variant_id;
        const productKey =
          item.product_id || item.product_title || 'unknown-product';
        const variantTitle = item.variant_title || 'Unknown variant';

        analytics.variantQuantitySold[variantId] ??= {
          title: `${item.product_title} ${item.variant_title}`,
          quantity: 0,
        };
        analytics.variantQuantitySold[variantId].quantity += item.quantity;

        analytics.productQuantitySold[productKey] ??= {
          productId: item.product_id || productKey,
          productTitle: item.product_title || 'Unknown product',
          quantity: 0,
          variants: {},
        };
        analytics.productQuantitySold[productKey].variants[variantId] ??= {
          id: variantId,
          title: variantTitle,
          quantity: 0,
        };
        analytics.productQuantitySold[productKey].quantity += item.quantity;
        analytics.productQuantitySold[productKey].variants[
          variantId
        ].quantity += item.quantity;

        return analytics;
      },
      {
        variantQuantitySold: {} as Record<
          string,
          { title: string; quantity: number }
        >,
        productQuantitySold: {} as Record<
          string,
          {
            productId: string;
            productTitle: string;
            quantity: number;
            variants: Record<
              string,
              { id: string; title: string; quantity: number }
            >;
          }
        >,
      },
    );

  const sortedVariantQuantitySold = Object.values(variantQuantitySold).sort(
    (a, b) => b.quantity - a.quantity,
  );
  const sortedProductQuantitySold = Object.values(productQuantitySold)
    .map((product) => ({
      ...product,
      variants: Object.values(product.variants).sort(
        (a, b) => b.quantity - a.quantity,
      ),
    }))
    .sort((a, b) => b.quantity - a.quantity);

  const inventoryLevel = await inventoryService.listInventoryLevels(
    {
      stocked_quantity: { $lte: threshold },
    },
    { select: ['id', 'inventory_item_id', 'stocked_quantity'] },
  );
  const inventoryItems = await inventoryService.listInventoryItems(
    {
      id: inventoryLevel.map((i) => i.inventory_item_id),
    },
    { select: ['id', 'sku'] },
  );
  const productVariants = await productService.listProductVariants(
    {
      sku: inventoryItems
        .map((i) => i.sku)
        .filter((i) => i !== undefined && i !== null),
    },
    { select: ['id', 'title', 'sku', 'product_id'] },
  );

  const quantityByItemId = Object.fromEntries(
    inventoryLevel.map(({ inventory_item_id, stocked_quantity }) => [
      inventory_item_id,
      stocked_quantity,
    ]),
  );
  const quantityBySku = Object.fromEntries(
    inventoryItems
      .filter((item) => item.sku)
      .map((item) => [item.sku!, quantityByItemId[item.id]]),
  );

  const lowStockVariants = productVariants.flatMap((variant) =>
    variant.sku
      ? [
          {
            sku: variant.sku,
            inventoryQuantity: quantityBySku[variant.sku],
            variantName: variant.title,
            productId: variant.product_id || '',
            variantId: variant.id,
          },
        ]
      : [],
  );

  res.json({
    lowStockVariants,
    variantQuantitySold: sortedVariantQuantitySold.slice(0, 10),
    productQuantitySold: sortedProductQuantitySold.slice(0, 10),
    bottomSellingProducts: sortedProductQuantitySold
      .filter((product) => product.quantity > 0)
      .slice(-3)
      .reverse(),
  } satisfies ProductAnalyticsResponse);
}

export type ProductAnalyticsResponse = {
  lowStockVariants: {
    sku: string;
    inventoryQuantity: number;
    variantName: string;
    variantId: string;
    productId: string;
  }[];
  variantQuantitySold: {
    title: string;
    quantity: number;
  }[];
  bottomSellingProducts: ProductAnalyticsResponse['productQuantitySold'];
  productQuantitySold: {
    productId: string;
    productTitle: string;
    quantity: number;
    variants: {
      id: string;
      title: string;
      quantity: number;
    }[];
  }[];
};
