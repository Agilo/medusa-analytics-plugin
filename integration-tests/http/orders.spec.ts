import { medusaIntegrationTestRunner } from '@medusajs/test-utils';
import {
  AdminFulfillmentSet,
  AdminInventoryItem,
  AdminOrder,
  AdminProduct,
  AdminRegion,
  AdminSalesChannel,
  AdminShippingProfile,
  AdminStockLocation,
} from '@medusajs/framework/types';
import { generateJwtToken } from '@medusajs/framework/utils';
import { createOrderSeeder } from '../fixtures/orders';
import { endOfMonth, format, startOfMonth, subMonths } from 'date-fns';

jest.setTimeout(30000);

function addDays(date: Date, days: number): string {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result.toISOString().split('T')[0];
}

medusaIntegrationTestRunner({
  testSuite: ({ getContainer, api }) => {
    describe('/admin/agilo-analytics/orders', () => {
      const headers: Record<string, string> = {};
      let order: AdminOrder,
        seeder: Awaited<ReturnType<typeof createOrderSeeder>>,
        salesChannel: AdminSalesChannel,
        stockLocation: AdminStockLocation,
        product: AdminProduct,
        inventoryItem: AdminInventoryItem,
        shippingProfile: AdminShippingProfile,
        fulfillmentSet: AdminFulfillmentSet,
        fulfillmentSets: AdminFulfillmentSet[],
        region: AdminRegion;

      beforeEach(async () => {
        const container = getContainer();
        const authModuleService = container.resolve('auth');
        const userModuleService = container.resolve('user');

        const user = await userModuleService.createUsers({
          email: `test-orders-${Date.now()}@test.com`,
        });

        const authIdentity = await authModuleService.createAuthIdentities({
          provider_identities: [
            {
              provider: 'emailpass',
              entity_id: user.email,
              provider_metadata: {
                password: process.env.JWT_SECRET || 'test',
              },
            },
          ],
          app_metadata: {
            user_id: user.id,
          },
        });

        const token = generateJwtToken(
          {
            actor_id: user.id,
            actor_type: 'user',
            auth_identity_id: authIdentity.id,
          },
          {
            secret: process.env.JWT_SECRET || 'test',
            expiresIn: '1d',
          },
        );

        headers['Authorization'] = `Bearer ${token}`;
        seeder = await createOrderSeeder({
          api,
          container: getContainer(),
          adminHeaders: { headers },
        });
        order = seeder.order;
        salesChannel = seeder.salesChannel;
        stockLocation = seeder.stockLocation;
        product = seeder.product;
        inventoryItem = seeder.inventoryItem;
        shippingProfile = seeder.shippingProfile;
        fulfillmentSet = seeder.fulfillmentSet;
        fulfillmentSets = seeder.fulfillmentSets;
        region = seeder.region;
      });

      it('should return 401 if no authorization header', async () => {
        await expect(
          api.get('/admin/agilo-analytics/orders?preset=last-month'),
        ).rejects.toMatchObject({
          response: { status: 401 },
        });
      });

      it('should return 400 for invalid preset', async () => {
        await expect(
          api.get('/admin/agilo-analytics/orders?preset=nonexistent', {
            headers,
          }),
        ).rejects.toMatchObject({
          response: { status: 400 },
        });
      });

      it('should return 400 when custom preset is missing date_from or date_to', async () => {
        await expect(
          api.get(
            '/admin/agilo-analytics/orders?preset=custom&date_from=2024-01-01',
            { headers },
          ),
        ).rejects.toMatchObject({
          response: { status: 400 },
        });
        await expect(
          api.get(
            '/admin/agilo-analytics/orders?preset=custom&date_to=2024-01-31',
            { headers },
          ),
        ).rejects.toMatchObject({
          response: { status: 400 },
        });
      });

      it('should return 400 for invalid date format', async () => {
        await expect(
          api.get(
            '/admin/agilo-analytics/orders?preset=custom&date_from=not-a-date&date_to=2024-01-31',
            { headers },
          ),
        ).rejects.toMatchObject({
          response: { status: 400 },
        });
      });

      it('should return 200 and include expected keys', async () => {
        const res = await api.get(
          '/admin/agilo-analytics/orders?preset=this-month',
          { headers },
        );

        expect(res.status).toEqual(200);
        expect(res.data).toHaveProperty('total_orders');
        expect(res.data).toHaveProperty('prev_orders_percent');
        expect(res.data).toHaveProperty('regions');
        expect(res.data).toHaveProperty('total_sales');
        expect(res.data).toHaveProperty('prev_sales_percent');
        expect(res.data).toHaveProperty('statuses');
        expect(res.data).toHaveProperty('order_sales');
        expect(res.data).toHaveProperty('order_count');
        expect(res.data).toHaveProperty('currency_code');
      });

      it('should return 200 for last-month preset and have zero sales and orders', async () => {
        const res = await api.get(
          '/admin/agilo-analytics/orders?preset=last-month',
          { headers },
        );

        expect(res.status).toEqual(200);
        expect(res.data.total_orders).toEqual(0);
        expect(res.data.total_sales).toEqual(0);
      });

      it('should work with last-3-months preset and have arrays with correct keys', async () => {
        const res = await api.get(
          '/admin/agilo-analytics/orders?preset=last-3-months',
          { headers },
        );

        expect(res.status).toEqual(200);
        expect(Array.isArray(res.data.order_sales)).toBe(true);
        expect(Array.isArray(res.data.order_count)).toBe(true);

        if (res.data.order_sales.length > 0) {
          expect(res.data.order_sales[0]).toHaveProperty('name');
          expect(res.data.order_sales[0]).toHaveProperty('sales');
        }
      });

      it('should return 200 for custom preset with correct dates', async () => {
        const res = await api.get(
          '/admin/agilo-analytics/orders?preset=custom&date_from=2024-01-01&date_to=2024-12-31',
          { headers },
        );

        expect(res.status).toEqual(200);
      });

      it('should return statuses array with valid format', async () => {
        const res = await api.get(
          '/admin/agilo-analytics/orders?preset=this-month',
          { headers },
        );

        expect(res.status).toEqual(200);

        res.data.statuses.forEach((status: { name: string; count: number }) => {
          expect(status).toHaveProperty('name');
          expect(status).toHaveProperty('count');
        });
      });

      it('should handle case with no orders (future date range)', async () => {
        const futureStart = addDays(new Date(), 5);
        const futureEnd = addDays(new Date(), 10);

        const res = await api.get(
          `/admin/agilo-analytics/orders?preset=custom&date_from=${futureStart}&date_to=${futureEnd}`,
          { headers },
        );

        expect(res.status).toEqual(200);
        expect(res.data.total_orders).toEqual(0);
        expect(res.data.total_sales).toEqual(0);
      });
      it('should return correct total orders and total sales based on seeded order', async () => {
        const res = await api.get(
          '/admin/agilo-analytics/orders?preset=this-month',
          { headers },
        );

        expect(res.status).toEqual(200);

        expect(res.data.total_orders).toBeGreaterThanOrEqual(1);

        const expectedTotal = order?.total || 0;

        expect(res.data.total_sales).toBeGreaterThanOrEqual(expectedTotal);

        const anySalesAboveZero = res.data.order_sales.some(
          (d: { sales: number }) => d.sales > 0,
        );
        expect(anySalesAboveZero).toBe(true);

        expect(res.data.currency_code).toBe('EUR');
      });
      it('should return correct status and region on seeded order', async () => {
        const res = await api.get(
          '/admin/agilo-analytics/orders?preset=this-month',
          { headers },
        );

        const expectedTotal = (order?.total || 0) / 100;
        expect(res.status).toEqual(200);

        expect(res.data.statuses?.[0]?.name).toBe(order.status);
        expect(res.data.statuses?.[0]?.count).toBe(1);

        expect(res.data.regions?.[0]?.name).toBe(region.name);
        expect(res.data.regions?.[0]?.sales).toBeGreaterThanOrEqual(
          expectedTotal,
        );
      });
      it('should correctly aggregate data with multiple orders', async () => {
        for (let i = 0; i < 5; i++) {
          await createOrderSeeder({
            api,
            container: getContainer(),
            adminHeaders: { headers },
            productOverride: product,
            stockChannelOverride: stockLocation,
            inventoryItemOverride: inventoryItem,
            salesChannelOverride: salesChannel,
            shippingProfileOverride: shippingProfile,
            fulfillmentSetOverride: fulfillmentSet,
            fulfillmentSetsOverride: fulfillmentSets,
            regionOverride: region,
          });
        }

        const res = await api.get(
          '/admin/agilo-analytics/orders?preset=this-month',
          {
            headers,
          },
        );

        expect(res.status).toEqual(200);
        expect(res.data.total_orders).toBeGreaterThanOrEqual(6);
        expect(res.data.total_sales).toBeGreaterThanOrEqual(
          (order?.total || 0) * 6,
        );
      });
      it('should correctly handle orders with different created_at dates in different months', async () => {
        const now = new Date();
        const previousMonthStart = new Date(
          Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1),
        );
        const previousMonthEnd = new Date(
          Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0, 23, 59, 59, 999),
        );
        const currentMonthStart = new Date(
          Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
        );
        const currentDayEnd = new Date(
          Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth(),
            now.getUTCDate(),
            23,
            59,
            59,
            999,
          ),
        );
        const dates = [
          previousMonthStart.toISOString(),
          previousMonthEnd.toISOString(),
          currentMonthStart.toISOString(),
          currentDayEnd.toISOString(),
        ];
        await Promise.all(
          dates.map(async (d) => {
            return createOrderSeeder({
              api,
              container: getContainer(),
              adminHeaders: { headers },
              createdAt: d,
              productOverride: product,
              stockChannelOverride: stockLocation,
              inventoryItemOverride: inventoryItem,
              salesChannelOverride: salesChannel,
              shippingProfileOverride: shippingProfile,
              fulfillmentSetOverride: fulfillmentSet,
              fulfillmentSetsOverride: fulfillmentSets,
              regionOverride: region,
            });
          }),
        );
        const res1 = await api.get(
          `/admin/agilo-analytics/orders?preset=this-month`,
          { headers },
        );
        const res2 = await api.get(
          `/admin/agilo-analytics/orders?preset=last-month`,
          { headers },
        );
        const expectedTotal1 = order?.total * 3 || 0;
        const expectedTotal2 = order?.total * 2 || 0;
        const sales1 = res1.data.order_sales.reduce(
          (acc: number, curr: { sales: number }) => {
            acc += curr.sales;
            return acc;
          },
          0,
        );
        const sales2 = res2.data.order_sales.reduce(
          (acc: number, curr: { sales: number }) => {
            acc += curr.sales;
            return acc;
          },
          0,
        );

        expect(res1.status).toEqual(200);
        expect(res1.data.total_orders).toEqual(3);
        expect(res1.data.total_sales).toEqual(expectedTotal1);
        expect(sales1).toEqual(expectedTotal1);

        expect(res2.status).toEqual(200);
        expect(res2.data.total_orders).toEqual(2);
        expect(res2.data.total_sales).toEqual(expectedTotal2);
        expect(sales2).toEqual(expectedTotal2);
      });
      it('should correctly handle orders in month format', async () => {
        const dates: string[] = [];
        for (let i = 0; i < 6; i++) {
          const prevMonth = subMonths(new Date(), i + 1);
          dates.push(
            format(endOfMonth(prevMonth), 'yyyy-MM-dd') + 'T23:59:59.999Z',
          );
          dates.push(
            format(startOfMonth(prevMonth), 'yyyy-MM-dd') + 'T00:00:00Z',
          );
        }

        await Promise.all(
          dates.map(async (d) => {
            return createOrderSeeder({
              api,
              container: getContainer(),
              adminHeaders: { headers },
              createdAt: d,
              productOverride: product,
              stockChannelOverride: stockLocation,
              inventoryItemOverride: inventoryItem,
              salesChannelOverride: salesChannel,
              shippingProfileOverride: shippingProfile,
              fulfillmentSetOverride: fulfillmentSet,
              fulfillmentSetsOverride: fulfillmentSets,
              regionOverride: region,
            });
          }),
        );
        const res = await api.get(
          `/admin/agilo-analytics/orders?preset=custom&date_from=${dates[
            dates.length - 1
          ].slice(0, 10)}&date_to=${dates[0].slice(0, 10)}`,
          { headers },
        );

        const expectedTotal = order?.total * 12 || 0;
        const sales = res.data.order_sales.reduce(
          (acc: number, curr: { sales: number }) => {
            acc += curr.sales;
            return acc;
          },
          0,
        );
        const count = res.data.order_count.reduce(
          (acc: number, curr: { count: number }) => {
            acc += curr.count;
            return acc;
          },
          0,
        );

        expect(res.status).toEqual(200);
        expect(res.data.total_orders).toEqual(12);
        expect(count).toEqual(12);
        expect(res.data.total_sales).toEqual(expectedTotal);
        expect(sales).toEqual(expectedTotal);
      });
    });
  },
});
