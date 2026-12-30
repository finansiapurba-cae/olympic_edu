import type { Teks3 } from "../../../types";

/** One memory tip per topic, keyed by its English name. Used by the Theory page, lessons and Bibi. */
export const scienceIdeas: Record<string, Teks3> = {};
const idea = (topic: string, id: string, en: string, zh: string) => { scienceIdeas[topic] = { id, en, zh }; };

// Biology
idea("My senses","Kita punya lima indra. Setiap indra mengirim kabar ke otak.","We have five senses. Each one sends news to the brain.","我們有五種感官，每一種都會把消息送到大腦。");
idea("Parts of a plant","Telusuri dari bawah ke atas: akar minum, batang menopang, daun memasak.","Go from bottom to top: roots drink, the stem holds, leaves cook.","從下往上看：根喝水，莖支撐，葉子做養分。");
idea("Animal homes","Rumah hewan cocok dengan tubuh dan kebutuhannya.","An animal's home fits its body and its needs.","動物的家配合牠的身體和需要。");
idea("How animals move","Lihat bagian tubuhnya: sayap, sirip, atau kaki memberi petunjuk.","Look at the body: wings, fins or legs are a clue.","看看身體：翅膀、鰭或腳都是線索。");
idea("What living things need","Semua hewan butuh udara, air, dan makanan. Tumbuhan hijau juga butuh cahaya.","Animals need air, water and food. Green plants need light too.","動物需要空氣、水和食物。綠色植物還需要光。");
idea("Healthy habits","Kebiasaan kecil setiap hari menjaga tubuh tetap kuat.","Small habits every day keep your body strong.","每天的小習慣，讓身體保持強壯。");
idea("Life of a butterfly","Urutannya: telur, ulat, kepompong, kupu-kupu, lalu mulai lagi.","The order is egg, caterpillar, chrysalis, butterfly, then it starts again.","順序是卵、毛毛蟲、蛹、成蟲，然後重新開始。");
idea("What food gives us","Piring yang berwarna-warni biasanya punya banyak jenis zat gizi.","A colourful plate usually holds many kinds of nutrients.","餐盤顏色豐富，營養通常也比較多種。");
idea("Animal groups","Periksa kulitnya, cara bernapasnya, dan cara merawat anaknya.","Check the skin, how it breathes and how it feeds its young.","看皮膚、呼吸方式，還有怎麼餵養寶寶。");
idea("Bones and muscles","Tulang menopang dan melindungi, otot menggerakkan.","Bones support and protect. Muscles make things move.","骨頭支撐和保護，肌肉讓身體動起來。");
idea("Food's journey","Ikuti makanan: mulut, kerongkongan, lambung, usus halus, usus besar.","Follow the food: mouth, food pipe, stomach, small intestine, large intestine.","跟著食物走：口腔、食道、胃、小腸、大腸。");
idea("Habitats of the world","Tanyakan dua hal: seberapa hangat dan seberapa basah tempat itu?","Ask two things: how warm is it, and how wet?","問兩個問題：那裡有多暖？有多濕？");
idea("Breath and blood","Paru-paru mengambil oksigen, darah membawanya, jantung memompanya.","Lungs take in oxygen, blood carries it and the heart pumps it.","肺吸入氧氣，血液運送，心臟負責推動。");
idea("Food chains","Tanda panah berarti \"dimakan oleh\". Kebanyakan rantai dimulai dari tumbuhan atau alga.","The arrow means \"is eaten by\". Most chains start with a plant or algae.","箭頭表示「被……吃」。食物鏈大多從植物或藻類開始。");
idea("How plants make food","Cahaya + air + karbon dioksida menjadi gula + oksigen.","Light + water + carbon dioxide become sugar + oxygen.","光＋水＋二氧化碳，變成糖＋氧氣。");
idea("Cells and microbes","Bakteri adalah sel hidup. Virus bukan sel dan jauh lebih kecil.","Bacteria are living cells. A virus is not a cell and is much smaller.","細菌是活的細胞。病毒不是細胞，而且小得多。");
idea("Survival tricks","Hewan yang bertahan hidup bisa mewariskan sifatnya kepada anaknya.","Animals that survive can pass their traits on to their young.","活下來的動物，能把特徵傳給下一代。");
idea("Body systems","Setiap sistem punya tugas sendiri, tetapi semuanya bekerja bersama.","Each system has its own job, but they all work together.","每個系統有自己的工作，也會互相合作。");

