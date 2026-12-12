import type { Metadata } from 'next';

import { ContactPage } from '@/modules/glass-home/components';
import content from '@/modules/glass-home/content/glass-home.json';

export const metadata: Metadata = {
  title: { absolute: content.contactPage.meta.title },
  // A preview of the ShopOS site; shopos.ai is the page to index.
  robots: { index: false, follow: false },
};

export default function ShoposContactPage() {
  return <ContactPage />;
}
