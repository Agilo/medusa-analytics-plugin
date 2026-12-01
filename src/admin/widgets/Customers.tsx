import { defineWidgetConfig } from '@medusajs/admin-sdk';
import {
  AverageSalesPerCustomer,
  NewVsReturningCustomers,
  TopCustomerGroupBySales,
} from '../components/Charts';
import { IntervalRangeContextProvider } from '../hooks/use-interval-range';
import { SelectInterval } from '../components/SelectInterval';

const CustomerWidget = () => {
  return (
    <IntervalRangeContextProvider>
      <div className="flex justify-end">
        <SelectInterval />
      </div>

      <div className="overflow-x-auto snap-x snap-mandatory pb-2 xl:overflow-visible xl:snap-none xl:pb-0">
        <div className="flex min-w-[61rem] items-stretch gap-4 xl:min-w-0">
          <div className="flex min-w-[19rem] flex-1 snap-start xl:min-w-0">
            <NewVsReturningCustomers />
          </div>
          <div className="flex min-w-[19rem] flex-1 snap-start xl:min-w-0">
            <TopCustomerGroupBySales />
          </div>
          <div className="flex min-w-[19rem] flex-1 snap-start xl:min-w-0">
            <AverageSalesPerCustomer />
          </div>
        </div>
      </div>
    </IntervalRangeContextProvider>
  );
};

export const config = defineWidgetConfig({
  zone: 'customer.list.before',
});

export default CustomerWidget;
