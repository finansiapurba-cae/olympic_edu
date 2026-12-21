import bee from "../assets/bee.webp";

export default function Lebah({ ukuran = 70, className = "" }: { ukuran?: number; className?: string }) {
  return <img src={bee} width={ukuran} height={ukuran} alt="" className={className} />;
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
