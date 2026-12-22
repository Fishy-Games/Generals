extends Node3D
## Generals Godot pivot test. Everything is built in code: no editor-only
## scene state, so the whole test reproduces headlessly (phone-first workflow:
## direct and review from anywhere, agents/CI run this, PC only for feel).
##
## Usage (after `npm run export` in the repo root and a one-off Godot import):
##   godot --path godot -- --view=hero --shot=res://screenshots/hero.png
##   godot --path godot -- --view=command --shot=res://screenshots/command.png
##   godot --path godot -- --view=first-person --shot=res://screenshots/first-person.png
##   godot --path godot -- --view=stress --shot=res://screenshots/stress.png
## Views: hero | side | command | first-person | stress (200 Abrams, MultiMesh)
## Prints one STATS line: view, frames measured, avg frame ms, draw calls,
## primitives. Frame ms on a software renderer says nothing about a real GPU.

const UNIT_PATH := "res://assets/m1a2-abrams.glb"
const STRESS_COUNT := 200 # 100 per team

var view := "hero"
var shot_path := ""
var measure_frames := 60

func _ready() -> void:
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--view="):
			view = arg.trim_prefix("--view=")
		elif arg.begins_with("--shot="):
			shot_path = arg.trim_prefix("--shot=")
		elif arg.begins_with("--frames="):
			measure_frames = maxi(1, int(arg.trim_prefix("--frames=")))
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	_build_environment()
	if view == "stress":
		_build_stress()
	else:
		_build_single()
	_run.call_deferred()

func _run() -> void:
	# Warm up (shader compile, shadow atlas), then measure steady frames.
	for i in 5:
		await get_tree().process_frame
	var start := Time.get_ticks_usec()
	for i in measure_frames:
		await get_tree().process_frame
	var avg_ms := float(Time.get_ticks_usec() - start) / 1000.0 / float(measure_frames)
	await RenderingServer.frame_post_draw
	print("STATS view=%s frames=%d avg_frame_ms=%.2f draw_calls=%d primitives=%d" % [
		view, measure_frames, avg_ms,
		int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)),
		int(Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME))])
	if shot_path != "":
		var img := get_viewport().get_texture().get_image()
		var err := img.save_png(shot_path)
		print("SHOT %s err=%d size=%dx%d" % [shot_path, err, img.get_width(), img.get_height()])
	get_tree().quit()

func _vehicle_material() -> ShaderMaterial:
	var mat := ShaderMaterial.new()
	mat.shader = load("res://vehicle.gdshader")
	return mat

func _build_environment() -> void:
	var sky_mat := ProceduralSkyMaterial.new()
	sky_mat.sky_top_color = Color(0.10, 0.26, 0.52)
	sky_mat.sky_horizon_color = Color(0.62, 0.68, 0.74)
	sky_mat.ground_bottom_color = Color(0.23, 0.18, 0.12)
	sky_mat.ground_horizon_color = Color(0.62, 0.68, 0.74)
	sky_mat.sun_angle_max = 12.0
	sky_mat.sun_curve = 0.06
	var sky := Sky.new()
	sky.sky_material = sky_mat
	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	env.ambient_light_energy = 0.65
	env.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.tonemap_exposure = 0.95
	env.fog_enabled = true
	env.fog_light_color = Color(0.62, 0.68, 0.74)
	env.fog_density = 0.0007
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)

	var sun := DirectionalLight3D.new()
	sun.light_color = Color(1.0, 0.88, 0.74)
	sun.light_energy = 1.7
	sun.shadow_enabled = true
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS
	sun.directional_shadow_max_distance = 400.0
	# Low sun ahead-left of the hero camera, roughly like the three.js viewer.
	sun.rotation_degrees = Vector3(-24.0, -38.0, 0.0)
	add_child(sun)

	var ground := MeshInstance3D.new()
	var plane := PlaneMesh.new()
	plane.size = Vector2(900, 900)
	ground.mesh = plane
	var gmat := ShaderMaterial.new()
	gmat.shader = load("res://ground.gdshader")
	ground.material_override = gmat
	add_child(ground)

func _camera(pos: Vector3, target: Vector3, fov: float = 38.0) -> Camera3D:
	var cam := Camera3D.new()
	cam.fov = fov
	cam.near = 0.08
	cam.far = 2000.0
	add_child(cam)
	cam.global_position = pos
	cam.look_at(target, Vector3.UP)
	cam.current = true
	return cam

