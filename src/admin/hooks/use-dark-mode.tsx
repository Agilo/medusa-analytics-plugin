import { useEffect, useState } from 'react';

export const useDarkMode = () => {
  const [isDark, setIsDark] = useState(false);
  useEffect(() => {
    const roots = [document.documentElement, document.body];
    const check = () =>
      setIsDark(
        roots.some(
          (element) =>
            element.classList.contains('dark') ||
            element.dataset.mode === 'dark',
        ),
      );
    check();
    const observer = new MutationObserver(check);
    roots.forEach((element) =>
      observer.observe(element, {
        attributes: true,
        attributeFilter: ['class', 'data-mode'],
      }),
    );
    return () => observer.disconnect();
  }, []);
  return isDark;
};
