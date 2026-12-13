// Run with the Figma use_figma tool on the portfolio file.
// Reads the "Home — live site (edit me)" frame on the "site" page and returns
// { texts: {key: text}, images: {key: {id, hash}} } for home_sync.py --figma.
// Every text layer whose name is not "decor…" is a homepage field (its name is the key).
// Image slots are layers named float1…float7, card1.img…card4.img and myphoto (your cut-out photo).
const page = figma.root.children.find(p => p.name.trim() === 'site');
await figma.setCurrentPageAsync(page);
const home = page.children.find(n => n.name.startsWith('Home — live site'));
const texts = {}, images = {};
for (const n of home.findAll(n => n.visible !== false)) {
  if (n.name.startsWith('decor')) continue;
  if (n.type === 'TEXT') texts[n.name] = n.characters;
  else if (/^(float\d+|card\d+\.img|myphoto)$/.test(n.name) && 'fills' in n) {
    const f = n.fills.find(p => p.type === 'IMAGE');
    if (f) images[n.name] = { id: n.id, hash: f.imageHash };
  }
}
return { texts, images };
