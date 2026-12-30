'use client';

import { useEffect, useRef, useState } from 'react';
import { MAX_PARTY, TIMES, WHATSAPP_NUMBER, gaboroneNow, isNumberReady, validate, whatsappUrl } from '@/lib/reservation';
import { BUTTON } from '@/components/styles';
import { useT } from '@/components/T';

const FIELD = `mt-[.3rem] block min-h-12 w-full border border-maroon bg-transparent px-[.8rem] py-[.6rem]
  text-[16px] font-normal text-maroon normal-case aria-invalid:border-2`;

function Field({ label, name, error, as: Tag = 'input', ...props }) {
  const t = useT();
  return (
    <label className="block font-bold">
      {t(label)}
      <Tag name={name} required aria-invalid={Boolean(error)} aria-describedby={`${name}-error`} className={FIELD} {...props} />
      <span id={`${name}-error`} className="block normal-case">{t(error)}</span>
    </label>
  );
}

export default function ReservationForm() {
  const t = useT();
  const form = useRef(null);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [today, setToday] = useState(''); // Set in the browser, because the page is built ahead of time.
  const open = isNumberReady(WHATSAPP_NUMBER);

  useEffect(() => setToday(gaboroneNow().slice(0, 10)), []);

  function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form.current));
    const found = validate(data);
    setErrors(found);
    const [firstBad] = Object.keys(found);
    if (firstBad) return form.current.elements[firstBad].focus();
    setSent(true);
    location.href = whatsappUrl(data);
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="grid w-full grid-cols-2 gap-x-5 gap-y-4 max-[420px]:grid-cols-1">
      <Field label="Name" name="name" autoComplete="name" maxLength={80} error={errors.name} />
      <Field label="Date" name="date" type="date" min={today || undefined} error={errors.date} />
      <Field label="Time" name="time" as="select" error={errors.time}>
        <option value="">{t('Choose')}</option>
        {TIMES.map((time) => <option key={time}>{time}</option>)}
      </Field>
      <Field label="Guests" name="party" as="select" error={errors.party}>
        <option value="">{t('Choose')}</option>
        {Array.from({ length: MAX_PARTY }, (_, i) => <option key={i}>{i + 1}</option>)}
      </Field>
      <label className="col-span-full block font-bold">
        {t('Allergies or occasion (optional)')}
        <textarea name="note" rows={2} maxLength={400} className={FIELD} />
      </label>
      <button disabled={!open || !today} className={`${BUTTON} col-span-full justify-self-center mt-[15px]`}>{t('Request on WhatsApp')}</button>
      <p role="status" className="col-span-full text-center">
        {!open && t('Online requests are not open yet.')}
        {sent && t('Opening WhatsApp. Press send there to finish your request.')}
      </p>
      <noscript className="col-span-full"><p>This form needs JavaScript. Please call us instead.</p></noscript>
    </form>
  );
}
