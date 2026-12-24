// Contact sheets for the console: draws poses from several sides over the page. Close with sheet.close().
import { FRAME } from '../src/data/grapplemap.js';

/** list: [{ name, frame }]. views: [turn, height] in radians. */
export function sheet(app, list, { views = [[0, 0.25], [1.57, 0.25], [3.14, 0.25], [0, 1.5]], w = 300, h = 225, across = views.length } = {}) {
  const album = app.stage.openAlbum(), page = document.createElement('canvas'), aim = album.aim.bind(album), cells = list.flatMap(x => views.map((v, i) => [x, v, i])); page.width = across * w; page.height = Math.ceil(cells.length / across) * h;
  const g = page.getContext('2d'); let turn = 0, height = 0.3;
  album.aim = f => { aim(f); const t = album.lone, c = [0, 0.4, 0], d = t.position.distanceTo({ x: c[0], y: c[1], z: c[2] }) * 0.95; t.position.set(c[0] + Math.sin(turn) * Math.cos(height) * d, c[1] + Math.sin(height) * d, c[2] + Math.cos(turn) * Math.cos(height) * d); t.up.set(0, height > 1.4 ? 0 : 1, height > 1.4 ? -1 : 0); t.lookAt(...c); t.updateMatrixWorld(); t.up.set(0, 1, 0); };
  cells.forEach(([x, v, i], n) => { [turn, height] = v; album.draw({ cast: 'sheet', people: () => app.pair() }, { frame: x.frame }); const X = n % across * w, Y = Math.floor(n / across) * h; g.drawImage(album.paper, X, Y, w, h); if (!i) { g.fillStyle = '#000'; g.font = '13px sans-serif'; g.fillText(x.name, X + 5, Y + 14); } });
  document.getElementById('sheet')?.remove(); page.id = 'sheet'; page.style.cssText = 'position:fixed;inset:0;z-index:9999;max-width:100vw;max-height:100vh;background:#fff'; document.body.append(page); app.stage.closeAlbum(album); return page;
}
sheet.close = () => document.getElementById('sheet')?.remove();
