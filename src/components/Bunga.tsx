/** Pertumbuhan tiap bunga mengikuti jumlah simpul unik yang sudah selesai. */
const warna = ["#ff9a19", "#ff6687", "#935cf7", "#36b5fb", "#ff7549"];

export default function Bunga({ nomor, selesai, total }: { nomor: number; selesai: number; total: number }) {
  const mekar = selesai === total;
  const tinggi = 54 - 32 * Math.min(1, selesai / (total - 1));
  const kelopak = nomor % 2 ? 8 : 6;
  const isi = warna[(nomor - 1) % warna.length];
  return (
    <svg viewBox="0 0 72 80" aria-hidden="true">
      <ellipse cx="36" cy="75" rx="21" ry="4" fill="#1f5676" opacity=".12"/>
      <path d="M17 53h38l-4 17q-1 5-6 5H27q-5 0-6-5Z" fill="#d76937"/>
      <path d="M19 56h29l-3 14q-1 3-4 3H27q-4 0-5-4Z" fill="#f79051"/>
      <rect x="13" y="48" width="46" height="11" rx="4" fill="#f48348"/>
      <rect x="15" y="49" width="38" height="7" rx="3" fill="#ffb16a"/>
      <ellipse cx="36" cy="49" rx="20" ry="4" fill="#814521"/>
      {selesai === 0 ? (
        <path d="M31 48q-4-9 10-12 3 14-10 12" fill="#ffc533" stroke="#e99518" strokeWidth="2"/>
      ) : (
        <>
          <path d={`M36 49V${tinggi}`} stroke="#268957" strokeWidth="4" strokeLinecap="round"/>
          <path d="M36 47Q16 48 14 32Q33 29 36 47" fill="#36b86a"/>
          <path d="M36 42Q36 25 57 26Q55 43 36 42" fill="#7ac835"/>
          <path d="M23 38l12 9m3-6 11-9" fill="none" stroke="#138159" strokeWidth="2" strokeLinecap="round"/>
          {mekar ? (
            <g transform="translate(36 21)">
              {Array.from({length: kelopak}, (_, i) => (
                <ellipse key={i} cy="-12" rx="7.5" ry="10" fill={isi} transform={`rotate(${360 * i / kelopak})`} />
              ))}
              <circle r="11" fill="#ffd341" stroke="#fff2b0" strokeWidth="2"/>
              <path d="M-4-2v2m8-2v2m-6 4q2 2 4 0" stroke="#54311c" strokeWidth="2" strokeLinecap="round" fill="none"/>
            </g>
          ) : selesai > 1 && (
            <ellipse cx="36" cy={tinggi - 4} rx={5 + selesai} ry={6 + selesai} fill={isi} />
          )}
        </>
      )}
    </svg>
  );
}
