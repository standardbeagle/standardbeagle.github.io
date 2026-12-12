import { getCollection } from 'astro:content';
import { ogPng, png } from '../../../lib/og';
import { CATEGORIES } from '../../../lib/site';
export async function getStaticPaths() {
  return (await getCollection('tools')).map((t) => ({ params: { slug: t.data.slug }, props: { t: t.data } }));
}
export async function GET({ props }: { props: { t: any } }) {
  const { t } = props;
  return png(await ogPng({ eyebrow: CATEGORIES[t.category as keyof typeof CATEGORIES].label, title: t.name, subtitle: t.tagline }));
}
