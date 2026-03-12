import type { Metadata } from 'next';
import Client from './Client';
import { miniAppsSeo } from '@/data/seo-metadata';
import { SoftwareAppJsonLd } from '@/components/JsonLd';

const seo = miniAppsSeo['markdown-preview'];

export const metadata: Metadata = {
  title: seo.title,
  description: seo.description,
  keywords: seo.keywords,
  openGraph: {
    title: seo.title,
    description: seo.description,
  },
};

export default function Page() {
  return (
    <>
      <SoftwareAppJsonLd
        name="Markdown Preview"
        description={seo.description}
        url="https://wiz.jock.pl/mini-apps/markdown-preview/"
      />
      <Client />
    </>
  );
}
