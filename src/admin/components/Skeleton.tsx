import { twMerge } from 'tailwind-merge';

export const Skeleton: React.FC<React.ComponentProps<'div'>> = ({
  className,
  ...props
}) => (
  <div
    {...props}
    className={twMerge(
      'animate-pulse rounded-md bg-ui-bg-subtle',
      className,
    )}
  />
);
