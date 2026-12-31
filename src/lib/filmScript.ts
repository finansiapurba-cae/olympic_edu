import { translate } from "./bibi";
import { mathModels } from "../data/theoryMath";
import type { Bahasa } from "../types";
import type { FilmPlan } from "./theoryFilm";

export interface Line { text:string; lang:Bahasa; speech?:string }
export interface Script { cuts: Line[][]; answer:string; choices:string[] }

// Spoken instructions use the very same input as the diagram. Describe the action
// before showing the answer, especially when a learner cannot yet read the notation.
function coach(topic:string,n:number,lang:Bahasa){
  const say=translate(lang);
  switch(topic){
    case "Subtraction":return say(`Kita punya 8 tetes. Coret ${n} dari belakang. Yang masih senyum ada berapa?`,`Start at eight. Cross out ${n} drops from the end. Count the smiles that stay!`,`先數八滴，從最後劃掉${n}滴。數數還有幾個笑臉！`);
    case "Addition":return say(`Mulai dari tiga, lalu maju ${n} langkah. Satu tetes emas, satu langkah, ya!`,`Start at three. Count on ${n} more, one for each gold drop.`,`從三開始，往上數${n}個，每滴金色水滴數一次。`);
    case "Missing addends":return say(`Yuk, hitung dari ${8-n} sampai 8. Tiap langkah mengisi satu tetes yang hilang.`,`Count up from ${8-n} to 8. Each step fills one missing drop.`,`從${8-n}數到八。每一步補上一滴。`);
    case "Numbers":return say(`Ada satu tetes biru. Yuk, hitung bareng ${n} tetes emasnya!`,`One blue drop. Count it together with the ${n} gold ones.`,`一滴藍色的水，還有${n}滴金色的水。一起數數看。`);
    case "Number patterns":case "Sequences":return say(`Dari ${n} ke ${n+3}, kita lompat tiga. Nah, dari ${n+6} lompat tiga lagi!`,`From ${n} to ${n+3} is a jump of three. Take the same jump after ${n+6}.`,`從${n}到${n+3}，跳了三格。再從${n+6}往前跳三格。`);
    case "Frog jumps":return say(`Mulai di ${n}. Hop, sampai di ${n+2}! Ayo, lompat dua lagi!`,`Start at ${n}. Your first hop lands on ${n+2}. Now hop two more!`,`從${n}出發。第一跳到了${n+2}，再跳兩格！`);
    case "Comparing numbers":case "Integers":return say("Mulai dari titik biru. Hitung lompatannya ke kanan. Titik awalnya jangan ikut dihitung, ya.","Start on blue. Count the jumps to the right, leaving out the starting point.","從藍點開始，只數向右跳的次數。起點不算。");
    case "Place value":case "Making numbers":return say(`Ada ${n} puluhan, jadi ${10*n}. Tinggal tambah tiga satuan.`,`You have ${n} tens. That makes ${10*n}. Add three loose ones.`,`有${n}個十，也就是${10*n}。再加三個一。`);
    case "Number sentences":return say(`Yang kiri nilainya ${n+3}. Di kanan sudah ada satu, jadi kurangi satu.`,`The left side makes ${n+3}. There is already one on the right. Take one away.`,`左邊合起來是${n+3}。右邊已經有一，要減掉一。`);
    case "Word problems":return say(`Baris pertama ada lima bunga. Tambah ${n} bunga lagi dari baris kedua.`,`Five flowers in row one. Count on ${n} more in row two.`,`第一排五朵花，再數第二排的${n}朵。`);
    case "Order and position":return say(`Sebelum kursi biru ada ${n} kursi. Kursi birunya ikut dihitung juga, ya!`,`There are ${n} seats before the blue one. Count one more for the seat itself.`,`藍色座位前面有${n}個座位。別忘了再加自己這一個。`);
    case "Calendar":case "Days of the week":return say(`Dari ${7+n} hari, lingkari tujuh hari pertama. Sisa berapa hari?`,`Out of ${7+n} days, circle the first seven. How many are left?`,`在${7+n}天裡圈出前七天。還剩幾天？`);
    case "Telling time":case "Break times":case "Time":return say(`Mulai jam delapan. Jarum panjangnya maju ${n} langkah besar. Yuk, hitung lima-lima!`,`Start at eight. The minute hand moves ${n} big steps. Count in fives.`,`從八點開始，長針走${n}大格。五個五個數。`);
    case "Shop change":case "Money":return say(`Kamu punya sepuluh koin. Dipakai belanja ${n+2}. Sisanya berapa?`,`Start with ten coins. Spend ${n+2}. Count the coins you keep.`,`從十枚硬幣裡花掉${n+2}枚，再數剩下的。`);
    case "Odd and even numbers":return say("Pasangkan tetes biru dua-dua. Nah, tetes emas jadi teman untuk yang terakhir!","Pair up the blue drops. The gold drop completes the last pair.","把藍色水滴兩兩配對。金色水滴剛好補上最後一對。");
    case "Grouping":case "Sock pairs":case "Multiplication":case "Train carriages":case "Garden tiles":case "Geometry":case "Area":case "Multiples":case "Counting":{
      const width=["Grouping","Sock pairs"].includes(topic)?2:["Multiplication","Train carriages"].includes(topic)?4:topic==="Counting"?3:topic==="Multiples"?6:5;
      return say(`Satu baris isinya ${width}. Kita punya ${n} baris. Tiap baris, tambah ${width} lagi.`,`Each row has ${width}. We need ${n} rows. Count by ${width} each time.`,`每排有${width}個，一共有${n}排。每多一排就加${width}。`);
    }
    case "Halves":return say("Lihat, dua barisnya sama panjang! Setengahnya berarti satu baris saja.","The two rows match! For half the total, count only one row.","兩排一樣長！想知道一半是多少，只要數一排。");
    case "Division":case "Party portions":case "Unit prices":return say("Ada tiga baris yang sama panjang. Hitung satu baris saja, itulah satu bagian.","See the three equal rows? Count just one row to find one share.","三排一樣長。數一排就知道一份是多少。");
    case "Units of length":case "Ribbon lengths":case "Units of weight":{
      const mass=topic==="Units of weight", amount=n*(mass?1000:100),extra=mass?50:20;
      return say(`Setelah diubah, jadi ${amount}. Satuannya sudah sama, tinggal tambah ${extra}.`,`After converting, we have ${amount}. Now the units match, so add ${extra}.`,`換算後得到${amount}。現在單位一樣了，再加${extra}。`);
    }
    case "Adding consecutive numbers":case "Consecutive numbers":return say(`Gabungkan ${n} dan ${n+2}, jadi ${2*n+2}. Angka tengahnya, ${n+1}, jangan lupa ditambah!`,`Pair ${n} and ${n+2} to make ${2*n+2}. Add the middle number, ${n+1}.`,`先把${n}和${n+2}配成${2*n+2}。再加中間的${n+1}。`);
    case "Simple fractions":case "Fractions":case "Probability":return say("Ada enam potong yang sama besar. Hitung yang emas, lalu tulis di atas angka enam.","Six equal slices make the whole. Count the gold ones and put that count over six.","一共有六等份。數數金色部分，把數量寫在六的上方。");
    case "Ages":return say(`Mulai dari ${n+4} tahun. Kakak lebih tua tiga tahun, jadi tambah tiga.`,`Start at age ${n+4}. Add the three extra years to find your sister’s age.`,`從${n+4}歲開始，加上相差的三歲，就是姊姊的年紀。`);
    case "Posts and gaps":return say(`Ada ${n+2} tiang. Tiang pertama belum punya sela. Jadi, hitung mulai dari tiang kedua.`,`We have ${n+2} posts. The first one makes no gap. Count the others.`,`有${n+2}根柱子。第一根前面沒有空隙，從第二根開始數。`);
    case "Rounding":return say(`Angka satuannya ${n+1}. Sudah sampai lima belum? Dari situ kita tahu naik atau turun.`,`The ones digit is ${n+1}. Compare it with five to choose the nearer ten.`,`個位數是${n+1}，跟五比一比，再選最接近的整十數。`);
    case "Perimeter":case "Perimeter and area":case "Fencing a garden":return say(`Dua sisinya ${n+1} dan 3. Kalau digabung, jadi ${n+4}. Satu putaran penuh berarti dua kalinya.`,`Two sides measure ${n+1} and 3. Together that’s ${n+4}. Double it to go all the way around.`,`兩邊長${n+1}和三，加起來是${n+4}。再乘二就是一圈。`);
    case "Arithmetic":case "Order of operations":return say(`Kali dulu, ya. ${n+1} kali 3 jadi ${3*n+3}. Habis itu baru tambah 5.`,`First multiply ${n+1} by 3 to get ${3*n+3}. Now add 5.`,`先算${n+1}乘三，得到${3*n+3}，再加五。`);
    case "Comparing fractions":return say("Ambil satu potong emas. Yang emas tinggal berapa per delapan?","Take away one gold slice. How many eighths are still gold?","拿走一塊金色的。剩下的金色部分是八分之幾？");
    case "Division with remainders":return say(`Dua kelompok isi enam sudah memakai dua belas. Kalau ${12+n} dikurangi dua belas, sisanya berapa?`,`Two groups of six use up twelve. Take twelve away from ${12+n}.`,`兩組各六個，用掉十二個。從${12+n}減去十二。`);
    case "Handshakes":return say(`Totalnya ${(n+2)*(n+1)} hitungan. Tapi tiap salaman terhitung dua kali, jadi bagi dua.`,`We counted ${(n+2)*(n+1)} times. Every handshake appeared twice, so halve that count.`,`數了${(n+2)*(n+1)}次，每次握手都算了兩次，所以要除以二。`);
    case "Counting shapes":return say(`Ada ${n+1} garis tegak. Pilih dua. Kalau dibalik, bentuknya sama saja, jadi bagi dua.`,`We have ${n+1} vertical lines. Pick two. Reversing the pair gives the same rectangle, so divide by two.`,`有${n+1}條直線。選兩條，對調後是同一個長方形，所以要除以二。`);
    case "Last digit":return say(`Kalikan ${n} dengan 3. Lihat angka paling kanannya saja.`,`Multiply ${n} by three. Read only the digit on the right.`,`把${n}乘三，只看答案最右邊的一位。`);
    case "Counting digits":return say(`Sembilan halaman pertama pakai sembilan angka. Halaman sisanya butuh ${2*n} angka lagi.`,`The first nine pages use nine digits. Add ${2*n} digits for the remaining pages.`,`前九頁用了九個數字。後面還要加${2*n}個數字。`);
    case "LCM":return say(`Lompat ${2*n} sebanyak tiga kali. Lalu coba lompat ${3*n} dua kali. Wah, berhentinya di tempat yang sama!`,`Take three jumps of ${2*n}. Then try two jumps of ${3*n}. Both land on the same minute!`,`跳三次${2*n}，或跳兩次${3*n}，都到同一分鐘！`);
    case "GCF":return say("Baris pendek muat pas dua kali di baris panjang. Jadi, hitung kotak di baris pendek saja.","The short row fits exactly twice into the long row. Count the squares in the short row.","長的一排剛好是短的兩倍。數數短的那排有幾格。");
    case "Factors":case "Prime numbers":return say("Semua kotak harus terpakai, jangan ada sisa. Hitung satu baris untuk mengisi yang kosong.","Use every square with none left over. Count across one row to fill the box.","每格都要用到，不能剩下。數一排就能填出方框。");
    case "Roman numerals":return say("Cari huruf V dulu. Kalau I ada di kanannya, tambah. Kalau di kirinya, kurangi.","Look for V first. Add the ones on the right. Subtract a one just before V.","先找 V，右邊的 I 要加，緊靠 V 左邊的 I 要減。");
    case "Angles":return say(`Sudut birunya ${n*30} derajat. Kurangi 180 dengan itu, ketemu sudut emasnya!`,`The blue part is ${n*30} degrees. Take that away from 180 to find the gold part.`,`藍色是${n*30}度。用一百八十度減掉它，就得到金色的角。`);
    case "Equivalent fractions":case "Multiplying fractions":return topic==="Equivalent fractions"?
      say(`Enam potong menjadi dua belas. Gandakan juga ${n} bagian emas.`,`Six slices become twelve. Double the ${n} gold pieces too.`,`六塊變成十二塊，金色的${n}塊也要加倍。`):
      say(`Penyebutnya menjadi 2 kali 6. Simpan angka ${n} di atas.`,`The bottom becomes two times six. Keep ${n} on top.`,`分母變成二乘六，分子還是${n}。`);
    case "Adding fractions":return say(`Sudah ada ${n} potong, tambah dua potong lagi. Tiap potong tetap seperdelapan.`,`Add two slices to the first ${n}. Each piece is still an eighth.`,`在原來${n}塊上再加兩塊，每塊仍然是八分之一。`);
    case "Decimals":return say(`Tambahkan ${n} dan 7 persepuluhan. Kalau sudah sepuluh, jadi satu utuh.`,`Add ${n} tenths and seven tenths. Each set of ten tenths makes a whole.`,`把${n}個十分之一和七個十分之一合起來。滿十個就進一。`);
    case "Composite area":return say(`Yang kiri ada enam kotak, yang kanan ${n*2}. Tinggal dijumlahkan!`,`Six squares on the left and ${n*2} on the right. Add the two areas.`,`左邊六格，右邊${n*2}格。把兩邊的面積加起來。`);
    case "Volume of a cube":case "3D shapes":case "Volume of a cuboid":case "Tank volume":{
      const layer=["Volume of a cuboid","Tank volume"].includes(topic)?12:n*n;
      return say(`Satu lapisan isinya ${layer} kubus kecil. Tumpuk sampai ${n} lapis!`,`One layer holds ${layer} little cubes. Stack ${n} layers just like it.`,`每層有${layer}個小方塊。把相同的方塊疊成${n}層。`);
    }
    case "Speed":case "Cycling distances":return say(`Satu jam bisa 12 kilometer. Kalau ${n} jam? Tinggal dikalikan!`,`One hour covers twelve kilometers. Count ${n} groups of twelve.`,`一小時騎十二公里，算算${n}個十二是多少。`);
    case "Class surveys":case "Percentages":return say(`Satu potong emas artinya empat anak. Jadi, hitung empat kali ${n}.`,`Each gold slice stands for four children. Multiply four by ${n}.`,`每一塊金色代表四個孩子。算算四乘${n}。`);
    case "Discount hunt":case "Discounts":return say(`Bagian biru itu potongan harganya, ${n*10} koin. Dari seratus, tinggal bayar berapa?`,`The blue part saves you ${n*10} coins. Subtract that from a hundred to find what you pay.`,`藍色部分省下${n*10}元。從一百元減掉這筆錢。`);
    case "Ratios":case "Juice ratios":return say(`Jusnya ${n} bagian. Airnya dua kali lipat, jadi berapa, ya?`,`Start with ${n} measures of juice. Double that number to find how much water to add.`,`果汁有${n}份，水是果汁的兩倍。`);
    case "Averages":case "Statistics":case "Average scores":return say(`Kalau dijumlah jadi ${15+3*n}. Sekarang bagi rata jadi tiga.`,`The three scores add up to ${15+3*n}. Share the total equally among three.`,`三個分數加起來是${15+3*n}。再平均分成三份。`);
    case "Square roots":case "Cube roots":case "Powers":return say("Hitung satu sisinya dulu. Persegi itu sisi kali sisi. Kubus itu sisi kali sisi kali sisi.","Count along one edge. Use the same length twice for a square or three times for a cube.","數一條邊。正方形的邊長乘兩次，正方體的邊長乘三次。");
    case "Map scales":case "Map scale":return say("Seratus ribu sentimeter itu sama dengan satu kilometer. Jadi, satu senti di peta berarti satu kilometer.","A hundred thousand centimeters make one kilometer. Match each map centimeter to a kilometer.","十萬公分等於一公里。地圖上一公分代表一公里。");
    case "Flow rate":return say(`Tiap menit keluar tiga liter. Kalau ${n} menit, tinggal dikalikan.`,`Three liters arrive every minute. Multiply by ${n} minutes.`,`每分鐘有三公升，乘以${n}分鐘。`);
    case "Dividing fractions":return say("Satu potong emas itu satu kelompok. Ada berapa kelompok, ya?","Every gold slice is one group. How many groups fit?","每個金色小塊就是一組。數數看有幾組。");
    case "Working together":return say(`Dua tambah tiga, jadi lima tetes tiap menit. Sekarang kalikan ${n}.`,`Two plus three makes five drops a minute. Now multiply by ${n}.`,`二加三是五，每分鐘五滴。再乘以${n}。`);
    case "Area of a circle":case "Circumference":case "Volume of a cylinder":{
      const factor=topic==="Area of a circle"?n*n:topic==="Circumference"?2*n:4*n;
      return say(`Hitung dulu angka selain pi. Dapat ${factor}. Baru kalikan 3,14.`,`Work out the part without pi first. That makes ${factor}. Multiply by three point one four.`,`先算圓周率以外的部分，得到${factor}。再乘三點一四。`);
    }
    case "Coordinates":return say(`Ke kanan ${n} langkah, lalu naik ${6-n}. Jangan sampai terbalik, ya!`,`Move ${n} right, then ${6-n} up. Keep the numbers in that order.`,`向右${n}格，再向上${6-n}格。依照這個順序記下來。`);
    case "Inverse proportion":return say(`Bagi enam puluh kartu untuk ${n} pemain. Cek lagi pakai perkalian, ya.`,`Share sixty cards among ${n} players. Check your answer by multiplying back.`,`把六十張牌平均分給${n}人。再用乘法檢查。`);
    case "Savings interest":return say(`Satu persen dari 200 itu dua. Jadi, tinggal ${n} kali dua.`,`One percent of two hundred is two. Take ${n} lots of two.`,`兩百的百分之一是二。再算${n}個二。`);
    case "Combined average":return say(`Dua anak totalnya dua belas, tiga anak lagi totalnya ${3*(n+4)}. Jumlahkan semua, lalu bagi lima.`,`The first two score twelve together. The other three score ${3*(n+4)} together. Divide the combined total by five.`,`前兩人合計十二分，另外三人合計${3*(n+4)}分。把總分除以五。`);
    case "How many more?":return say(`Mulai dari ${n}. Berapa langkah lagi sampai sembilan?`,`Start at ${n}. Count how many jumps it takes to reach nine.`,`從${n}開始，數數看要跳幾下才到九。`);
    case "Counting legs":return say(`Kaki bebeknya ada ${n*2}. Tambah empat kaki kucing.`,`The ducks have ${n*2} legs in all. Add four for the cat.`,`鴨子共有${n*2}條腿，再加上小貓的四條腿。`);
    case "Number neighbours":return say(`Cari angka ${n+2}. Lompat satu langkah ke kanan!`,`Find ${n+2}. Hop one space to the right.`,`找到${n+2}，往右跳一格。`);
    case "On and off the bus":return say(`Sekarang ada ${8+n} orang. Eh, dua orang turun! Mundur dua langkah.`,`Now there are ${8+n} riders. Two get off. Count back two steps.`,`現在有${8+n}位乘客。兩位下車了，往回數兩格。`);
    case "Mystery fruit":return say(`Dua buah ini jadi ${n+3}. Apelnya tiga, sisanya pisang!`,`Both fruits add up to ${n+3}. Take away three for the apple to find the banana.`,`兩種水果合起來是${n+3}。扣掉蘋果的三，就是香蕉的數字。`);
    case "Double it":return say(`Satu baris ada ${n+1}. Tambah satu baris lagi yang sama persis.`,`There are ${n+1} in one row. Add another row just like it.`,`一排有${n+1}個，再加上一樣多的一排。`);
    case "Counting wheels":return say(`Roda sepedanya ada empat. Tambah ${n*3} roda dari sepeda roda tiga.`,`Start with four bicycle wheels. Add ${n*3} tricycle wheels.`,`兩輛腳踏車有四個輪子，再加上三輪車的${n*3}個輪子。`);
    case "Number machine":return say(`Mesin melipatduakan ${n}, jadi ${2*n}. Habis itu tambah tiga.`,`The machine doubles ${n} to make ${2*n}. Now add three.`,`機器把${n}變成兩倍，得到${2*n}，再加三。`);
    case "Film length":return say(`Sampai jam empat butuh lima belas menit. Masih ada ${5*n} menit lagi.`,`It takes fifteen minutes to reach four o'clock. Count another ${5*n} minutes.`,`到四點還有十五分鐘，接著再數${5*n}分鐘。`);
    case "Digit cards":return say(`Biar paling besar, taruh ${n+2} di depan. Kalau dibalik, jadi paling kecil. Selisihnya berapa?`,`Put ${n+2} first for the largest number. Reverse the digits for the smallest. Subtract the two.`,`把${n+2}放在最前面，排出最大的數。倒過來就是最小的數。兩數相減。`);
    case "The missing angle":return say(`Dua sudutnya digabung jadi ${80+n*10} derajat. Kurang berapa lagi supaya jadi garis lurus?`,`Two angles add up to ${80+n*10} degrees. How much more makes a straight line?`,`兩個角加起來是${80+n*10}度，還差幾度才是一直線？`);
    case "How many boats?":return say(`${n} perahu sudah penuh. Masih ada satu anak yang menunggu, jadi tambah satu perahu.`,`${n} boats are full. One child is waiting. Add one more boat.`,`${n}艘船都坐滿了，還有一個小朋友在等。再加一艘船。`);
    case "Chickens and goats":return say(`Kakinya lebih ${n*2} dari kaki enam ayam. Tiap kelebihan dua kaki, berarti ada satu kambing.`,`We have ${n*2} more legs than six chickens. Each extra pair means one goat.`,`比六隻雞多了${n*2}條腿。每多一雙，就代表有一隻羊。`);
    case "Fractions of an amount":return say(`Satu potong isinya lima. Ambil ${n} potong, lalu hitung lima-lima.`,`Each slice stands for five. Take ${n} slices and count by fives.`,`每一份有五個，拿${n}份，五個五個數。`);
    case "Path around a pool":return say(`Luas semuanya ${(n+3)*4}. Kolamnya ${(n+1)*2}. Sisanya itulah jalannya.`,`The outside rectangle covers ${(n+3)*4} squares. Take away the pool's ${(n+1)*2} squares.`,`外面的大長方形有${(n+3)*4}格。扣掉泳池的${(n+1)*2}格。`);
    case "Balance the scales":return say(`Ambil empat kilogram dulu, sisa ${3*n}. Lalu bagi rata ke tiga kotak.`,`Take off four kilograms. That leaves ${3*n}. Share that weight equally among three boxes.`,`拿掉四公斤，剩下${3*n}公斤，平均分成三箱。`);
    case "Meeting in the middle":return say(`Tiap jam, jaraknya berkurang seratus kilometer. Jadi, ${100*n} dibagi seratus.`,`The gap shrinks by a hundred kilometers each hour. Divide ${100*n} by a hundred.`,`每小時距離縮短一百公里，把${100*n}除以一百。`);
    case "Polygon diagonals":return say(`Tiap sudut punya ${n} diagonal, dan ada ${n+3} sudut. Tiap garis terhitung dua kali, jadi hasilnya bagi dua.`,`Count ${n} diagonals at each of ${n+3} corners. Halve the total because you counted each line twice.`,`每個頂點能畫${n}條對角線，共有${n+3}個頂點。每條線算了兩次，所以要除以二。`);
    default:throw Error("Missing animated example for "+topic);
  }
}

