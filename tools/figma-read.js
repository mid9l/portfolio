// Run with the Figma use_figma tool on the portfolio file.
// Reads every "Case / …" frame on the "Site · Cases" page (left → right = site order)
// and returns the data sync_from_figma.py turns into site/works.js.
// Gallery children top → bottom are the rows of the case page:
//   a frame named "video/<url>"     → embedded video
//   a frame named "row"             → its images left → right sit side by side
//   a loose image named like a file → that file, full width
//   any other frame / group / image → rendered as one picture, exactly as it looks in Figma
//                                     (sync exports it by node id: {type:'shot'})
// Texts named <field>.ua (the yellow "UA" box) are the Ukrainian version of that field.
//   a frame named "series"          → an ad series: texts title / desc / client / kind (/ year)
//                                     and a "creatives" frame whose children follow the rules above;
//                                     on the site it is a card that opens the series in a sheet
const page = figma.root.children.find(p => p.name === 'Site · Cases');
await figma.setCurrentPageAsync(page);
// A case's own texts, not the ones inside its series.
const inSeries = (n, root) => { for (let p = n.parent; p && p !== root; p = p.parent) if (p.name === 'series') return true; return false; };
const text = (f, name) => { const t = f.findOne(n => n.type === 'TEXT' && n.name === name && !inSeries(n, f)); return t ? t.characters.trim() : ''; };
const hasImage = n => 'fills' in n && Array.isArray(n.fills) && n.fills.some(p => p.type === 'IMAGE' && p.visible !== false);
const box = n => n.absoluteBoundingBox;
function readRows(container, sized) {
  const rows = [];
  if (!container) return rows;
  // Inside an ad series every creative keeps the width it has in Figma (share of the column) and its outline.
  const look = k => sized ? { w: +(k.width / container.width).toFixed(3), outline: Array.isArray(k.strokes) && k.strokes.some(p => p.visible !== false) && k.strokeWeight >= 1 } : {};
  const kids = container.children.filter(n => n.visible).sort((a, b) => box(a).y - box(b).y);
  for (const k of kids) {
    if (k.name.startsWith('decor')) continue; // helper placeholders, not content
    if (k.name.startsWith('video/')) { rows.push({ type: 'video', url: k.name.slice(6) }); continue; }
    if (k.name === 'series' && 'children' in k) {
      rows.push({ type: 'series', title: text(k, 'title'), desc: text(k, 'desc'), client: text(k, 'client'), kind: text(k, 'kind'), year: text(k, 'year'),
        ua: { title: text(k, 'title.ua'), desc: text(k, 'desc.ua'), kind: text(k, 'kind.ua') },
        rows: readRows(k.findOne(n => n.name === 'creatives'), true) });
      continue;
    }
    if (k.name === 'row' && 'children' in k) {
      const imgs = k.children.filter(n => n.visible).sort((a, b) => box(a).x - box(b).x);
      rows.push({ type: 'row', imgs: imgs.map(n => ({ name: n.name, id: n.id })), ...look(k) });
      continue;
    }
    rows.push(hasImage(k) && !('children' in k)
      ? { type: 'row', imgs: [{ name: k.name, id: k.id }], ...look(k) }
      : { type: 'shot', id: k.id, name: k.name, ...look(k) });
  }
  return rows;
}
const frames = page.children.filter(n => n.type === 'FRAME' && n.name.startsWith('Case / ') && n.visible).sort((a, b) => a.x - b.x);
return frames.map(f => {
  const rows = readRows(f.findOne(n => n.name === 'gallery'));
  const status = text(f, 'status').toLowerCase();
  return {
    frame: f.id,
    title: text(f, 'title'),
    year: text(f, 'year'),
    label: text(f, 'label'),
    desc: text(f, 'desc'),
    behance: text(f, 'behance'),
    cats: text(f, 'filters').split(/[,;]\s*/).map(s => s.trim().toLowerCase()).filter(Boolean),
    soon: status.includes('soon'),
    ua: { title: text(f, 'title.ua'), label: text(f, 'label.ua'), desc: text(f, 'desc.ua') }, // the yellow UA box
    rows
  };
});
