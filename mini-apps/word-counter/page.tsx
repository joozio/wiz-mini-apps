import type { Metadata } from 'next';
import Client from './Client';
import { miniAppsSeo } from '@/data/seo-metadata';
import { SoftwareAppJsonLd } from '@/components/JsonLd';

const seo = miniAppsSeo['word-counter'];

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
        name="Word Counter"
        description={seo.description}
        url="https://wiz.jock.pl/mini-apps/word-counter/"
      />
      <Client />
    </>
  );
}