// Keep the printed equation intact and pronounce its symbols in the selected language.
export function sayMath(value:string,language:Bahasa){
  const tr=translate(language);
  const fraction=(a:string,b:string)=>tr(a+" per "+b,a+" over "+b,b+"分之"+a);
  return value.replace(/08:(\d\d)/g,(_,m)=>tr("pukul delapan lewat "+Number(m)+" menit","eight "+(Number(m)<10?"oh ":"")+Number(m),"八點"+Number(m)+"分"))
    .replace(/(\d+)%/g,(_,n)=>language==="zh"?"百分之"+n:n+"%")
    .replace(/→\s*(\d+)\s*↑\s*(\d+)/g,(_,x,y)=>tr(x+" ke kanan, "+y+" ke atas",x+" right, "+y+" up","向右"+x+"格，再向上"+y+"格"))
    .replace(/(\d+)\/(\d+)/g,(_,a,b)=>fraction(a,b))
    .replace(/(\d+)\.(\d+)/g,(_,a,b)=>a+tr(" koma "," point ","點")+b.split("").join(" "))
    .replace(/km\/h/g,tr(" kilometer per jam "," kilometers per hour ","公里每小時"))
    .replace(/L\/min/g,tr(" liter per menit "," liters per minute ","公升每分鐘"))
    .replace(/\b(cm|km|kg|m|g|h|L|min)\b/g,s=>({
      cm:tr("sentimeter","centimeters","公分"),km:tr("kilometer","kilometers","公里"),kg:tr("kilogram","kilograms","公斤"),
      m:tr("meter","meters","公尺"),g:tr("gram","grams","公克"),h:tr("jam","hours","小時"),L:tr("liter","liters","公升"),min:tr("menit","minutes","分鐘"),
    }[s]!))
    .replace(/\s*·\s*□/g,"").replace(/\s*[→…≈]+\s*$/g,"")
    .replace(/[×+÷−=□∶²°%√∛]|^-/gu,s=>" "+({
      "×":tr("kali","times","乘以"), "+":tr("tambah","plus","加"), "÷":tr("dibagi","divided by","除以"),
      "−":tr("kurang","minus","減"),"-":tr("negatif","negative","負"),"=":tr("sama dengan","equals","等於"),
      "□":tr("kotak","the missing number","方框"),"∶":tr("banding","to","比"), "²":tr("kuadrat","squared","的平方"),
      "°":tr("derajat","degrees","度"),"%":tr("persen","percent","百分比"),"√":tr("akar kuadrat","the square root of","平方根"),
      "∛":tr("akar pangkat tiga","the cube root of","立方根"),
    }[s])+" ").trim();
}

