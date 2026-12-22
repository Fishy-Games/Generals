// Vehicle paint for exported Generals units. Approximates core/world.js
// vehicleMat() in three.js: weathered paint driven by object-space position,
// so no UV unwrap is needed.
//
// Exporter packing (tools/export.mjs):
//   COLOR  = linear base colour from core/parts.js
//   UV     = (edge, roughness)     [glTF TEXCOORD_0]
//   UV2    = (metalness, paint/2)  [glTF TEXCOORD_1; paint > 1 = camo shift]
// VERTEX is mesh-local, which for hull/turret/gun is measured from the ground
// (the gun mesh keeps ground-relative height, as AGENTS.md requires), so dust
// and shelter shading below work the same instanced or not.
shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;

uniform vec2 shelter = vec2(1.76, 1.5); // meta.shelter: half width, height

varying vec3 v_local;
varying vec3 v_normal_local;
varying vec3 v_colour;
varying vec4 v_paint; // edge, roughness, metalness, paint

void vertex() {
	v_local = VERTEX;
	v_normal_local = NORMAL;
	v_colour = COLOR.rgb;
	v_paint = vec4(UV, UV2);
}

float hash12(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash12(i), hash12(i + vec2(1, 0)), f.x),
			mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
	float v = 0.0;
	float a = 0.5;
	for (int i = 0; i < 4; i++) {
		v += a * vnoise(p);
		p = mat2(vec2(1.6, 1.2), vec2(-1.2, 1.6)) * p;
		a *= 0.5;
	}
	return v;
}
// Triplanar sample of the fbm field, like tp() in core/world.js.
float tri(vec3 p, vec3 n, float scale) {
	vec3 w = pow(abs(n), vec3(6.0));
	w /= w.x + w.y + w.z;
	return fbm(p.zy * scale) * w.x + fbm(p.xz * scale) * w.y + fbm(p.xy * scale) * w.z;
}

void fragment() {
	vec3 n = normalize(v_normal_local);
	float edge = v_paint.x;
	float rough = v_paint.y;
	float metal = v_paint.z;
	float paint = v_paint.w * 2.0;

	float a = tri(v_local, n, 0.23);
	float b = tri(v_local + 0.3, n, 0.9);
	float c = tri(v_local, n, 3.1);

	vec3 k = v_colour;
	// Broad tonal variation and sun-faded patches on painted surfaces.
	k *= mix(1.0, 0.80 + 0.40 * a, paint);
	k = mix(k, k * vec3(1.10, 1.05, 0.95) * 1.10, paint * smoothstep(0.5, 0.8, b) * 0.5);
	// Rain streaks down vertical plates.
	float side = 1.0 - abs(n.y);
	float hu = abs(n.x) > abs(n.z) ? v_local.z : v_local.x;
	float streak = vnoise(vec2(hu * 1.15, v_local.y * 0.055)) * 0.65
			+ vnoise(vec2(hu * 3.7, v_local.y * 0.12)) * 0.35;
	k *= 1.0 - paint * side * smoothstep(0.52, 0.80, streak) * 0.42;
	// Oil and soot blotches.
	float oil = smoothstep(0.66, 0.80, b * 0.6 + a * 0.45) * paint;
	k *= 1.0 - 0.35 * oil;
	rough -= 0.16 * oil;
	// Worn edges: dusted paint first, bare steel where the noise bites.
	float wear = edge * smoothstep(0.40, 0.62, c * 0.5 + b * 0.55);
	k = mix(k, k * 1.30 + 0.018, paint * edge * 0.45);
	k = mix(k, vec3(0.17, 0.145, 0.12), paint * wear * 0.62);
	metal = mix(metal, 0.75, paint * wear * 0.6);
	rough = mix(rough, 0.42, paint * wear * 0.5);
	// Chips across flat plates.
	float chip = smoothstep(0.73, 0.77, c * 0.55 + b * 0.5) * paint;
	k = mix(k, vec3(0.13, 0.105, 0.085), chip * 0.7);
	// Dust settles on top faces and climbs from the ground; smooth dark
	// materials (rubber, glass) resist it, as in the three.js shader.
	float low = smoothstep(1.55, 0.25, v_local.y + (a - 0.5) * 0.9);
	float up = smoothstep(0.55, 0.95, n.y);
	float dust = clamp(up * (0.25 + 0.5 * smoothstep(0.35, 0.7, b))
			+ low * (0.38 + 0.6 * smoothstep(0.3, 0.7, b)), 0.0, 0.92);
	dust *= 1.0 - smoothstep(0.0, 0.1, 0.12 - v_paint.y) * 0.8;
	vec3 dust_colour = mix(vec3(0.35, 0.275, 0.19), vec3(0.47, 0.375, 0.265), c);
	k = mix(k, dust_colour * (0.78 + 0.35 * c), dust * mix(0.70, 0.78, paint));
	rough = mix(rough, 0.95, dust);
	metal *= 1.0 - dust * 0.85;
	// Sheltered running gear and undersides stay dark.
	float inside = smoothstep(shelter.x, shelter.x - 0.51, abs(v_local.z))
			* smoothstep(shelter.y, shelter.y - 0.6, v_local.y);
	k *= mix(1.0, 0.72, inside);

	ALBEDO = k;
	ROUGHNESS = clamp(rough, 0.04, 1.0);
	METALLIC = clamp(metal, 0.0, 1.0);
	SPECULAR = 0.5;
	AO = mix(1.0, 0.26, inside) * mix(1.0, 0.55, smoothstep(0.2, 0.9, -n.y));
}
