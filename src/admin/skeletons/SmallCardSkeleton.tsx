import { Skeleton } from '../components/Skeleton';

export const SmallCardSkeleton = () => (
  <div role="status" aria-label="Loading metric" className="space-y-2">
    <Skeleton className="my-1 h-[1.4375rem] w-20" />
    <Skeleton className="h-3.5 w-40 max-w-full" />
  </div>
);
