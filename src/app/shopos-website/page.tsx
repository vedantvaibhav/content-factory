import type { Metadata } from 'next';

import { GlassHome } from '@/modules/glass-home/components';
import content from '@/modules/glass-home/content/glass-home.json';

import { SmoothScroll } from './smooth-scroll';

export const metadata: Metadata = {
  title: { absolute: content.meta.title },
  // A preview of the ShopOS home; shopos.ai is the page to index.
  robots: { index: false, follow: false },
};

export default function ShoposWebsitePage() {
  return (
    <SmoothScroll>
      <GlassHome />
    </SmoothScroll>
  );
}
