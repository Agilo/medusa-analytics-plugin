import {
  createDataTableColumnHelper,
  useDataTable,
  DataTable,
} from '@medusajs/ui';

import { Skeleton } from '../components/Skeleton';

const dummyData = [
  {
    a: 'a',
    b: 'b',
    c: 0,
  },
  {
    a: 'a',
    b: 'b',
    c: 0,
  },
  {
    a: 'a',
    b: 'b',
    c: 0,
  },
  {
    a: 'a',
    b: 'b',
    c: 0,
  },
  {
    a: 'a',
    b: 'b',
    c: 0,
  },
  {
    a: 'a',
    b: 'b',
    c: 0,
  },
];

const columnHelper = createDataTableColumnHelper<(typeof dummyData)[0]>();

const columns = [
  columnHelper.accessor('a', {
    header: () => null,
    cell: () => <Skeleton className="w-full h-5" />,
  }),
  columnHelper.accessor('b', {
    header: () => null,
    cell: () => <Skeleton className="w-full h-5" />,
  }),
  columnHelper.accessor('c', {
    header: () => null,
    cell: () => <Skeleton className="w-full h-5" />,
  }),
];

export const ProductsTableSkeleton = () => {
  const table = useDataTable({
    columns,
    data: dummyData,
    getRowId: (product) => product.a,
    rowCount: dummyData.length,
  });

  return (
    <DataTable instance={table}>
      <DataTable.Table />
    </DataTable>
  );
};
