import { PageMask } from '@/modules/glass-home/components';

/** The ShopOS pages share the change of page (the columns), which stays put while the pages swap under it. */
export default function ShoposWebsiteLayout({ children }: LayoutProps<'/shopos-website'>) {
  return (
    <>
      {children}
      <PageMask />
    </>
  );
}
