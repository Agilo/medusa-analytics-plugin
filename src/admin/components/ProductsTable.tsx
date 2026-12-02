import * as React from 'react';
import {
  createDataTableColumnHelper,
  useDataTable,
  DataTable,
  DataTablePaginationState,
  DataTableSortingState,
} from '@medusajs/ui';

import { cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';
import { ChartCard } from './ChartCard';

type ProductsTableProps = {
  title: string;
  description: string;
  products: {
    sku: string;
    variantName: string;
    inventoryQuantity: number;
    variantId: string;
    productId: string;
  }[];
};

const columnHelper =
  createDataTableColumnHelper<ProductsTableProps['products'][0]>();

const columns = [
  columnHelper.accessor('sku', {
    header: 'SKU',
    enableSorting: true,
    sortLabel: 'SKU',
    sortAscLabel: 'A-Z',
    sortDescLabel: 'Z-A',
  }),
  columnHelper.accessor('variantName', {
    header: 'Variant Name',
    enableSorting: true,
    sortLabel: 'Variant Name',
    sortAscLabel: 'A-Z',
    sortDescLabel: 'Z-A',
  }),
  columnHelper.accessor('inventoryQuantity', {
    header: 'Inventory',
    enableSorting: true,
    sortLabel: 'Inventory',
    sortAscLabel: 'Low to High',
    sortDescLabel: 'High to Low',
    cell: ({ getValue }) => {
      const value = getValue();

      return (
        <p className={cn(value === 0 && 'text-ui-fg-error')}>
          {value === 0 ? 'Out of Stock' : value}
        </p>
      );
    },
  }),
];

const PAGE_SIZE = 10;

export const ProductsTable: React.FC<ProductsTableProps> = ({
  title,
  description,
  products,
}) => {
  const [pagination, setPagination] = React.useState<DataTablePaginationState>({
    pageSize: PAGE_SIZE,
    pageIndex: 0,
  });

  const [search, setSearch] = React.useState<string>('');

  const [sorting, setSorting] = React.useState<DataTableSortingState | null>(
    null,
  );

  const navigate = useNavigate();

  const filteredProducts = React.useMemo(() => {
    let filtered = products.filter(
      (product) =>
        product.variantName.toLowerCase().includes(search.toLowerCase()) ||
        product.sku.toLowerCase().includes(search.toLowerCase()),
    );

    if (sorting && sorting.id) {
      filtered = filtered.slice().sort((a, b) => {
        // @ts-expect-error - TypeScript does not know the type of sorting.id
        const aVal = a[sorting.id];
        // @ts-expect-error - TypeScript does not know the type of sorting.id
        const bVal = b[sorting.id];
        if (aVal < bVal) {
          return sorting.desc ? 1 : -1;
        }
        if (aVal > bVal) {
          return sorting.desc ? -1 : 1;
        }
        return 0;
      });
    }

    return filtered;
  }, [products, search, sorting]);

  const shownProducts = React.useMemo(
    () =>
      filteredProducts.slice(
        pagination.pageIndex * pagination.pageSize,
        (pagination.pageIndex + 1) * pagination.pageSize,
      ),
    [filteredProducts, pagination],
  );

  const table = useDataTable({
    columns,
    data: shownProducts,
    getRowId: (product) => product.sku,
    rowCount: filteredProducts.length,
    search: {
      state: search,
      onSearchChange: (value) => {
        setSearch(value);
        setPagination((current) => ({ ...current, pageIndex: 0 }));
      },
    },
    pagination: {
      state: pagination,
      onPaginationChange: setPagination,
    },
    sorting: {
      state: sorting,
      onSortingChange: (value) => {
        setSorting(value);
        setPagination((current) => ({ ...current, pageIndex: 0 }));
      },
    },
    onRowClick: (_, row) => {
      navigate(
        // @ts-expect-error - original missing in the row type
        `/products/${row.original.productId}/variants/${row.original.variantId}`,
      );
    },
  });

  return (
    <DataTable instance={table}>
      <ChartCard
        title={title}
        description={description}
        flushContent
        contentClassName="[&>div>div]:border-y-0"
        action={
          <div className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:w-[320px]">
            <DataTable.Search
              className="w-full min-w-0"
              placeholder="Search products..."
            />
            <DataTable.SortingMenu />
          </div>
        }
      >
        <DataTable.Table
          emptyState={{
            filtered: {
              heading: 'No products found',
              description: 'Try a different product name or SKU.',
            },
            empty: {
              heading: 'No products available',
              description: 'Products with matching inventory will appear here.',
            },
          }}
        />
        {filteredProducts.length > PAGE_SIZE && <DataTable.Pagination />}
      </ChartCard>
    </DataTable>
  );
};
