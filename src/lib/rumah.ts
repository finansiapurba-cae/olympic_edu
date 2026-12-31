import type { Progres, Teks3 } from "../types";
import { sisaMadu } from "./misi";

export type Hiasan = { id: string; harga: number; nama: Teks3; /** letak awal, dalam persen */ letak: [number, number] };

// Harga tetap dan terlihat: tidak ada undian, tidak ada uang sungguhan. Hiasan pertama gratis.
export const HIASAN: Hiasan[] = [
  { id: "matahari", harga: 0, nama: { id: "Bunga matahari", en: "Sunflower", zh: "向日葵" }, letak: [80, 76] },
  { id: "jamur", harga: 20, nama: { id: "Rumah jamur", en: "Mushroom house", zh: "蘑菇屋" }, letak: [62, 82] },
  { id: "lampion", harga: 30, nama: { id: "Lampion", en: "Lantern", zh: "燈籠" }, letak: [85, 28] },
  { id: "buku", harga: 40, nama: { id: "Tumpukan buku", en: "Stack of books", zh: "一疊書" }, letak: [14, 86] },
  { id: "kolam", harga: 50, nama: { id: "Kolam", en: "Pond", zh: "池塘" }, letak: [44, 88] },
  { id: "kupu", harga: 60, nama: { id: "Kupu-kupu", en: "Butterfly", zh: "蝴蝶" }, letak: [70, 48] },
  { id: "bendera", harga: 70, nama: { id: "Bendera pesta", en: "Party flags", zh: "派對彩旗" }, letak: [50, 14] },
  { id: "layang", harga: 80, nama: { id: "Layang-layang", en: "Kite", zh: "風箏" }, letak: [66, 20] },
  { id: "teropong", harga: 100, nama: { id: "Teropong bintang", en: "Telescope", zh: "望遠鏡" }, letak: [88, 60] },
  { id: "kincir", harga: 120, nama: { id: "Kincir angin", en: "Windmill", zh: "風車" }, letak: [88, 50] },
  { id: "pelangi", harga: 150, nama: { id: "Pelangi", en: "Rainbow", zh: "彩虹" }, letak: [40, 26] },
  { id: "roket", harga: 200, nama: { id: "Roket", en: "Rocket", zh: "火箭" }, letak: [12, 56] },
];

export type Rumah = NonNullable<Progres["rumah"]>;
const AWAL: Rumah = { dipakai: 0, punya: ["matahari"], taruh: { matahari: [80, 76] } };
export const rumahDari = (p: Progres): Rumah => p.rumah ?? AWAL;

/** Kendaraan Bibi Terbang juga tersimpan di `punya`, jadi hanya hiasan yang dihitung di sini. */
export const jumlahHiasan = (p: Progres) => HIASAN.filter((h) => rumahDari(p).punya.includes(h.id)).length;

const batas = (n: number) => Math.round(Math.min(94, Math.max(6, n)) * 10) / 10;

export function beli(p: Progres, id: string): Progres {
  const h = HIASAN.find((x) => x.id === id);
  const r = rumahDari(p);
  if (!h || r.punya.includes(id) || sisaMadu(p) < h.harga) return p;
  return {
    ...p,
    activities: (p.activities ?? 0) + 1,
    rumah: { ...r, dipakai: r.dipakai + h.harga, punya: [...r.punya, id], taruh: { ...r.taruh, [id]: h.letak } },
  };
}

export function taruh(p: Progres, id: string, x: number, y: number): Progres {
  const r = rumahDari(p);
  if (!r.punya.includes(id)) return p;
  return { ...p, rumah: { ...r, taruh: { ...r.taruh, [id]: [batas(x), batas(y)] } } };
}

export function simpanHiasan(p: Progres, id: string): Progres {
  const r = rumahDari(p);
  const { [id]: _, ...sisa } = r.taruh;
  return { ...p, rumah: { ...r, taruh: sisa } };
}
