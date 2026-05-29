// Cloud puff fragment shader.
// Fresnel-style alpha makes puffs see-through at the edges; a sine pattern
// adds wispy variation; top-vs-bottom color tints them like sunlit clouds.
//
// Refs: https://www.youtube.com/watch?v=LgnLB07HDSw (fresnel as alpha)


#ifdef GL_ES
precision highp float;
#endif

varying vec3 vObjPos;
varying vec3 vEyeNormal;
varying vec3 vEyePos;

uniform float uTime;
uniform vec3  uCloudSeed;
uniform float uSoftness;
uniform float uDensity;
uniform float uCloudAlpha;   // per-cloud wrap-edge fade
uniform vec3  uBaseColor;
uniform vec3  uShadowColor;

void main() {
    // Fresnel silhouette: opaque facing the camera, transparent at the rim.
    vec3 N = normalize(vEyeNormal);
    vec3 V = normalize(-vEyePos);
    float ndv = max(dot(N, V), 0.0);
    float silhouette = pow(ndv, uSoftness);

    // Wispy variation. Three sines at different freqs so they don't line up.
    // uCloudSeed varies per cloud; uTime slowly drifts the pattern.
    vec3 p = vObjPos * 0.5 + uCloudSeed + uTime * 0.08;
    float n = 0.5 + 0.5 * sin(p.x) * sin(p.y * 1.3) * sin(p.z * 0.9);

    // 50% density baseline so the body never carves into hard-edged holes.
    float density = uDensity * (0.5 + 0.5 * n);
    float alpha = clamp(silhouette * density, 0.0, 1.0);

    // Top brighter (sunlit), bottom darker (shadow).
    float up = clamp(vObjPos.y * 0.15 + 0.5, 0.0, 1.0);
    vec3 color = mix(uShadowColor, uBaseColor, up);

    gl_FragColor = vec4(color, alpha * uCloudAlpha);
}
