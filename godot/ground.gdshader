// Dry coastal ground for the Godot test scene: a plain approximation of the
// three.js viewer's terrain colours, not a port of core/world.js.
shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;

varying vec3 v_world;

void vertex() {
	v_world = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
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
	for (int i = 0; i < 5; i++) {
		v += a * vnoise(p);
		p = mat2(vec2(1.6, 1.2), vec2(-1.2, 1.6)) * p;
		a *= 0.5;
	}
	return v;
}

void fragment() {
	vec2 p = v_world.xz;
	float broad = fbm(p * 0.02);
	float mid = fbm(p * 0.18);
	float fine = vnoise(p * 2.4);
	vec3 grass = mix(vec3(0.20, 0.16, 0.07), vec3(0.35, 0.27, 0.13), clamp(mid * 1.2 - 0.1, 0.0, 1.0));
	grass = mix(grass, vec3(0.12, 0.12, 0.05), smoothstep(0.55, 0.75, broad) * 0.7);
	vec3 dirt = mix(vec3(0.26, 0.20, 0.14), vec3(0.43, 0.35, 0.26), clamp(mid - 0.05, 0.0, 1.0));
	float dirt_mask = smoothstep(0.58, 0.72, broad * 0.7 + mid * 0.35);
	vec3 k = mix(grass, dirt, dirt_mask);
	k *= (0.75 + 0.45 * fine) * 0.58; // shader colours are linear
	ALBEDO = k;
	ROUGHNESS = 0.96;
	METALLIC = 0.0;
	SPECULAR = 0.25;
}
