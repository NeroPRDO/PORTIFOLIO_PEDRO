// Draw a reproducible Yggdrasil using Bézier curves and small gold leaves.
export function treeGeometry() {
  let seed = 22771;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  const round = Math.round;
  const limbs = Array.from({length: 5}, () => []);
  const leaves = Array.from({length: 3}, () => []);
  const widths = [9, 4.7, 2.45, 1.25, .6];

  function leaf(x, y, radius) {
    const r = Math.round(radius * 10) / 10;
    leaves[Math.floor(random() * 3)].push(`M${round(x-r)} ${round(y)}a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 ${-r*2} 0`);
  }

  function branch(x, y, angle, length, depth, root = false) {
    const tipX = x + Math.sin(angle) * length;
    const tipY = y - Math.cos(angle) * length;
    if (tipX < 23 || tipX > 617 || tipY < 29 || tipY > 609) return;
    const bend = angle * .68 + (random() - .5) * .32;
    const midX = x + Math.sin(bend) * length * .53;
    const midY = y - Math.cos(bend) * length * .53;
    limbs[depth].push(`M${round(x)} ${round(y)}Q${round(midX)} ${round(midY)} ${round(tipX)} ${round(tipY)}`);
    if (depth >= (root ? 3 : 4)) {
      if (!root) for (let i = 0; i < 4; i++) leaf(tipX + (random()-.5)*17, tipY + (random()-.5)*14, .6+random()*1.55);
      return;
    }
    const spread = .25 + random() * .28;
    const next = length * (.57 + random() * .14);
    branch(tipX, tipY, angle*.77-spread, next, depth+1, root);
    branch(tipX, tipY, angle*.77+spread, next*.9, depth+1, root);
    if (!root && depth === 2) branch(midX, midY, angle+(angle<0?-.64:.64), next*.86, depth+1);
  }

  const boughs = [
    [319,442,-1.23,143],[316,406,1.14,155],[316,375,-.97,151],
    [313,344,.93,156],[316,319,-.68,151],[320,299,.63,142],
    [320,278,-.32,137],[323,267,.23,133],[326,241,.05,89],
  ];
  boughs.forEach(args => branch(...args,0));
  for (let i = 0; i < 22; i++) {
    const side = i%2 ? 1 : -1;
    branch(313+random()*17, 308+random()*119, side*(.5+random()*.83), 66+random()*71, 2);
  }
  for (let i = 0; i < 11; i++) {
    const side=i%2 ? 1 : -1;
    branch(315+random()*16,543+random()*11,side*(1.59+random()*.33),42+random()*65,1,true);
  }

  const trunk = 'M280 561C305 544 307 521 307 490C309 452 301 422 309 386C319 344 309 324 314 292C321 257 331 222 324 187C339 233 332 263 328 302C324 336 332 353 324 390C315 424 328 449 327 489C327 528 335 548 361 563C341 559 328 556 321 558C311 555 298 559 280 561Z';
  return `<defs><linearGradient id="tree-metal" x1="0" x2="1" y1="1" y2="0"><stop stop-color="#a56a2d"/><stop offset=".53" stop-color="#ffcd75"/><stop offset="1" stop-color="#ffebad"/></linearGradient></defs>
  <path d="${trunk}" fill="url(#tree-metal)" stroke="none"/>
  <path d="M310 550C328 525 312 484 316 449S316 385 322 357S315 318 324 281" fill="none" stroke="#fff1bb" stroke-width="2" opacity=".8"/>
  <g fill="none" stroke="url(#tree-metal)" stroke-linecap="round">${limbs.map((paths,i)=>`<path opacity="${[.92,.82,.8,.67,.53][i]}" stroke-width="${widths[i]}" d="${paths.join('')}"/>`).join('')}</g>
  <g stroke="none">${leaves.map((paths,i)=>`<path fill="${['#efad55','#ffdc91','#9ce9d3'][i]}" opacity="${[.7,.84,.59][i]}" d="${paths.join('')}"/>`).join('')}</g>`;
}