export function filmScript(film:FilmPlan,lang:Bahasa):Script{
  const tr=translate(lang);
  const local=(text:string,speech?:string):Line=>({text,speech,lang});
  const en=(text:string):Line=>({text,lang:"en"});
  const zh=(text:string):Line=>({text,lang:"zh"});
  const answerLine=tr("Jawabannya","The answer is","答案是");
  const rule=local(film.idea[lang]);
  if(film.subject==="mtk"){
    const {first,last,topic}=film;
    const problem=(expression:string)=>local(expression,sayMath(expression,lang));
    const reveal=(result:string)=>local(answerLine+" "+result+".",answerLine+" "+sayMath(result,lang)+".");
    return {cuts:[
      [local(tr("Yuk, kita hitung bareng Bibi!","Let's solve this together!","跟比比一起想想看！")),problem(first.expression)],
      [rule],
      [local(coach(topic,first.n,lang))],
      [reveal(first.result)],
      [local(tr("Eh, angkanya ganti! Sekarang jadi berapa, ya?","The numbers changed! What do you predict?","數字變了！猜猜答案。")),problem(last.expression)],
      [local(coach(topic,last.n,lang)),reveal(last.result)],
    ],answer:last.result,choices:[last.result,first.result,String(mathModels[topic].example([1,2,3,4,5].find(i=>![first.n,last.n].includes(i))!)[1])]};
  }
  const [a,b,c]=film.cards;
  if(film.subject==="eng"){
    const options=[...new Set([c.term,...c.sentence.replace(/[.,!?]/g,"").split(" ")])].slice(0,3);
    return {cuts:[
      [rule],
      [local(tr("Dengar kata ini, ya.","Listen for this word.","聽聽這個重點單字。")),en(a.term)],
      [local(tr("Sekarang jadi kalimat. Tirukan Bibi, yuk!","Put the words together. Say it with me!","把單字連起來。跟比比一起念！")),en(a.sentence)],
      [local(tr("Kalau yang ini?","Now compare this one.","換個句子，比較看看。")),en(b.sentence)],
      [local(tr("Lihat gambarnya. Kata apa yang hilang, ya?","Look at the picture. Which word is missing?","看圖猜猜，少了哪個單字？"))],
      [en(c.term),en(c.sentence)],
    ],answer:c.term,choices:options};
  }
  const [one,two,three]=film.cards;
  const explain=(card:typeof one):Line[]=>lang==="zh"?[zh(card.term)]:[zh(card.term),local(tr("artinya ","means ","")+card[lang]+".")];
  return {cuts:[
    [rule],
    [local(tr("Yuk, dengar nadanya.","Listen to the tones.","仔細聽聲調。")),...explain(one)],
    [local(tr("Sekarang satu kalimat. Tirukan Bibi, ya!","Say the whole sentence with me.","跟比比念完整的句子。")),zh(one.sentence)],
    [...explain(two),zh(two.sentence)],
    [local(tr("Hayo, mana yang artinya “"+three.id+"”?","Which word means “"+three.en+"”?","哪一個詞最適合放進空格？"))],
    [zh(three.term),zh(three.sentence)],
  ],answer:three.term,choices:[three.term,one.term,two.term]};
}

/** The separate pieces a voice reads. Chinese examples embedded in an Indonesian or English
 * explanation need their own voice. Pinyin and the surrounding punctuation are left out. */
export function spoken(lines:Line[]){
  return lines.flatMap(({text,lang,speech}):Line[]=>{
    if(speech||lang==="zh")return [{text:speech??text,lang}];
    return text.split(/(\p{Script=Han}+)/gu).flatMap((part,i)=>/[\p{L}\d]/u.test(part)?
      [{text:part.trim(),lang:i%2?"zh":lang}]:[]);
  });
}
