import { defineWidgetConfig } from '@medusajs/admin-sdk';
import { AverageOrderValue, TotalOrders, TotalSales } from '../components/KPI';
import { SelectInterval } from '../components/SelectInterval';
import { IntervalRangeContextProvider } from '../hooks/use-interval-range';

const OrderWidget = () => {
  return (
    <IntervalRangeContextProvider>
      <div className="flex justify-end">
        <SelectInterval />
      </div>

      <div className="overflow-x-auto snap-x snap-mandatory pb-2 xl:overflow-visible xl:snap-none xl:pb-0">
        <div className="flex min-w-[61rem] items-stretch gap-4 xl:min-w-0">
          <div className="flex min-w-[19rem] flex-1 snap-start xl:min-w-0">
            <TotalSales />
          </div>
          <div className="flex min-w-[19rem] flex-1 snap-start xl:min-w-0">
            <TotalOrders />
          </div>
          <div className="flex min-w-[19rem] flex-1 snap-start xl:min-w-0">
            <AverageOrderValue />
          </div>
        </div>
      </div>
    </IntervalRangeContextProvider>
  );
};

export const config = defineWidgetConfig({
  zone: 'order.list.before',
});

export default OrderWidget;
