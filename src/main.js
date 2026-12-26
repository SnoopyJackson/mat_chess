// Boots the app and switches between its screens: menu, match, learn (without and with the gi), courses, review, library, atlas.
import { applyTransform, perform } from './data/grapplemap.js';
import { loadGraph } from './data/load.js';
import { BODY, Career } from './game/career.js';
import { OPPONENTS } from './game/opponents.js';
import { DRILLS, exits, OPENING, findNode } from './game/training.js';
import { BELT_COLORS, KITS } from './render/kits.js';
import { Stage } from './render/stage.js';
import { Atlas } from './ui/atlas.js';
import { Gi, giPair } from './ui/gi.js';
import { Learn } from './ui/learn.js';
import { ReviewRoom } from './ui/checks.js';
import { CourseRoom } from './ui/courses.js';
import { Shelf } from './ui/shelf.js';
import { Menu } from './ui/menu.js';
import { Review } from './ui/review.js';
import { Play } from './ui/play.js';
import { wide } from './ui/dom.js';
import { Sound } from './audio/sound.js';
import { soundPanel } from './ui/soundpanel.js';

class App {
  constructor(graph) {
    this.graph = graph; this.career = new Career(); this.stage = new Stage(document.getElementById('stage')); this.stage.speed = this.career.data.settings.speed; this.ui = document.getElementById('ui');
    this.review = new Review(this); this.path = []; this.sound = new Sound(); this.stage.impacts = this.sound.set.impacts; soundPanel(this.sound, on => { this.stage.impacts = on; });
    this.stage.onHit = v => { if (this.screen === 'play') this.sound.play('thud', v); };
    const screen = name => { const el = document.createElement('div'); el.className = `screen ${name}`; el.hidden = true; this.ui.append(el); return el; };
    this.screens = { menu: new Menu(screen('menu'), this), play: new Play(screen('play'), this), atlas: new Atlas(screen('atlas'), this), learn: new Learn(screen('learn'), this), gi: new Gi(screen('learn gi'), this), library: new Shelf(screen('library'), this), courses: new CourseRoom(screen('library courses'), this), checks: new ReviewRoom(screen('library courses checks'), this) };
    addEventListener('resize', () => { if (this.screen === 'menu') this.insetMenu(); else this.screens[this.screen].layout?.(); });
    this.menu();
  }
  show(name) { const was = this.screen; this.screen = name; if (was === 'play') this.screens.play.leave(); this.sound.at(name); this.stage.dimTo = 0; this.stage.squeeze = 0; this.stage.dice.hide(); for (const [k, s] of Object.entries(this.screens)) s.root.hidden = k !== name; if (name !== 'atlas') this.screens.atlas.close(); if (name !== 'learn') this.screens.learn.close(); if (name !== 'gi') this.screens.gi.close(); if (name !== 'library') this.screens.library.close(); if (name !== 'courses') this.screens.courses.close(); if (name !== 'checks') this.screens.checks.close(); if (name !== 'menu') clearTimeout(this.demo); this.stage.clearPreview(); }
  get paused() { const p = this.screens.play; return p.active ? p.match.opponent.short : null; }
  graphFrame(node, at) { return applyTransform(at, node.frame); }

  menu(tab = null) { if (tab) this.screens.menu.tab = tab; else if (this.screens.menu.tab === 'you') this.screens.menu.tab = 'home'; this.show('menu'); this.showcase(true); this.screens.menu.render(); this.insetMenu(); setTimeout(() => { if (this.screen === 'menu') this.screens.menu.warm(); }, 1500); }
  insetMenu() { const m = this.screens.menu.root.querySelector('.menu'); this.stage.setInsets(wide() ? { left: m.getBoundingClientRect().right + 8 } : { bottom: innerHeight * 0.58 }); }
  /** `event`: a tournament match, with the terms from cup.js. */
  fight(key, gi = false, event = null) { this.show('play'); this.screens.play.start(key, null, null, gi, event); }
  /** Practice from the start of a game plan. Does not count toward your record. */
  spar(key, plan) { this.show('play'); this.screens.play.start(key, null, plan); }
  drill(id) { const d = DRILLS.find(x => x.id === id); this.show('play'); this.screens.play.start(d.opp, d); }
  resume() { this.show('play'); this.screens.play.resume(); }
  atlas(id = null) { this.show('atlas'); this.castDemo(); this.screens.atlas.route = null; this.screens.atlas.done = null; this.screens.atlas.open(id); }
  route() { this.show('atlas'); this.castDemo(); this.screens.atlas.puzzle(); }

