import Link from 'next/link';
import Footer from '@/components/Footer';
import GlideLinks from '@/components/GlideLinks';
import T from '@/components/T';
import { lorem } from '@/lib/lorem';
import { PAGES } from '@/lib/pages';

export const dynamicParams = false; // Any other address is a 404.
export const generateStaticParams = () => Object.keys(PAGES).map((slug) => ({ slug }));

export async function generateMetadata({ params }) {
  return { title: `${PAGES[(await params).slug]} | Red Room` };
}

export default async function Page({ params }) {
  const { slug } = await params;
  return (
    <>
      <GlideLinks />
      <header id="top" className="flex h-[54px] items-center justify-between bg-maroon px-5 font-bold text-cream lg:px-10">
        <Link href="/" className="text-[14px] hover:opacity-60 md:text-[16px]"><span aria-hidden="true">← </span>Red Room</Link>
      </header>
      <main className="mx-auto grid max-w-[1120px] gap-5 px-page py-20 md:gap-[25px] md:py-[120px]">
        <h1 className="title-lg mb-5"><T>{PAGES[slug]}</T></h1>
        <p className="font-bold">[Placeholder] The real {PAGES[slug].toLowerCase()} text goes here.</p>
        <p>{lorem(269)}</p>
        <p>{lorem(214)}</p>
        <p>{lorem(152)}</p>
      </main>
      <Footer home="/" />
    </>
  );
}
