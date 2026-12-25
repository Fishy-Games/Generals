// Pictures for the front page: several units together in one scene, lit like the unit viewer.
// Run: node tools/poster.mjs [name]. Without a name it makes them all. Writes docs/<name>.jpg
import { chromium } from 'playwright';
import http from 'http';
import fs from 'fs';

// cam: where the camera stands and what it looks at, in metres, as [x, height above the ground, z]. fov in degrees.
// units: [id, x, z, heading in degrees, {up: metres off the ground, tilt: nose down in degrees, turret: degrees, gun: degrees, clip: [movement, seconds], levers: {gear: 1}}]
// title: the big word, then smaller lines under it
const SCENES = JSON.parse(fs.readFileSync(new URL('./poster.json', import.meta.url)));
const only = process.argv[2],
  small = process.env.SMALL ? 0.5 : 1;
const srv = http
  .createServer((q, s) => {
    const f = '.' + q.url.split('?')[0].replace(/\/$/, '/index.html');
    if (!fs.existsSync(f)) {
      s.writeHead(404);
      return s.end();
    }
    let body = fs.readFileSync(f);
    // the viewer moves its own camera, so let this script have the last word. Only in this copy, never in the file
    if (f === './core/viewer.js') {
      const t = body.toString(),
        n = t.replace('sT++;view();', 'sT++;view();window.aim?.(C,S,sun);');
      if (n === t) throw new Error('core/viewer.js has changed: poster.mjs no longer finds the place where the camera is set');
      body = n;
    }
    s.writeHead(200, { 'content-type': f.endsWith('js') ? 'text/javascript' : 'text/html' });
    s.end(body);
  })
  .listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({
  ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}),
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
for (const [name, scene] of Object.entries(SCENES)) {
  if (only && only !== name) continue;
  const [width, height] = scene.size.map(v => Math.round(v * small)),
    p = await b.newPage({ viewport: { width, height } });
  p.on('pageerror', e => console.error(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/three@*/**', r =>
    r.fulfill({
      contentType: 'text/javascript',
      body: fs.readFileSync('node_modules/three/' + new URL(r.request().url()).pathname.replace(/^.*three@[^/]+\//, '')),
    }),
  );
  await p.route('https://fonts.*/**', r => r.abort());
  await p.goto(`http://127.0.0.1:${srv.address().port}/?still=1&unit=${scene.units[0][0]}`);
  await p.waitForFunction(() => window.ready, null, { timeout: 300000 });
  const pic = await p.evaluate(async scene => {
    const THREE = await import('three'),
      W = await import('./core/world.js'),
      { UNITS } = await import('./assets/index.js'),
      { setMoving } = await import('./core/jet.js'),
      S = window.tk.root.parent,
      R = Math.PI / 180;
    window.tk.root.visible = false;
    W.U.uFoot.value.set(0.01, 0.01);
    for (const [id, x, z, heading, o = {}] of scene.units) {
      const u = (await UNITS[id]()).build(o.man || 0),
        g = new THREE.Group();
      await u.sheets;
      g.position.set(x, W.H(x, z) - 0.012 + (o.up || 0), z);
      g.rotation.order = 'YXZ';
      g.rotation.set((o.roll || 0) * R, -heading * R, -(o.tilt || 0) * R);
      g.add(u.root);
      S.add(g);
      if (u.turret) u.turret.rotation.y = -(o.turret || 0) * R;
      if (u.gun) u.gun.rotation.z = (o.gun || 0) * R;
      if (u.moving && o.levers) setMoving(u.moving, o.levers);
      if (u.launcher) u.launcher.visible = !!o.launcher;
      if (u.tool) u.tool.visible = false;
      if (o.clip) {
        const m = new THREE.AnimationMixer(u.root),
          c = u.clips.find(c => c.name === o.clip[0]);
        m.clipAction(c).play();
        m.setTime(o.clip[1]);
      }
      for (const r of u.rotors || []) r.node.rotation[r.axis] += o.spin || 0;
    }
    const at = ([x, y, z]) => new THREE.Vector3(x, W.H(x, z) + y, z);
    window.aim = (C, _, sun) => {
      C.position.copy(at(scene.cam));
      C.fov = scene.fov;
      C.lookAt(at(scene.look));
      C.updateProjectionMatrix();
      const t = at(scene.light || scene.look),
        c = sun.shadow.camera,
        w = scene.shade || 30;
      sun.target.position.copy(t);
      sun.position.copy(W.SUN).multiplyScalar(120).add(t);
      sun.target.updateMatrixWorld();
      Object.assign(c, { left: -w, right: w, top: w, bottom: -w, far: 320 });
      c.updateProjectionMatrix();
    };
    window.shot(0.6, 0.5, 0);
    const c = document.createElement('canvas'),
      g = c.getContext('2d'),
      from = document.getElementById('c');
    c.width = from.width;
    c.height = from.height;
    g.drawImage(from, 0, 0);
    // the title, on a soft shadow so it reads on any sky
    if (scene.title) {
      const k = c.height / 860,
        shade = g.createLinearGradient(0, 0, c.width * 0.6, 0);
      shade.addColorStop(0, '#0d0f12b8');
      shade.addColorStop(1, '#0d0f1200');
      g.fillStyle = shade;
      g.fillRect(0, 0, c.width, c.height);
      g.font = `900 condensed ${190 * k}px Roboto, "Arial Narrow", Arial, sans-serif`;
      g.fillStyle = '#f4ead6';
      g.letterSpacing = `${6 * k}px`;
      g.fillText(scene.title[0], 84 * k, 268 * k);
      g.fillStyle = '#e9c48c';
      g.fillRect(92 * k, 302 * k, 150 * k, 8 * k);
      g.font = `600 condensed ${50 * k}px Roboto, "Arial Narrow", Arial, sans-serif`;
      g.letterSpacing = `${1.5 * k}px`;
      scene.title.slice(1).forEach((t, i) => g.fillText(t, 90 * k, (378 + i * 62) * k));
    }
    return c.toDataURL('image/jpeg', 0.9);
  }, scene);
  const f = process.env.OUT ? `${process.env.OUT}/${name}.jpg` : `docs/${name}.jpg`;
  fs.writeFileSync(f, Buffer.from(pic.split(',')[1], 'base64'));
  console.log(f);
  await p.close();
}
await b.close();
srv.close();
