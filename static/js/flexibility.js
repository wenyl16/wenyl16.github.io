// Three-period zonotope: the Minkowski sum of seven symmetric segments.
(() => {
  'use strict';

  const directions = [
    [1, 0, 0], [0, 1, 0], [0, 0, 1],
    [1, -1, 0], [1, 0, -1], [0, 1, -1],
    [1, 1, 1]
  ];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
  const reverse = a => a.map(x => -x);

  // Positive segment lengths preserve the topology. Each pair spans a face
  // plane, and all nonzero pairwise cross products here are primitive integers.
  const normals = new Map();
  directions.forEach((a, i) => {
    for (const b of directions.slice(i + 1)) {
      const n = cross(a, b);
      normals.set(n.join(), n);
      normals.set(reverse(n).join(), reverse(n));
    }
  });

  const indices = new Map();
  const faces = [];
  const edges = [];
  for (const n of normals.values()) {
    // An endpoint sign bit identifies each vertex without coordinate rounding.
    // Off-plane generators are fixed at the endpoint that maximizes n · x.
    let mask = 0;
    const half = [];
    directions.forEach((g, i) => {
      const side = dot(n, g);
      const bit = 1 << i;
      if (side > 0) mask |= bit;
      if (side !== 0) return;

      // Orient in-plane generators into one half-turn from the first edge.
      const flip = half.length && dot(n, cross(half[0].dir, g)) < 0;
      if (flip) mask |= bit;
      half.push({ bit, dir: flip ? reverse(g) : g });
    });

    // Walk the sorted edges, then their opposites, counterclockwise about n.
    half.sort((a, b) => dot(n, cross(b.dir, a.dir)));
    const face = [];
    for (const {bit} of half.concat(half)) {
      if (!indices.has(mask)) indices.set(mask, indices.size);
      face.push(indices.get(mask));
      mask ^= bit;
    }
    faces.push(face);
    face.forEach((a, i) => {
      const b = face[(i + 1) % face.length];
      if (a < b) edges.push([a, b]); // The adjacent face visits b → a.
    });
  }

  // Each coordinate is affine in the common half-length of the three transfers.
  const points = Array.from(indices.keys(), mask => {
    const sign = i => (mask & (1 << i)) ? 1 : -1;
    const base = directions[6].map((_, i) => 0.56 * sign(i) + 0.32 * sign(6));
    const slope = [
      sign(3) + sign(4),
      sign(5) - sign(3),
      -sign(4) - sign(5)
    ];
    return {base, slope};
  });

  window.buildFlexibility = function buildFlexibility(shift) {
    if (!Number.isFinite(shift) || shift <= 0) throw new RangeError('Expected a positive shift capacity');
    const vertices = points.map(({base, slope}) => base.map((x, i) => x + shift * slope[i]));
    return {vertices, faces: faces.map(f => f.slice()), edges: edges.map(e => e.slice())};
  };
})();
