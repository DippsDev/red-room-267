// Grey stand-ins. Replace each one with an <Image>, <video> or logo of the same size.
export function Media({ label, dark, className = '' }) {
  return (
    <div role="img" aria-label={`Placeholder: ${label}`}
      className={`grid place-items-center p-4 text-center ${dark ? 'bg-media-dark text-transparent' : 'bg-media text-black'} ${className}`}>
      {label}
    </div>
  );
}

export function Logo({ className = 'h-20 w-40' }) {
  return <span className={`grid place-items-center border border-dashed border-current text-[14px] font-bold ${className}`}>Logo</span>;
}
