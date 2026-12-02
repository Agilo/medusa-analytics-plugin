import { defineWidgetConfig } from '@medusajs/admin-sdk';
import {
  LowStockVariants,
  TopSellingProducts,
  BottomSellingProducts,
} from '../components/Charts';
import { IntervalRangeContextProvider } from '../hooks/use-interval-range';
import { SelectInterval } from '../components/SelectInterval';

const ProductWidget = () => {
  return (
    <IntervalRangeContextProvider>
      <div className="flex justify-end">
        <SelectInterval />
      </div>

      <div className="overflow-x-auto snap-x snap-mandatory pb-2 xl:overflow-visible xl:snap-none xl:pb-0">
        <div className="flex min-w-[61rem] items-stretch gap-4 xl:min-w-0">
          <div className="flex min-w-[19rem] flex-1 snap-start xl:min-w-0">
            <TopSellingProducts />
          </div>
          <div className="flex min-w-[19rem] flex-1 snap-start xl:min-w-0">
            <LowStockVariants />
          </div>
          <div className="flex min-w-[19rem] flex-1 snap-start xl:min-w-0">
            <BottomSellingProducts />
          </div>
        </div>
      </div>
    </IntervalRangeContextProvider>
  );
};

export const config = defineWidgetConfig({
  zone: 'product.list.before',
});

export default ProductWidget;
