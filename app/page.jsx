import Footer from '@/components/Footer';
import GlideLinks from '@/components/GlideLinks';
import Header from '@/components/Header';
import ReservationForm from '@/components/ReservationForm';
import Reveals from '@/components/Reveals';
import { Logo, Media } from '@/components/Placeholder';
import Splash from '@/components/Splash';
import { BUTTON, TEXT_LINK } from '@/components/styles';
import T from '@/components/T';
import { lorem } from '@/lib/lorem';

const dish = { name: 'Dish name', price: 'P 000', about: 'Description and allergens' };
const drink = { name: 'Drink name', price: 'P 000', about: 'Description' };
const MENU = [
  { title: 'Starters', items: [dish, dish, dish] },
  { title: 'Mains', items: [dish, dish, dish] },
  { title: 'Desserts', items: [dish, dish] },
  { title: 'Wine and drinks', items: [drink, drink] },
];

const HOURS = [
  { title: 'Lunch', ornament: true, slots: [['Days', '00:00 - 00:00']] },
  { title: 'Dinner', ornament: true, slots: [['Days', '00:00 - 00:00'], ['Days', '00:00 - 00:00']] },
  { title: 'Bar', slots: [['Days', '00:00 - 00:00'], ['Days', '00:00 - 00:00']] },
];

const CONTACT = [
  ['Address', 'Street address, town, Botswana'],
  ['Phone', '+267 00 000 000'],
  ['Email', 'email@example.com'],
  ['Private dining', 'events@example.com'],
  ['Hours', 'Days, 00:00 - 00:00'],
];

// The arrow slides 6px away from the words while the link is hovered.
function TextLink({ link: [label, href], className }) {
  return (
    <a href={href} className={`${TEXT_LINK} group/link mt-[15px] ${className}`}>
      <T>{label}</T>
      <svg aria-hidden="true" viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.5" className="ml-4 inline-block h-3 w-4 align-baseline transition-[margin] duration-250 group-hover/link:ml-[22px]">
        <path d="M0 6h15M10 1l5 5-5 5" />
      </svg>
    </a>
  );
}

// Half full-height picture, half text. `flip` puts the picture on the left. The picture zooms while the link is hovered.
function Panel({ id, title, paragraphs, link, flip, colors, media }) {
  return (
    <section id={id} className={`group grid lg:grid-cols-2 ${colors}`}>
      <div className={`h-[400px] overflow-hidden lg:sticky lg:top-0 lg:h-svh ${flip ? '' : 'lg:order-2'}`}>
        <Media label={media} className="h-full transition-transform duration-650 ease-[ease] group-has-[a:hover]:scale-110" />
      </div>
      <div className="px-page pt-[100px] pb-[60px] lg:pt-[180px] lg:pb-[140px]">
        <div data-reveal><Media label="Image 560 × 317" className="aspect-[310/234] md:aspect-[560/317]" /></div>
        <div data-reveal className="mt-10 grid justify-items-start gap-5 md:gap-[25px] lg:mt-20">
          <h2 className="title-md"><T>{title}</T></h2>
          {paragraphs.map((length) => <p key={length}>{lorem(length)}</p>)}
          {link && <TextLink link={link} className={flip ? 'hover:text-maroon/60' : 'border-gold hover:text-gold [&>svg]:text-gold'} />}
        </div>
      </div>
    </section>
  );
}

function InfoColumn({ title, media, paragraphs, link }) {
  return (
    <article>
      <div data-reveal><Media label={media} className="h-[332px] md:h-[480px]" /></div>
      <div data-reveal className="mt-10 grid justify-items-start gap-5 md:gap-[25px] lg:mt-20">
        <h2 className="title-md"><T>{title}</T></h2>
        {paragraphs.map((length) => <p key={length}>{lorem(length)}</p>)}
        <TextLink link={link} className="hover:text-maroon/60" />
      </div>
    </article>
  );
}

function Tile({ title, link, href }) {
  return (
    <a href={href} className="group relative isolate grid min-h-[334px] place-content-center justify-items-center gap-[50px] overflow-hidden px-10 text-center text-cream lg:min-h-[600px]">
      <div className="absolute inset-0 -z-1 transition-transform duration-650 ease-[ease] group-hover:scale-110">
        <Media dark label="Image 720 × 600" className="h-full" />
        <span aria-hidden="true" className="absolute inset-x-0 top-10">Image 720 × 600</span>
      </div>
      <div data-reveal className="grid justify-items-center gap-[50px]">
        <h2 className="title-lg"><T>{title}</T></h2>
        <span className="text-[14px]/[26px] font-bold md:text-[16px]/[26px]"><T>{link}</T></span>
      </div>
    </a>
  );
}

