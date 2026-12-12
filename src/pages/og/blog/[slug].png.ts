import { getCollection } from 'astro:content';
import { ogPng, png } from '../../../lib/og';
export async function getStaticPaths() {
  return (await getCollection('blog')).map((p) => ({ params: { slug: p.id }, props: { p: p.data } }));
}
export async function GET({ props }: { props: { p: any } }) {
  return png(await ogPng({ eyebrow: `Changelog · ${props.p.date.toISOString().slice(0, 10)}`, title: props.p.title }));
}
