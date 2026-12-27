import type { Kelas, Teks3 } from "../types";
import { englishAdventures } from "./adventures";

// Vocabulary games for grades 1 to 3. A mission starts with the three words of its adventure;
// every level adds words from the same theme. The story always has Bibi as the helper.

export interface Kata { en: string; arti: Teks3; gambar: string; warna?: string }
export type KelasAwal = 1 | 2 | 3;

const warna: Record<string, string> = {
  Red: "#e24d59", Yellow: "#f3bd28", Blue: "#278bdc", Green: "#35a853", Orange: "#f58220",
  Purple: "#8b4fd0", Pink: "#f58ab8", White: "#f8fafc", Black: "#3c4354",
};
/** "Word|meaning in Indonesian|meaning in Chinese|picture" */
const tambahan: Record<number, string> = {
  101: "Green|Hijau|綠色| Orange|Oranye|橘色| Purple|Ungu|紫色| Pink|Merah muda|粉紅色| White|Putih|白色| Black|Hitam|黑色|",
  104: "Four|Empat|四|🐟 Five|Lima|五|🐚 Six|Enam|六|🌟 Seven|Tujuh|七|🦀 Eight|Delapan|八|⛵ Nine|Sembilan|九|🐳",
  110: "Cat|Kucing|貓|🐱 Dog|Anjing|狗|🐶 Duck|Bebek|鴨子|🦆 Cow|Sapi|牛|🐮 Bee|Lebah|蜜蜂|🐝 Pig|Babi|豬|🐷",
  114: "Egg|Telur|蛋|🥚 Milk|Susu|牛奶|🥛 Cake|Kue tart|蛋糕|🍰 Apple|Apel|蘋果|🍎 Cookie|Kue kering|餅乾|🍪 Cheese|Keju|起司|🧀",
  115: "Orange|Jeruk|柳橙|🍊 Banana|Pisang|香蕉|🍌 Grapes|Anggur|葡萄|🍇 Water|Air|水|💧 Strawberry|Stroberi|草莓|🍓 Spoon|Sendok|湯匙|🥄",
  102: "Rabbit|Kelinci|兔子|🐰 Penguin|Pinguin|企鵝|🐧 Fox|Rubah|狐狸|🦊 Bear|Beruang|熊|🐻 Cat|Kucing|貓|🐱 Duck|Bebek|鴨子|🦆 Frog|Katak|青蛙|🐸",
  107: "Hat|Topi|帽子|🎩 Boots|Sepatu bot|靴子|👢 Coat|Mantel|大衣|🧥 Snowman|Manusia salju|雪人|⛄",
  112: "Frog|Katak|青蛙|🐸 Mouse|Tikus|老鼠|🐭 Horse|Kuda|馬|🐴 Tiger|Harimau|老虎|🐯",
  113: "Whale|Paus|鯨魚|🐳 Bear|Beruang|熊|🐻 Crab|Kepiting|螃蟹|🦀 Turtle|Kura-kura|烏龜|🐢",
  116: "Egg|Telur|蛋|🥚 Carrot|Wortel|胡蘿蔔|🥕 Corn|Jagung|玉米|🌽 Pizza|Pizza|披薩|🍕",
  103: "Left|Ke kiri|向左|← Right|Ke kanan|向右|→ Jump|Lompat|跳|⤴",
  105: "Tree|Pohon|樹|🌳 Flower|Bunga|花|🌼 Bird|Burung|鳥|🐦",
  109: "Sun|Matahari|太陽|☀️ Moon|Bulan|月亮|🌙 Star|Bintang|星星|⭐",
  118: "Bed|Tempat tidur|床|🛏️ Door|Pintu|門|🚪 Key|Kunci|鑰匙|🔑",
  122: "Piano|Piano|鋼琴|🎹 Violin|Biola|小提琴|🎻 Trumpet|Terompet|小號|🎺",
};
const gerak = ["↑", "↓", "↻"];

/** All words of a mission, easiest first. The ice race uses the names of its racers. */
export function kataMisi(id: number): Kata[] {
  const misi = englishAdventures.find((a) => a.id === id)!;
  const baru = tambahan[id].split(/ (?=[A-Z])/).reduce<string[]>((semua, x) => {
    // A meaning may start with a capital after a space, so join until the four parts are there.
    if (semua.length && semua[semua.length - 1].split("|").length < 4) semua[semua.length - 1] += " " + x;
    else semua.push(x);
    return semua;
  }, []).map((x) => x.split("|"));
  const semua = [
    ...(id === 102 ? [] : misi.words.map((w, i) => [w, misi.meanings[i][0], misi.meanings[i][2], id === 103 ? gerak[i] : misi.props?.[i] ?? ""])),
    ...baru,
  ];
  return semua.map(([en, arti, zh, gambar], i) => ({
    en, arti: { id: arti, en, zh }, gambar: id === 104 ? gambar.repeat(i + 1) : gambar, ...(id === 101 ? { warna: warna[en] } : {}),
  }));
}

