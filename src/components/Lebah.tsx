/** Maskot lebah kecil untuk jalur belajar dan layar pelajaran. */
export default function Lebah({ ukuran = 70, senang = false, className = "" }: { ukuran?: number; senang?: boolean; className?: string }) {
  return (
    <svg width={ukuran} height={ukuran * 1.1} viewBox="0 0 70 78" className={className} aria-hidden="true">
      <ellipse cx="24" cy="20" rx="12" ry="8" fill="#E0F2FE" transform="rotate(-25 24 20)" />
      <ellipse cx="42" cy="18" rx="12" ry="8" fill="#E0F2FE" transform="rotate(25 42 18)" />
      <ellipse cx="35" cy="46" rx="22" ry="18" fill="#F2B53A" />
      <rect x="25" y="30" width="6" height="33" rx="3" fill="#0F1B33" />
      <rect x="37" y="30" width="6" height="33" rx="3" fill="#0F1B33" />
      <circle cx="50" cy="42" r="4.5" fill="#FFFFFF" />
      <circle cx="51" cy="42" r="2.2" fill="#0F1B33" />
      {senang ? (
        <path d="M46 51 q4.5 5 9 0" stroke="#0F1B33" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M48 53 h7" stroke="#0F1B33" strokeWidth="2.4" strokeLinecap="round" />
      )}
    </svg>
  );
}

/** Ikon kecil untuk bilah status jalur. */
export function IkonApi({ className = "h-5 w-5", mati = false }: { className?: string; mati?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .2 2 1 3 2 3 0-3-1-6 .5-9z" fill={mati ? "#CBD5E1" : "#F97316"} />
      <path d="M12 13c1.2 1.5 2.2 2.4 2.2 4a2.2 2.2 0 0 1-4.4 0c0-1.3.8-2.4 2.2-4z" fill={mati ? "#E2E8F0" : "#FDE68A"} />
    </svg>
  );
}
export function IkonMadu({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 2l8.5 5v10L12 22l-8.5-5V7z" fill="#F2B53A" />
      <path d="M12 6l5 3v6l-5 3-5-3V9z" fill="#FCD34D" />
    </svg>
  );
}
export function IkonHati({ className = "h-5 w-5", kosong = false }: { className?: string; kosong?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z" fill={kosong ? "#CBD5E1" : "#F43F5E"} />
    </svg>
  );
}
