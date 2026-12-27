import type { Triple } from "./stories";

type Bloom = {
  seed: string;
  options: string;
  add: string;
  flower: string;
  meaning: Triple;
  sentence: string;
  /** the sentence in Indonesian and English */
  arti: [string, string];
  above?: boolean;
};

// Visual components, not etymologies. Options are single Traditional characters.
export const blooms: Bloom[] = [
  {seed:"木", options:"日木田", add:"木", flower:"林", meaning:["Hutan kecil","Grove","一群樹"], sentence:"小鳥飛進樹林。", arti:["Burung kecil terbang ke dalam hutan.","The little bird flies into the woods."]},
  {seed:"日", options:"月子力", add:"月", flower:"明", meaning:["Terang","Bright","光線充足"], sentence:"今天的月亮很明亮。", arti:["Bulan hari ini terang sekali.","The moon is very bright today."]},
  {seed:"女", options:"青鳥子", add:"子", flower:"好", meaning:["Baik","Good","很棒"], sentence:"今天的天氣很好。", arti:["Cuaca hari ini bagus.","The weather is nice today."]},
  {seed:"田", options:"力月日", add:"力", flower:"男", meaning:["Laki-laki","Male","和女性相對"], sentence:"那個男孩在跑步。", arti:["Anak laki-laki itu sedang berlari.","That boy is running."], above:true},
  {seed:"口", options:"木鳥火", add:"鳥", flower:"鳴", meaning:["Berkicau","Chirp","鳥叫"], sentence:"早上可以聽到鳥鳴。", arti:["Pagi hari kita bisa mendengar kicau burung.","In the morning you can hear birds singing."]},
  {seed:"言", options:"日田青", add:"青", flower:"請", meaning:["Silakan","Please","禮貌用語"], sentence:"請坐。", arti:["Silakan duduk.","Please sit down."]},
  {seed:"火", options:"月火子", add:"火", flower:"炎", meaning:["Panas sekali","Scorching","非常熱"], sentence:"夏天很炎熱。", arti:["Musim panas panas sekali.","Summer is scorching hot."], above:true},
  {seed:"木", options:"林日力", add:"林", flower:"森", meaning:["Hutan lebat","Dense woods","很多樹"], sentence:"森林裡有小鹿。", arti:["Di hutan ada rusa kecil.","There is a little deer in the forest."], above:true},
  {seed:"女", options:"鳥月馬", add:"馬", flower:"媽", meaning:["Ibu","Mom","母親"], sentence:"媽媽喜歡喝茶。", arti:["Ibu suka minum teh.","Mom likes to drink tea."]},
  {seed:"日", options:"日青生", add:"生", flower:"星", meaning:["Bintang","Star","天上的亮點"], sentence:"夜空有很多星星。", arti:["Langit malam punya banyak bintang.","There are many stars in the night sky."], above:true},
  {seed:"山", options:"石田鳥", add:"石", flower:"岩", meaning:["Batu","Rock","大石頭"], sentence:"海邊有一塊岩石。", arti:["Di tepi laut ada sebuah batu besar.","There is a big rock by the sea."], above:true},
  {seed:"口", options:"子馬石", add:"馬", flower:"嗎", meaning:["Penanda pertanyaan","Question particle","用來問問題"], sentence:"你喜歡看書嗎？", arti:["Apakah kamu suka membaca buku?","Do you like reading books?"]},
];