  /** Are you wearing the gi? One switch for fighting and learning. */
  get gi() { return !!this.career.data.settings.gi; }
  wear(v) { this.career.data.settings.gi = v === 'gi'; this.career.save(); this.study(); }
  /** Learn, as you left it. study: its first page. */
  learn() { const name = this.gi ? 'gi' : 'learn'; this.path = []; this.show(name); this.screens[name].open(); }
  study() { const name = this.gi ? 'gi' : 'learn', s = this.screens[name]; this.path = []; this.show(name); s.page = { type: 'home' }; s.trail = []; s.from = null; s.q = ''; s.open(); }
  daily() { this.enter(this.screens.learn.dailyPage()); }
  mind() { this.enter({ type: 'mind' }); }
  enter(page) { this.study(); this.go({ screen: 'learn', ...page }); }
  library() { this.path = []; this.show('library'); this.screens.library.enter(); }
  /** All courses, or one: "closed|gi". */
  courses(v = null) { const page = v && { id: v.split('|')[0], wear: v.split('|')[1] }; this.path = []; this.show('courses'); this.screens.courses.enter(page); }
  /** Every move, to say if it is right. */
  checks() { this.path = []; this.show('checks'); this.screens.checks.enter(); }
  /** Open a library card's page. */
  visit({ screen, ...page }) { this.path = []; this.show(screen); this.screens[screen].visit(page, 'library'); }
  /** Go to a page with or without the gi. Changing between the two keeps your place, so Back returns to it. */
  go({ screen, ...page }) {
    const s = this.screens[screen]; if (this.screen === screen) { if (screen === 'gi') s.go(page, page.type === 'move' ? s.graph.moves[page.id].by : s.me); else s.go(page); return; }
    const was = this.screens[this.screen]; if (was.snap) this.path.push([this.screen, was.snap()]); this.show(screen); s.visit(page, 'other');
  }
  card(id) { const c = this.screens.library.card(id); if (c) this.go(c.page); }
  leave() { const p = this.path.pop(); if (!p) { this.library(); return; } this.show(p[0]); this.screens[p[0]].restore(p[1]); }
  /** The next thing to check takes this one's place: Back still leads to where you began. */
  nextCheck(ref) { const n = this.review.next(ref); if (!n) return; const s = this.screens[this.screen]; if (ref && s.trail.length) { const p = s.trail.pop(); if (this.screen === 'gi') [s.page, s.me] = p; else s.page = p; } else if (ref && this.path.length) { const p = this.path.pop(); this.show(p[0]); this.screens[p[0]].restore(p[1]); } this.go(n.page); }
  /** A gi position, from a match. */
  position(key) { this.path = []; this.show('gi'); this.screens.gi.open(key); }
  /** Your kit goes on whichever body you are studying. */
  castLearn(role) { this.castDemo(OPPONENTS.marcos, role); }
  /** You and a rival, ready to be dressed. */
  pair(rival = OPPONENTS.marcos) { const c = this.career.data; return [{ kit: KITS[c.kit], belt: BELT_COLORS[this.career.belt], girth: BODY[c.body].girth * (c.wt / 77) ** 0.4 }, { kit: KITS[rival.kit], belt: BELT_COLORS[4], girth: rival === OPPONENTS.marcos && ['learn', 'library', 'courses', 'checks'].includes(this.screen) ? 1 : (rival.wt / 77) ** 0.5 }]; }
  castDemo(rival = Object.values(OPPONENTS)[Math.floor(Math.random() * Object.keys(OPPONENTS).length)], seat = 0) {
    const mine = KITS[this.career.data.kit], cast = this.pair(rival);
    this.stage.setVenue('dawn'); this.stage.setCast(seat ? cast.reverse() : cast);
    document.body.style.setProperty('--me', mine.top); document.body.style.setProperty('--them', KITS[rival.kit].accent || KITS[rival.kit].top);
  }
  /** Behind the menu two fighters flow endlessly through the graph. */
  showcase(restart) {
    this.castDemo(); if (this.gi) { const { you, them } = giPair(); this.stage.setCast([you, them]); } this.stage.idle = true; clearTimeout(this.demo);
    if (restart || !this.demoAt) { const n = findNode(this.graph, OPENING); this.demoAt = { node: n, at: { a: 1, b: 0, c: 0, d: 1, x: 0, z: 0, swap: 0 } }; this.stage.setPose(n.frame); }
    const recent = [], step = async () => {
      if (this.screen !== 'menu') return;
      let ways = exits(this.demoAt.node).filter(m => !recent.includes(m.to));
      if (!ways.length) { this.demoAt.node = findNode(this.graph, OPENING); this.demoAt.at = { a: 1, b: 0, c: 0, d: 1, x: 0, z: 0, swap: 0 }; recent.length = 0; this.stage.setPose(this.demoAt.node.frame); this.demo = setTimeout(step, 900); return; }
      const m = ways[Math.floor(Math.random() * ways.length)], p = perform(this.graph, m, this.demoAt.at); recent.push(m.to); if (recent.length > 40) recent.shift();
      this.demoAt = { node: this.graph.nodes[p.to], at: p.at }; await this.stage.play(p.frames); if (this.screen === 'menu') { clearTimeout(this.demo); this.demo = setTimeout(step, 1100); }
    };
    this.demo = setTimeout(step, 1400);
  }
}

const boot = document.getElementById('boot');
try { const [graph] = await Promise.all([loadGraph(), document.fonts.load("20px 'Dela Gothic One'").catch(() => {})]); window.app = new App(graph); boot.remove(); }
catch (e) { console.error(e); boot.textContent = `The game could not start: ${e.message}`; }
