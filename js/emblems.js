// ============================================================
//  PROJECT EMBLEMS — small animated models of each system.
//  Each returns { group, update(t) }; t is seconds.
// ============================================================

const fract = x => x - Math.floor(x);
const smooth = x => x * x * (3 - 2 * x);

export function createEmblem(THREE, type, accent) {
  const group = new THREE.Group();

  const material = (color, glow = 0.35, extra = {}) => new THREE.MeshStandardMaterial({
    color, emissive: color, emissiveIntensity: glow, roughness: 0.35, metalness: 0.15, ...extra
  });
  const add = (geometry, mat, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(x, y, z);
    mesh.renderOrder = 5;
    group.add(mesh);
    return mesh;
  };

  const builders = {
    // Bids and asks stepping away from the spread
    orderbook() {
      const box = new THREE.BoxGeometry(0.2, 1, 0.34);
      const bid = material(0x19c98a), ask = material(0xff4d5e);
      const bars = Array.from({ length: 10 }, (_, i) => {
        const side = i < 5 ? -1 : 1;
        const depth = i % 5;
        return { depth, i, mesh: add(box, side < 0 ? bid : ask, side * (0.2 + depth * 0.25)) };
      });
      return t => bars.forEach(({ mesh, depth, i }) => {
        const h = 0.35 + depth * 0.32 + Math.sin(t * 2.1 + i * 1.9) * 0.14;
        mesh.scale.y = h;
        mesh.position.y = h / 2 - 0.9;
      });
    },

    // Five nodes: the leader replicates entries, then an election moves it on
    raft() {
      const N = 5, R = 1.05, TERM = 4;
      const sphere = new THREE.IcosahedronGeometry(0.2, 2);
      const nodes = Array.from({ length: N }, (_, i) => {
        const a = (i / N) * Math.PI * 2 + Math.PI / 2;
        return add(sphere, material(0xdfe8f2, 0.12), Math.cos(a) * R, Math.sin(a) * R);
      });
      const points = [];
      nodes.forEach((n, i) => nodes.slice(i + 1).forEach(m => points.push(n.position, m.position)));
      const links = new THREE.LineSegments(
        new THREE.BufferGeometry().setFromPoints(points),
        new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.35 })
      );
      links.renderOrder = 4;
      group.add(links);
      const packets = Array.from({ length: N - 1 }, () =>
        add(new THREE.SphereGeometry(0.07, 12, 12), material(accent, 1.4)));
      const follower = new THREE.Color(0xdfe8f2);

      return t => {
        const leader = (Math.floor(t / TERM) * 2) % N;
        const intoTerm = fract(t / TERM) * TERM;
        nodes.forEach((n, i) => {
          const lead = i === leader;
          n.material.color.copy(lead ? accent : follower);
          n.material.emissive.copy(n.material.color);
          n.material.emissiveIntensity = lead ? 0.8 : 0.12;
          n.scale.setScalar(lead ? 1.45 + Math.sin(t * 6) * 0.06 : 1);
        });
        const p = fract(intoTerm * 1.2);
        const there = smooth(Math.min(p * 2, 1)), back = smooth(Math.max(p * 2 - 1, 0));
        let k = 0;
        nodes.forEach((n, i) => {
          if (i === leader) return;
          const packet = packets[k++];
          packet.visible = intoTerm > 0.5;   // nobody sends during the election
          packet.position.lerpVectors(nodes[leader].position, n.position, there - back);
        });
      };
    },

    // Jobs ride the belt through a worker; every fourth one fails and drops to the DLQ
    queue() {
      const N = 6;
      const cube = new THREE.BoxGeometry(0.32, 0.32, 0.32);
      const failed = new THREE.Color(0xff4d5e), waiting = new THREE.Color(0xcfd6de);
      add(new THREE.BoxGeometry(3, 0.06, 0.5), material(0x39414b, 0.1), 0, -0.26);
      const worker = add(new THREE.TorusGeometry(0.46, 0.05, 12, 48), material(accent, 0.9));
      worker.rotation.y = Math.PI / 2;
      add(new THREE.BoxGeometry(0.75, 0.05, 0.55), material(failed, 0.5), 0.95, -1.15);
      const jobs = Array.from({ length: N }, () => add(cube, material(waiting, 0.25)));

      return t => {
        worker.scale.setScalar(1 + Math.sin(t * 5) * 0.04);
        jobs.forEach((job, i) => {
          const run = t * 0.16 + i / N;
          const p = fract(run);
          const isBad = (Math.floor(run) * N - i + N * 100) % 4 === 0;
          const x = -1.5 + p * 3;
          const done = x > 0;
          const fall = isBad ? smooth(Math.min(Math.max((x - 0.35) / 0.5, 0), 1)) : 0;
          job.position.set(isBad ? Math.min(x, 0.95) : x, -0.07 - fall * 0.88, 0);
          job.rotation.z = -fall * Math.PI / 2;
          job.material.color.copy(!done ? waiting : isBad ? failed : accent);
          job.material.emissive.copy(job.material.color);
          job.scale.setScalar(Math.min(p / 0.08, (1 - p) / 0.08, 1));
        });
      };
    },

    // Tokens refill steadily, then a burst of requests drains the bucket
    bucket() {
      const CAP = 7;
      const glass = add(
        new THREE.CylinderGeometry(0.78, 0.6, 1.9, 32, 1, true),
        material(0xffffff, 0.05, { transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
      );
      glass.renderOrder = 6;
      [[0.78, 0.95], [0.6, -0.95]].forEach(([r, y]) => {
        add(new THREE.TorusGeometry(r, 0.03, 10, 48), material(0xffffff, 0.4), 0, y).rotation.x = Math.PI / 2;
      });
      const coin = new THREE.CylinderGeometry(0.46, 0.46, 0.13, 32);
      const coins = Array.from({ length: CAP }, () => add(coin, material(accent, 0.55)));

      return t => {
        const p = fract(t / 6);
        const level = p < 0.72 ? (p / 0.72) * CAP : (1 - (p - 0.72) / 0.28) * CAP;
        coins.forEach((c, i) => {
          const fill = Math.min(Math.max(level - i, 0), 1);
          c.visible = fill > 0.01;
          c.position.y = -0.82 + i * 0.24 + (1 - smooth(fill)) * 1.5;
          c.scale.setScalar(0.4 + 0.6 * fill);
        });
      };
    }
  };

  const update = builders[type]?.() ?? (() => {});
  return { group, update };
}