// Chemistry
idea("What is it made of?","Benda adalah barangnya, bahan adalah pembuatnya.","The object is the thing. The material is what it is made from.","物品是東西本身，材料是用來做它的。");
idea("Touch and feel","Tekan, tarik, dan usap untuk mengenali sifat benda.","Press, pull and stroke to find out what something is like.","壓一壓、拉一拉、摸一摸，就知道特性。");
idea("Tastes","Lidah mengenal lima rasa. Jangan mencicipi benda yang tidak dikenal.","The tongue knows five tastes. Never taste something you do not know.","舌頭能分辨五種味道。不認識的東西不要嘗。");
idea("Choosing materials","Pikirkan tugas bendanya dulu, lalu pilih sifat yang cocok.","Think about the job first, then pick the property that fits.","先想它的用途，再選適合的特性。");
idea("Water around us","Es, embun, awan, dan uap semuanya air dalam bentuk berbeda.","Ice, dew, clouds and vapour are all water in different forms.","冰、露水、雲和水蒸氣，都是不同樣子的水。");
idea("A safe little lab","Pakai pelindung dan jangan mencicipi apa pun di laboratorium.","Wear protection and never taste anything in a lab.","做實驗要戴好護具，絕對不要嘗任何東西。");
idea("Changing states","Panas membuat mencair dan menguap. Dingin membuat mengembun dan membeku.","Heat melts and evaporates. Cold condenses and freezes.","加熱會融化和蒸發，變冷會凝結和凝固。");
idea("Solids, liquids and gases","Tanyakan: apakah bentuknya tetap? Apakah volumenya tetap?","Ask: does it keep its shape? Does it keep its volume?","問一問：形狀固定嗎？體積固定嗎？");
idea("Caring for materials","Urutan terbaik: kurangi, pakai ulang, baru daur ulang.","The best order is reduce, reuse, then recycle.","最好的順序是減量、重複使用，再來才是回收。");
idea("Mixtures and solutions","Zat terlarut + pelarut = larutan. Larutan adalah campuran yang merata.","Solute + solvent = solution. A solution is a mixture that is even all through.","溶質＋溶劑＝溶液。溶液是均勻的混合物。");
idea("Separating mixtures","Cari perbedaannya: ukuran, berat, magnet, atau bisa larut.","Look for a difference: size, weight, magnetism or dissolving.","找出不同的地方：大小、輕重、磁性或能不能溶解。");
idea("Gases in the air","Udara adalah campuran: sekitar 78% nitrogen dan 21% oksigen.","Air is a mixture: about 78% nitrogen and 21% oxygen.","空氣是混合物：大約 78% 氮氣和 21% 氧氣。");
idea("Changes in matter","Tanyakan: apakah terbentuk zat baru? Jika ya, itu perubahan kimia, misalnya berkarat dan terbakar.","Ask: is there a new substance? If yes, it is a chemical change, like rusting or burning.","問一問：有沒有新物質？有的話就是化學變化，例如生鏽和燃燒。");
idea("Acids and bases","Di bawah 7 asam, tepat 7 netral, di atas 7 basa. Uji dengan indikator, jangan dicicipi.","Below 7 is acid, 7 is neutral, above 7 is a base. Test with an indicator, never by tasting.","小於 7 是酸，等於 7 是中性，大於 7 是鹼。要用指示劑測試，不可以嘗。");
idea("The world of metals","Tidak semua logam ditarik magnet. Besi iya, emas dan tembaga tidak.","Not every metal is magnetic. Iron is. Gold and copper are not.","不是所有金屬都會被磁鐵吸引。鐵會，金和銅不會。");
idea("Atoms and molecules","Atom seperti huruf, molekul seperti kata.","Atoms are like letters and molecules are like words.","原子像字母，分子像單字。");
idea("Inside an atom","Proton positif, elektron negatif, neutron netral.","Protons are positive, electrons negative, neutrons neutral.","質子帶正電，電子帶負電，中子不帶電。");
idea("Chemical reactions","Atomnya tetap sama, hanya susunannya yang berubah.","The atoms stay the same. Only their arrangement changes.","原子不變，只是重新排列。");

