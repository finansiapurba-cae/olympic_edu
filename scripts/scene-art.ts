import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

// Build a local SVG sprite. Include only the pictograms the class actually uses.
// No CDN or third-party requests from a child's device.
export function sceneArt() {
  const ids = new Set<string>();
  const files = ["src/data/bank/kelas-1.json", "src/data/bank/paket.json", "src/data/bank/mathTrails.ts",
    ...["biology", "chemistry", "physics"].map(name=>"src/data/bank/science/"+name+".ts"),
    "src/data/pictureClues.ts", "src/components/QuestionVisual.tsx", "src/data/bank/kalimat.ts",
    ...["englishStories", "chineseStories", "tocfl", "bandAForms", "bandAMore", "bandATexts", "bandASets"].map(name=>"src/data/"+name+".ts"),
    ...Array.from({length: 6}, (_,i) => "src/data/bank/inggris-" + (i+1) + ".json")];
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    for (const [char] of source.matchAll(/\p{Extended_Pictographic}\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*/gu)) {
      ids.add([...char.replace(/\uFE0F/g,"")].map(c => c.codePointAt(0)!.toString(16)).join("-"));
    }
  }
  const parts = ['<svg xmlns="http://www.w3.org/2000/svg"><title>Twemoji graphics by Twitter and other contributors. Adapted as symbols. https://github.com/jdecked/twemoji · https://creativecommons.org/licenses/by/4.0/</title>'];
  for (const id of [...ids].sort()) {
    let path = resolve("node_modules/@twemoji/svg",id+".svg");
    if (!existsSync(path)) path = resolve("node_modules/@twemoji/svg",id+"-fe0f.svg");
    if (!existsSync(path)) continue;
    const body = readFileSync(path, "utf8").replace(/^<svg[^>]*>/,"").replace(/<\/svg>\s*$/,"");
    parts.push('<symbol id="p'+id+'" viewBox="0 0 36 36">'+body+'</symbol>');
  }
  const target = "src/scene-art.svg", svg = [...parts,"</svg>"].join("\n");
  if (!existsSync(target) || readFileSync(target,"utf8") !== svg) writeFileSync(target,svg);
}
