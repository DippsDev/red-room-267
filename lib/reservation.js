// Replace these three before launch. The form stays disabled until the number is real.
export const WHATSAPP_NUMBER = '[PLACEHOLDER]'; // digits only, with country code: 267...
export const MAX_PARTY = 8; // [PLACEHOLDER] largest party accepted online
export const TIMES = ['19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00']; // [PLACEHOLDER] seating times

export const isNumberReady = (number) => /^267\d{7,8}$/.test(number);

// "YYYY-MM-DD HH:mm" in Botswana, whatever the visitor's own time zone is.
export const gaboroneNow = (now = new Date()) =>
  now.toLocaleString('sv-SE', { timeZone: 'Africa/Gaborone' }).slice(0, 16);

const isRealDate = (date) => {
  const parsed = new Date(`${date}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && !isNaN(parsed) && parsed.toISOString().startsWith(date);
};

export function validate({ name, date, time, party }, now = new Date()) {
  const errors = {};
  if (!name?.trim()) errors.name = 'Enter the name for the table.';
  if (!isRealDate(date ?? '')) errors.date = 'Choose a date.';
  else if (date < gaboroneNow(now).slice(0, 10)) errors.date = 'That date has passed. Choose today or later.';
  if (!TIMES.includes(time)) errors.time = 'Choose a time.';
  else if (!errors.date && `${date} ${time}` <= gaboroneNow(now)) errors.time = 'That time has passed. Choose a later one.';
  const guests = Number(party);
  if (!Number.isInteger(guests) || guests < 1 || guests > MAX_PARTY)
    errors.party = `Choose between 1 and ${MAX_PARTY} guests.`;
  return errors;
}

export function whatsappUrl({ name, date, time, party, note }, number = WHATSAPP_NUMBER) {
  const day = new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });
  const lines = [
    'Hello Red Room, I would like to request a table.',
    `Name: ${name.trim()}`,
    `Date: ${day}`,
    `Time: ${time}`,
    `Guests: ${party}`,
  ];
  if (note?.trim()) lines.push(`Note: ${note.trim()}`);
  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join('\n'))}`;
}