func _load_unit() -> Node3D:
	var ps: PackedScene = load(UNIT_PATH)
	if ps == null:
		push_error("Could not load %s — run `npm run export` in the repo root, then import once: godot --headless --path godot --import" % UNIT_PATH)
		get_tree().quit(1)
		return null
	return ps.instantiate() as Node3D

func _apply_vehicle_shader(root: Node) -> void:
	var mat := _vehicle_material()
	for name in ["hull", "turret_mesh", "gun_mesh"]:
		var mi := root.find_child(name, true, false) as MeshInstance3D
		if mi:
			mi.set_surface_override_material(0, mat)

func _build_single() -> void:
	var unit := _load_unit()
	if unit == null:
		return
	add_child(unit)
	_apply_vehicle_shader(unit)
	# Exported axes in Godot: +x is the tank's forward, +y up. Turret yaw
	# matches the three.js screenshot tool's hero view (-0.13 rad).
	var turret := unit.find_child("turret", true, false) as Node3D
	var gun := unit.find_child("gun", true, false) as Node3D
	if turret:
		turret.rotation.y = -0.13
	if gun:
		gun.rotation.z = 0.03
	match view:
		"hero":
			_camera(Vector3(11.0, 4.0, 9.8), Vector3(0.3, 1.2, 0))
		"side":
			_camera(Vector3(0.4, 2.4, 17.5), Vector3(0.4, 1.3, 0))
		"command":
			_camera(Vector3(-18, 92, 58), Vector3(0, 0, 0))
		"first-person":
			var eye := unit.find_child("eye", true, false) as Node3D
			var from := eye.global_position if eye else Vector3(-0.9, 3.14, 0)
			var dir := Vector3(cos(0.13), -0.045, sin(0.13)).normalized()
			_camera(from, from + dir * 60.0, 52.0)
		_:
			push_error("Unknown view: " + view)
			get_tree().quit(1)

func _build_stress() -> void:
	# 200 Abrams (100 per team) as three MultiMeshes: hull, turret, gun.
	# Decals are omitted at this distance. Turret yaw and gun pitch vary per
	# instance, composed from the same pivots the exporter preserved.
	var unit := _load_unit()
	if unit == null:
		return
	var meshes := {}
	for name in ["hull", "turret_mesh", "gun_mesh"]:
		var mi := unit.find_child(name, true, false) as MeshInstance3D
		meshes[name] = mi.mesh
	unit.queue_free()

	var mat := _vehicle_material()
	var parts := {}
	for name in meshes:
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.mesh = meshes[name]
		mm.instance_count = STRESS_COUNT
		var mmi := MultiMeshInstance3D.new()
		mmi.multimesh = mm
		mmi.material_override = mat
		mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		# One big AABB: instances span the whole field, culling per-mesh
		# would wrongly hide them.
		mmi.custom_aabb = AABB(Vector3(-220, -5, -160), Vector3(440, 30, 320))
		add_child(mmi)
		parts[name] = mm

	var rng := RandomNumberGenerator.new()
	rng.seed = 20261223
	for i in STRESS_COUNT:
		var team := 0 if i < STRESS_COUNT / 2 else 1
		var slot := i % (STRESS_COUNT / 2)
		var col := slot % 10
		var row := slot / 10
		# Two blocks facing each other across x=0. Tank forward is +x, so
		# team 1 turns pi about Y.
		var pos := Vector3((col - 4.5) * 15.0 + (118.0 if team else -118.0) + (col * 0.0),
				0.0, (row - 4.5) * 12.0)
		if team == 0:
			pos.x = -28.0 - col * 15.0
		else:
			pos.x = 28.0 + col * 15.0
		var heading := 0.0 if team == 0 else PI
		heading += rng.randf_range(-0.06, 0.06)
		var base := Transform3D(Basis(Vector3.UP, heading), pos)
		var yaw := rng.randf_range(-0.55, 0.55)
		var pitch := rng.randf_range(-0.05, 0.12)
		var turret_t := base * Transform3D(Basis(Vector3.UP, yaw), Vector3(0.05, 0, 0))
		var gun_t := turret_t \
				* Transform3D(Basis(Vector3(0, 0, 1), pitch), Vector3(1.22, 1.99, 0)) \
				* Transform3D(Basis.IDENTITY, Vector3(0, -1.99, 0))
		(parts["hull"] as MultiMesh).set_instance_transform(i, base)
		(parts["turret_mesh"] as MultiMesh).set_instance_transform(i, turret_t)
		(parts["gun_mesh"] as MultiMesh).set_instance_transform(i, gun_t)
	_camera(Vector3(-118, 96, 152), Vector3(0, 0, 0), 42.0)
