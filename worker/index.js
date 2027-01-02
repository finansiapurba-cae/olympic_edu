// Pintu masuk Cloudflare Worker: video dan suara (media.js), serta bot dan jadwal Threads (threads/).
import { DurableObject } from "cloudflare:workers";
import media from "./media.js";
import { tangani, uji } from "./threads/api.mjs";
import { berkala } from "./threads/berkala.mjs";
import { buatPenyimpanan } from "./threads/penyimpanan.mjs";

/** Ingatan bot: satu objek untuk seluruh situs, jadi baca dan tulis selalu berurutan. */
export class ThreadsStore extends DurableObject {
  baca(kunci) {
    return this.ctx.storage.get(kunci);
  }
  /** Menulis hanya bila versi yang tersimpan sama dengan `versi` (undefined = tanpa syarat, 0 = belum ada). */
  async tulis(kunci, teks, versi) {
    const kini = (await this.ctx.storage.get(kunci))?.versi ?? 0;
    if (versi !== undefined && versi !== kini) return false;
    await this.ctx.storage.put(kunci, { teks, versi: kini + 1 });
    return true;
  }
}

const penyimpanan = (env) => buatPenyimpanan(env.THREADS.get(env.THREADS.idFromName("threads-bot")));

export default {
  fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/threads-jadwal") return tangani(request, { store: penyimpanan(env), env });
    if (pathname === "/threads-uji") return uji(request, { store: penyimpanan(env), env });
    return media.fetch(request, env);
  },
  async scheduled(acara, env) {
    console.log("threads", JSON.stringify(await berkala({ store: penyimpanan(env), env, jadwalJalan: new Date(acara.scheduledTime) })));
  },
};
