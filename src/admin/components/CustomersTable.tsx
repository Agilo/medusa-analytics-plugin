import * as React from 'react';
import {
  createDataTableColumnHelper,
  useDataTable,
  DataTable,
  DataTablePaginationState,
  DataTableSortingState,
} from '@medusajs/ui';

import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ChartCard } from './ChartCard';

type CustomersTableProps = {
  title: string;
  description: string;
  customers: {
    customer_id: string;
    name: string;
    email: string;
    order_count: number;
    sales: number;
    last_order: Date | string | null;
    groups: string[];
  }[];
  currencyCode: string;
};

const columnHelper =
  createDataTableColumnHelper<CustomersTableProps['customers'][number]>();

const PAGE_SIZE = 10;

export const CustomersTable: React.FC<CustomersTableProps> = ({
  title,
  description,
  customers,
  currencyCode,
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

  const filteredCustomers = React.useMemo(() => {
    let filtered = customers.filter(
      (customer) =>
        customer.name.toLowerCase().includes(search.toLowerCase()) ||
        customer.email.toLowerCase().includes(search.toLowerCase()),
    );

    if (sorting && sorting.id) {
      filtered = filtered.slice().sort((a, b) => {
        const aVal = a[sorting.id as keyof typeof a];

        const bVal = b[sorting.id as keyof typeof b];
        if (!aVal && !bVal) return 0;

        if (!aVal) return sorting.desc ? 1 : -1;
        if (!bVal) return sorting.desc ? -1 : 1;

        if (aVal < bVal) return sorting.desc ? 1 : -1;
        if (aVal > bVal) return sorting.desc ? -1 : 1;
        return 0;
      });
    }

    return filtered;
  }, [customers, search, sorting]);

  const shownCustomers = React.useMemo(
    () =>
      filteredCustomers.slice(
        pagination.pageIndex * pagination.pageSize,
        (pagination.pageIndex + 1) * pagination.pageSize,
      ),
    [filteredCustomers, pagination],
  );

  const columns = React.useMemo(
    () => [
      columnHelper.accessor('name', {
        header: 'Name',
        enableSorting: true,
        sortLabel: 'Name',
        sortAscLabel: 'A-Z',
        sortDescLabel: 'Z-A',
      }),
      columnHelper.accessor('email', {
        header: 'Email',
        enableSorting: true,
        sortLabel: 'Email',
        sortAscLabel: 'A-Z',
        sortDescLabel: 'Z-A',
      }),
      columnHelper.accessor('order_count', {
        header: 'Order Count',
        enableSorting: true,
        sortLabel: 'Order Count',
        sortAscLabel: 'Low to High',
        sortDescLabel: 'High to Low',
      }),
      columnHelper.accessor('sales', {
        header: 'Total Sales',
        enableSorting: true,
        sortLabel: 'Total Sales',
        sortAscLabel: 'Low to High',
        sortDescLabel: 'High to Low',
        cell: ({ getValue }) => {
          const sales = getValue();
          return (
            <p>
              {new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: currencyCode || 'EUR',
              }).format(sales || 0)}
            </p>
          );
        },
      }),
      columnHelper.accessor('groups', {
        header: 'Groups',
        cell: ({ getValue }) => {
          const groups = getValue();
          return <p>{groups.length ? groups.join(', ') : 'No Group'}</p>;
        },
      }),
      columnHelper.accessor('last_order', {
        header: 'Last Order',
        enableSorting: true,
        sortLabel: 'Last Order',
        sortAscLabel: 'Oldest to Newest',
        sortDescLabel: 'Newest to Oldest',
        cell: ({ getValue }) => {
          const date = getValue();
          return (
            <p>
              {date ? format(new Date(date), 'MMM dd, yyyy') : 'No orders yet'}
            </p>
          );
        },
      }),
    ],
    [currencyCode],
  );

  const table = useDataTable({
    columns,
    data: shownCustomers,
    getRowId: (customer) => customer.customer_id,
    rowCount: filteredCustomers.length,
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
      // @ts-expect-error
      navigate(`/customers/${row.original.customer_id}`);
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
              placeholder="Search customers..."
            />
            <DataTable.SortingMenu />
          </div>
        }
      >
        <DataTable.Table
          emptyState={{
            filtered: {
              heading: 'No customers found',
              description: 'Try a different customer name or email.',
            },
            empty: {
              heading: 'No customers available',
              description:
                'Customers with activity in this period will appear here.',
            },
          }}
        />
        {filteredCustomers.length > PAGE_SIZE && <DataTable.Pagination />}
      </ChartCard>
    </DataTable>
  );
};