export default function Page() {
  return (
    <>
      <a href="#menu" className="fixed -top-20 left-4 z-30 bg-cream px-4 py-2.5 focus:top-4"><T>Skip to the menu</T></a>
      <Splash />
      <GlideLinks />
      <Reveals />
      <Header />

      <main>
        <section id="top" tabIndex={-1} className="relative isolate grid overflow-clip h-[calc(100svh-50px)] place-items-center px-page py-[120px] text-center text-cream lg:h-svh">
          <Media dark label="Hero video, full screen" className="parallax absolute inset-0 -z-1" />
          <span aria-hidden="true" className="parallax absolute top-20 lg:top-32">Hero video or image, 1440 × 900</span>
          <h1 className="text-[38px]/[44px] md:text-[46px]/[52px]">Red Room</h1>
          <a href="#welcome" className="group absolute bottom-5 grid justify-items-center text-[14px]/[.9] font-bold md:bottom-[25px] md:text-[16px]/[.9]">
            <T>Scroll down</T>
            <span aria-hidden="true" className="grid size-[35px] place-items-center transition-transform duration-250 group-hover:translate-y-2.5 lg:size-10">
              <svg viewBox="0 0 9 10" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" className="h-2.5"><path d="M.75 3.75 4.5 7.5l3.75-3.75" /></svg>
            </span>
          </a>
        </section>

        <div id="welcome" className="py-[5px] lg:-scroll-mt-[54px]"><div className="lace" /></div>

        <section id="house" className="px-page pb-20 text-center md:pb-[120px]">
          <div data-reveal><Logo className="mx-auto mt-20 mb-[39px] h-[101px] w-[60px] md:mt-[100px] md:mb-[49px] md:h-[134px] md:w-20" /></div>
          <div data-reveal><div className="mx-auto grid max-w-[960px] gap-5 md:gap-[25px]">
            <h2 className="title-lg"><T>Someone has been expecting you</T></h2>
            <p className="italic">{lorem(188)}</p>
            <p>{lorem(206)}</p>
            <p>{lorem(94)}</p>
            <div className="mt-[15px]"><a href="#reserve" className={BUTTON}><T>Reserve a table</T></a></div>
          </div></div>
        </section>

        <span id="hours-label" hidden><T>Opening hours</T></span>
        <section aria-labelledby="hours-label" data-reveal className="grid px-page pb-20 text-center md:pb-[100px] lg:grid-cols-3 lg:pb-[120px]">
          {HOURS.map(({ title, ornament, slots }) => (
            <div key={title} className="relative p-[35px] before:absolute before:inset-x-0 before:top-0 before:border-t-4 before:border-double before:border-maroon first:pt-0 first:before:hidden last:pb-0
              md:p-[60px] lg:px-10 lg:py-0 lg:before:inset-y-0 lg:before:right-auto lg:before:border-t-0 lg:before:border-l-4 xl:px-20">
              <h2 className="title-sm"><T>{title}</T></h2>
              {ornament && <img src="/hours-ornament.svg" alt="" width="53" height="24" className="mx-auto my-5 h-5 w-auto md:h-6" />}
              {slots.map(([days, time], i) => <p key={i} className="mt-7 [img+&]:mt-0"><T>{days}</T><br />{time}</p>)}
            </div>
          ))}
        </section>

        <Panel title="One table. One night. Take your seat." paragraphs={[52, 249, 152]} media="Image 720 × 900" colors="bg-maroon text-cream" />
        <Panel flip title="The heart of it" paragraphs={[263, 135]} link={['Discover the menu', '#menu']} media="Video 720 × 900" colors="bg-sand" />
        <Panel title="The bar" paragraphs={[269, 214]} link={['See the drinks', '#menu']} media="Image 720 × 900" colors="bg-maroon text-cream" />

        <section id="menu" tabIndex={-1} className="px-page pt-20 md:pt-[120px]">
          <div data-reveal><h2 className="title-lg text-center"><T>The menu</T></h2></div>
          <div className="mt-10 grid gap-x-20 gap-y-[60px] lg:mt-20 lg:grid-cols-2">
            {MENU.map(({ title, items }) => (
              <section key={title} data-reveal>
                <h3 className="title-sm mb-[25px]"><T>{title}</T></h3>
                <dl>
                  {items.map(({ name, price, about }, i) => (
                    <div key={i} className="grid grid-cols-[1fr_auto] gap-x-6 border-t border-maroon py-5">
                      <dt className="text-[14px] font-bold md:text-[16px]"><T>{name}</T></dt>
                      <dd className="font-bold tabular-nums">{price}</dd>
                      <dd><T>{about}</T></dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        </section>

        <section className="grid gap-20 px-page py-20 md:py-[120px] lg:grid-cols-[831fr_369fr]">
          <InfoColumn title="The room gets quieter" media="Image 831 × 480" paragraphs={[267, 141]} link={['Private dining', '#private']} />
          <InfoColumn title="The candles are low tonight" media="Image 369 × 480" paragraphs={[264, 170]} link={['Reserve a table', '#reserve']} />
        </section>

        <section id="reserve" tabIndex={-1} className="bg-sand px-page py-20 md:py-[120px]">
          <div data-reveal className="mx-auto grid max-w-[960px] gap-5 md:gap-[25px]">
            <h2 className="title-lg text-center"><T>This chair is yours</T></h2>
            <p className="text-center"><T>Send your request on WhatsApp. Your table is booked only when we reply to confirm it.</T></p>
            <ReservationForm />
          </div>
        </section>

        <section id="find-us" className="grid px-page py-20 md:py-[120px] lg:grid-cols-2">
          <Media label="Map 640 × 600" className="h-[422px] lg:h-full lg:min-h-[600px]" />
          <div data-reveal className="bg-maroon px-5 py-[100px] text-cream md:px-20 lg:py-[120px]">
            <h2 className="title-md"><T>Find us</T></h2>
            <dl data-reveal className="mt-20 grid gap-[28px]">
              {CONTACT.map(([label, value]) => (
                <div key={label} className="justify-between gap-6 md:flex">
                  <dt className="text-[14px] font-bold md:text-[16px]"><T>{label}</T></dt>
                  <dd className="md:text-right">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="private" className="grid gap-px lg:grid-cols-2">
          <Tile title="Private dining" link="Enquire" href="#find-us" />
          <Tile title="The menu" link="Discover" href="#menu" />
        </section>
      </main>

      <Footer />
    </>
  );
}
