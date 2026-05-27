// Math for the teardrop curve, shared by MyTeardrop (the bow rib, which sweeps
// a circle along this curve) and MyCanopy (the canvas sheet, which sweeps this
// curve along a straight line). See parts/BOW_AND_CANOPY_MATH.md for the
// derivations and the wagon-frame coordinate remap that MyCanopy applies.
//
// Curve, in the primitive XY plane:
//   x(t) = sX · cos(t)
//   y(t) = sY · sin(t) · sin^m(t/2),    t in [0, 2π]
//
// At t=0 both derivatives vanish (the cusp), so callers should skip a small
// arc on each side of t=0 to avoid a degenerate tangent.

export function teardropPoint(t, sX, sY, m) {
    const hsM = Math.pow(Math.sin(t / 2), m);
    return {
        x: sX * Math.cos(t),
        y: sY * Math.sin(t) * hsM,
    };
}

// hs^(m-1) blows up when sin(t/2)=0 and m<1, so clamp it to 0 there. The
// sin(t) factor multiplying it is also 0 at that point, so the clamp doesn't
// change the limit value.
export function teardropTangent(t, sX, sY, m) {
    const sn = Math.sin(t), cs = Math.cos(t);
    const hs = Math.sin(t / 2), hc = Math.cos(t / 2);
    const hsM   = Math.pow(hs, m);
    const hsMm1 = hs > 0 ? Math.pow(hs, m - 1) : 0;
    return {
        dx: -sX * sn,
        dy: sY * (cs * hsM + sn * m * hsMm1 * hc * 0.5),
    };
}