/** words on screen, rounds and (grade 3) the length of each sequence */
export interface Tahap { kata: number; ronde: number; panjang?: number[]; dengar?: boolean }
export const TAHAP: Record<KelasAwal, Tahap[]> = {
  1: [{ kata: 3, ronde: 6 }, { kata: 6, ronde: 8 }, { kata: 9, ronde: 10, dengar: true }],
  2: [{ kata: 3, ronde: 6 }, { kata: 5, ronde: 8 }, { kata: 7, ronde: 8, dengar: true }],
  3: [{ kata: 3, ronde: 4, panjang: [2, 3, 3, 3] }, { kata: 4, ronde: 4, panjang: [3, 3, 4, 4] }, { kata: 6, ronde: 4, panjang: [4, 4, 5, 5], dengar: true }],
};
/** Levels in a mission. Grades 4 to 6 have two sets of three rounds. */
export const jumlahLevel = (kelas: Kelas) => (kelas <= 3 ? 3 : 2);
export const URUTAN = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh"];

/** One story for each mission, told before the first round. */
export const ceritaMisi: Record<number, Teks3> = {
  101: { id: "Balon pesta Rubah terbang! Bantu Bibi menangkapnya dengan keranjang.", en: "Fox’s party balloons flew away! Help Bibi catch them in her basket.", zh: "狐狸的派對氣球飛走了！幫 Bibi 用籃子接住它們。" },
  104: { id: "Kapten lupa kodenya! Bantu Bibi mengumpulkan gambar dengan jumlah yang pas.", en: "The captain forgot the code! Help Bibi collect pictures with the right number.", zh: "船長忘了密碼！幫 Bibi 收集數量正確的圖片。" },
  110: { id: "Konser malam segera mulai. Bantu Bibi menjemput para pemainnya.", en: "The midnight concert starts soon. Help Bibi pick up the band.", zh: "午夜音樂會快開始了，幫 Bibi 去接樂團團員。" },
  114: { id: "Toko roti hampir buka. Bantu Bibi mengumpulkan bahan sarapan.", en: "The bakery is about to open. Help Bibi collect the breakfast food.", zh: "麵包店快開門了，幫 Bibi 收集早餐的食物。" },
  115: { id: "Teman-teman kehausan. Bantu Bibi mengumpulkan isi warung limunnya.", en: "Our friends are thirsty. Help Bibi collect things for the lemonade stand.", zh: "朋友們口渴了，幫 Bibi 收集檸檬水小攤的東西。" },
  102: { id: "Lomba di es sudah selesai. Bantu Bibi membagikan medalinya.", en: "The ice race is over. Help Bibi hand out the medals.", zh: "冰上比賽結束了，幫 Bibi 頒發獎牌。" },
  107: { id: "Angin meniup semuanya di atas salju! Bantu Bibi mencatat urutan finisnya.", en: "The wind blew everything across the snow! Help Bibi write down who finished when.", zh: "風把東西吹過雪地！幫 Bibi 記下抵達終點的順序。" },
  112: { id: "Lomba lompat baru saja selesai. Bantu Bibi menjadi juri.", en: "The great hop has just finished. Help Bibi be the judge.", zh: "跳躍大賽剛結束，幫 Bibi 當裁判。" },
  113: { id: "Semua berenang ke pulau es. Bantu Bibi mencatat siapa yang tiba duluan.", en: "Everyone swam to the iceberg. Help Bibi note who arrived first.", zh: "大家都游到冰山小島了，幫 Bibi 記下誰先到。" },
  116: { id: "Makanan untuk raksasa menggelinding turun bukit! Bantu Bibi mencatat urutannya.", en: "The giant’s lunch rolled down the hill! Help Bibi note the order.", zh: "巨人的午餐滾下山坡了！幫 Bibi 記下順序。" },
  103: { id: "Robot Bibi ingin menari. Susun gerakannya dalam bahasa Inggris.", en: "Bibi’s robot wants to dance. Put its moves together in English.", zh: "Bibi 的機器人想跳舞，用英文排出它的動作。" },
  105: { id: "Kereta Bibi mengikuti jejak di hutan. Susun rutenya dalam bahasa Inggris.", en: "Bibi’s train follows the tracks in the woods. Build its route in English.", zh: "Bibi 的小火車沿著森林足跡前進，用英文排出路線。" },
  109: { id: "Kereta Bibi naik ke langit. Susun rutenya dalam bahasa Inggris.", en: "Bibi’s train climbs into the sky. Build its route in English.", zh: "Bibi 的小火車開上天空，用英文排出路線。" },
  118: { id: "Ada barang yang hilang pagi ini. Susun petunjuk Bibi dalam bahasa Inggris.", en: "Things went missing this morning. Put Bibi’s clues in order in English.", zh: "早上有東西不見了，用英文排好 Bibi 的線索。" },
  122: { id: "Pertunjukan segera mulai. Susun giliran alat musiknya dalam bahasa Inggris.", en: "The show starts soon. Put the instruments in order in English.", zh: "表演快開始了，用英文排好樂器的順序。" },
};
