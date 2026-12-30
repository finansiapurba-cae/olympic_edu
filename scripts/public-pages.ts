import { buildTrialSamples } from "./trial-samples";
import type { TrialSamples } from "../src/publicPages/trial";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Plugin } from "vite";
import { siteOrigin } from "../src/config/business";
import { htmlLang, localeForPath, parentCopy, publicPaths } from "../src/publicPages/copy";
import { Landing, Privacy } from "../src/publicPages/PublicPages";
import type { Bahasa } from "../src/types";

const languages: Bahasa[] = ["id", "en", "zh"];
const routes = languages.flatMap(lang => [publicPaths[lang], publicPaths[lang] + "privacy/"]);
const documentPath = (url: string) => new URL(url, siteOrigin).pathname.replace(/index\.html$/, "").replace(/\/?$/, "/");
const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function renderPage(template: string, path: string, previews: TrialSamples) {
  const language = localeForPath(path);
  const c = parentCopy[language];
  const privacy = path.endsWith("/privacy/");
  const title = escape(privacy ? c.privacyTitle : c.title);
  const description = escape(privacy ? c.privacyDescription : c.description);
  const url = siteOrigin + path;
  const alternate = (lang: Bahasa) => siteOrigin + publicPaths[lang] + (privacy ? "privacy/" : "");
  const meta = [
    `<title>${title}</title>`, `<meta name="description" content="${description}">`,
    `<link rel="canonical" href="${url}">`,
    ...languages.map(lang => `<link rel="alternate" hreflang="${htmlLang[lang]}" href="${alternate(lang)}">`),
    `<link rel="alternate" hreflang="x-default" href="${alternate("id")}">`,
    `<meta property="og:type" content="website">`, `<meta property="og:site_name" content="Olympic Edu">`,
    `<meta property="og:locale" content="${({id:"id_ID", en:"en_US", zh:"zh_TW"})[language]}">`,
    `<meta property="og:title" content="${title}">`, `<meta property="og:description" content="${description}">`,
    `<meta property="og:url" content="${url}">`, `<meta property="og:image" content="${siteOrigin}/ikon/feature-graphic-1024x500.png">`,
  ].join("\n    ");
  const body = renderToStaticMarkup(privacy ? createElement(Privacy, {language}) : createElement(Landing, {language, previews}));
  return template.replace(/<html lang="[^"]*">/, `<html lang="${htmlLang[language]}">`)
    .replace(/<!--public-head-->[\s\S]*?<!--end-public-head-->/, () => `<!--public-head-->\n    ${meta}\n    <!--end-public-head-->`)
    .replace(/<!--public-body-->[\s\S]*?<!--end-public-body-->/, () => `<!--public-body-->${body}<!--end-public-body-->`);
}

export function publicPages(single: boolean): Plugin {
  let previews: TrialSamples;
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(path => `  <url><loc>${siteOrigin}${path}</loc></url>`).join("\n")}\n</urlset>\n`;
  const robots = `User-agent: *\nAllow: /\nSitemap: ${siteOrigin}/sitemap.xml\n`;
  return {
    name: "olympic-public-pages",
    enforce: "post",
    async config() {
      previews = await buildTrialSamples();
      return { define: { __OLYMPIC_TRIAL_SAMPLES__: JSON.stringify(previews) } };
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = (req.url || "/").split("?")[0];
        if (pathname === "/robots.txt" || pathname === "/sitemap.xml") {
          res.setHeader("Content-Type", pathname === "/robots.txt" ? "text/plain" : "application/xml");
          res.end(pathname === "/robots.txt" ? robots : sitemap);
        } else next();
      });
    },
    transformIndexHtml: { order: "post", handler(html, ctx) {
      const path = documentPath(ctx.originalUrl || ctx.path);
      return renderPage(html, routes.includes(path) ? path : "/", previews);
    }},
    generateBundle(_, bundle) {
      if (single) return;
      const template = bundle["index.html"];
      if (template?.type !== "asset") this.error("Missing landing page template");
      for (const path of routes.filter(path => path !== "/")) {
        let html = renderPage(String(template.source), path, previews);
        // Privacy is readable on its own and does not need the learning application's JavaScript.
        if (path.endsWith("/privacy/")) html = html.replace(/<script\b[^>]*type="module"[^>]*>[\s\S]*?<\/script>/g, "");
        this.emitFile({ type: "asset", fileName: path.slice(1) + "index.html", source: html });
      }
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap });
      this.emitFile({ type: "asset", fileName: "robots.txt", source: robots });
    },
  };
}