// Physics
idea("How things move","Dorongan dan tarikan bisa membuat benda mulai bergerak atau berhenti.","A push or a pull can start or stop a movement.","推和拉可以讓東西開始動，也可以讓它停下來。");
idea("Light and shadow","Cahaya bergerak lurus. Benda yang menghalanginya membuat bayangan. Jangan menatap Matahari langsung.","Light travels straight. Something in its way makes a shadow. Never look straight at the Sun.","光走直線，被東西擋住就會有影子。不要直接看太陽。");
idea("Sounds around us","Suara bisa keras atau pelan, tinggi atau rendah.","A sound can be loud or quiet, high or low.","聲音可以大或小，也可以高或低。");
idea("Magic magnets","Kutub berbeda tarik-menarik, kutub sama tolak-menolak.","Different poles attract and equal poles repel.","不同極相吸，相同極相斥。");
idea("Measuring tools","Lihat satuannya: cm, kg, °C, detik, atau mL.","Look at the unit: cm, kg, °C, seconds or mL.","看單位：公分、公斤、°C、秒或毫升。");
idea("Day and night","Matahari tidak padam di malam hari. Bumi yang berputar.","The Sun does not go out at night. It is the Earth that turns.","晚上太陽沒有熄滅，是地球在轉動。");
idea("Kinds of forces","Gaya adalah dorongan atau tarikan. Sebagian bekerja tanpa sentuhan.","A force is a push or a pull. Some work without touching.","力就是推或拉，有些力不用接觸也有作用。");
idea("Kinds of energy","Energi tidak hilang, hanya berubah bentuk.","Energy does not disappear. It changes form.","能量不會消失，只會變成別種形式。");
idea("How sound works","Semua bunyi berasal dari getaran.","Every sound starts with a vibration.","所有聲音都來自振動。");
idea("Simple machines","Pesawat sederhana membuat pekerjaan terasa lebih ringan.","A simple machine makes a job feel easier.","簡單機械讓工作變得更輕鬆。");
idea("How light behaves","Memantul berarti berbalik, membias berarti berbelok.","Reflection bounces and refraction bends.","反射是彈回來，折射是轉個彎。");
idea("Electric circuits","Arus hanya mengalir jika jalurnya tertutup. Pakai baterai kecil saja, jangan stopkontak.","Current only flows in a closed loop. Use a small battery only, never a wall socket.","電路要接成一圈，電流才會流動。只能用小電池，不可以碰插座。");
idea("Heat on the move","Dengan sendirinya, panas berpindah dari yang panas ke yang dingin.","By itself, heat moves from hot to cold.","熱會自己從熱的地方傳到冷的地方。");
idea("The solar system","Urutan planet: Merkurius, Venus, Bumi, Mars, Jupiter, Saturnus, Uranus, Neptunus.","The order is Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune.","順序是水星、金星、地球、火星、木星、土星、天王星、海王星。");
idea("Motion and speed","Kelajuan = jarak ÷ waktu.","Speed = distance ÷ time.","速率＝距離÷時間。");
idea("Currents and electromagnets","Tegangan diukur dalam volt (V). Saat rangkaian tertutup, arus mengalir. Arus diukur dalam ampere (A).","Voltage is measured in volts (V). Close the circuit and current flows. Current is measured in amperes (A).","電壓的單位是伏特（V）。電路接通後，電流就會流動。電流的單位是安培（A）。");
idea("Earth, Moon and Sun","Lihat siapa yang di tengah saat gerhana. Jangan menatap Matahari tanpa kacamata gerhana.","In an eclipse, ask who is in the middle. Never look at the Sun without eclipse glasses.","想想日食和月食時誰在中間。沒有日食眼鏡，不可以看太陽。");
idea("Energy sources","Matahari, angin, dan air terus tersedia. Bahan bakar fosil bisa habis.","Sun, wind and water keep coming. Fossil fuels run out.","太陽、風和水源源不絕，化石燃料會用完。");
