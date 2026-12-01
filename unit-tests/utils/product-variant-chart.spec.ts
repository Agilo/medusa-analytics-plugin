import { buildProductVariantChart } from '../../src/admin/lib/product-variant-chart';

describe('product variant chart', () => {
  it('retains product totals and groups matching variant labels', () => {
    const chart = buildProductVariantChart([
      {
        productId: 'p1',
        productTitle: 'Shirt',
        quantity: 7,
        variants: [
          { id: 'v1', title: 'Small', quantity: 2 },
          { id: 'v2', title: 'Large', quantity: 4 },
          { id: 'v3', title: 'Small', quantity: 1 },
        ],
      },
      {
        productId: 'p2',
        productTitle: 'Pants',
        quantity: 5,
        variants: [{ id: 'v4', title: 'Small', quantity: 5 }],
      },
    ]);
    const small = chart.dataKeys.find(
      (key) => chart.seriesNames[key] === 'Small',
    )!;
    const large = chart.dataKeys.find(
      (key) => chart.seriesNames[key] === 'Large',
    )!;
    expect(chart.data[0]).toMatchObject({
      productTitle: 'Shirt',
      [small]: 3,
      [large]: 4,
    });
    expect(chart.data[1]).toMatchObject({ productTitle: 'Pants', [small]: 5 });
  });
});
