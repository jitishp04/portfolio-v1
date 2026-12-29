"""Renders the robot for the home page: a photo and an X-ray, once whole and once per head pose.

blender -b --factory-startup -P tools/robot/render.py -- <G1 folder> <frames folder> [pitch,yaw ...]

Finished pictures are skipped, so it can be stopped and started again. Name
poses of the grid (2,7 is the centre) to render only those.
"""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).parent))
import materials  # noqa: E402
import model  # noqa: E402

# The grid of head poses in degrees, and the part of the picture that changes
# with it: keep in step with pack.py and with frames.ts and painter.ts.
YAW, PITCH = [-33.6 + 4.8 * i for i in range(15)], [-12 + 6 * i for i in range(5)]
HEAD = (0.24, 0.76, 0.47, 1.0)  # left, right, bottom, top
SIZE = 1100


def softbox(name, place, at, size, power, color=(1, 1, 1), soft=0.35, mirrored=True):
    """A light that is brightest in the middle and fades towards its frame, like a real diffuser."""
    lamp = bpy.data.lights.new(name, "AREA")
    lamp.shape, lamp.energy, lamp.color, lamp.use_nodes = "RECTANGLE", power, color, True
    lamp.size, lamp.size_y = size
    tree = lamp.node_tree
    link = tree.links.new
    place_on = materials.node(tree, "ShaderNodeSeparateXYZ")
    link(materials.node(tree, "ShaderNodeNewGeometry").outputs["Parametric"], place_on.inputs[0])
    fades = []
    for axis in place_on.outputs[:2]:
        inward = materials.node(tree, "ShaderNodeMath", operation="PINGPONG")
        inward.inputs[1].default_value = 0.5
        link(axis, inward.inputs[0])
        fade = materials.node(tree, "ShaderNodeMapRange", interpolation_type="SMOOTHSTEP", **{"From Max": soft})
        link(inward.outputs[0], fade.inputs["Value"])
        fades.append(fade.outputs[0])
    both = materials.node(tree, "ShaderNodeMath", operation="MULTIPLY")
    strength = materials.node(tree, "ShaderNodeMath", operation="MULTIPLY_ADD")
    strength.inputs[1].default_value, strength.inputs[2].default_value = 1.6, 0.02
    for i, fade in enumerate(fades):
        link(fade, both.inputs[i])
    link(both.outputs[0], strength.inputs[0])
    link(strength.outputs[0], next(n for n in tree.nodes if n.type == "EMISSION").inputs["Strength"])

    light = bpy.data.objects.new(name, lamp)
    bpy.context.scene.collection.objects.link(light)
    light.location = place
    light.rotation_euler = (Vector(at) - Vector(place)).to_track_quat("-Z", "Y").to_euler()
    light.visible_camera, light.visible_glossy = False, mirrored


def studio(scene):
    scene.world = bpy.data.worlds.new("studio")
    scene.world.use_nodes = True
    scene.world.node_tree.nodes["Background"].inputs[0].default_value = (0.012, 0.012, 0.013, 1)
    cool = (0.94, 0.97, 1)
    softbox("key", (0.52, 0.74, 0.98), (0, 0.02, 0.38), (0.46, 0.66), 24, (1, 0.99, 0.98), 0.3)
    softbox("rim right", (-0.42, -0.72, 0.62), (0, 0, 0.36), (0.16, 0.95), 17, cool)
    softbox("rim left", (-0.50, 0.70, 0.50), (0, 0, 0.36), (0.12, 0.85), 11, cool)
    softbox("side", (0.35, -0.95, 0.42), (0, 0, 0.38), (0.12, 0.85), 3.4, (0.96, 0.98, 1), 0.5)
    softbox("top", (-0.12, 0, 1.15), (0, 0, 0.4), (0.4, 0.35), 5)
    softbox("front", (1.5, 0.5, 0.75), (0, 0, 0.42), (1.5, 1.1), 7, soft=0.5, mirrored=False)

    lens, width, target = 105, 0.43, Vector((0, 0, 0.362))
    distance = width / 2 / (18 / lens)
    camera = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
    scene.collection.objects.link(camera)
    scene.camera = camera
    camera.location = target + Vector((distance, 0, 0.015))
    camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
    camera.data.lens = lens
    camera.data.dof.use_dof = True
    camera.data.dof.focus_distance = distance - 0.07
    camera.data.dof.aperture_fstop = 5.6


def quality(scene):
    cycles = bpy.context.preferences.addons["cycles"].preferences
    cycles.compute_device_type = "OPTIX"  # an NVIDIA card: use CUDA, HIP, METAL or NONE for others
    cycles.get_devices()
    for device in cycles.devices:
        device.use = device.type == "OPTIX"
    scene.render.engine, scene.cycles.device = "CYCLES", "GPU"
    scene.cycles.use_denoising, scene.cycles.denoiser = True, "OPENIMAGEDENOISE"
    scene.cycles.denoising_use_gpu = True
    scene.render.resolution_x = scene.render.resolution_y = SIZE
    scene.render.use_persistent_data = True
    scene.render.film_transparent = True
    scene.view_settings.view_transform, scene.view_settings.look = "AgX", "AgX - Medium High Contrast"


def switch_to_xray(scene):
    glass = materials.xray()
    for thing in bpy.data.objects:
        if thing.type == "LIGHT" or thing.name in ("channel", "led", "plate_edge", "mark"):
            thing.hide_render = True
        elif thing.type == "MESH":
            for i in range(len(thing.data.materials)):
                thing.data.materials[i] = glass
    scene.world.node_tree.nodes["Background"].inputs[0].default_value = (0, 0, 0, 1)
    scene.render.film_transparent = False
    scene.view_settings.view_transform, scene.view_settings.look = "Standard", "None"
    scene.cycles.transparent_max_bounces = 128
    scene.camera.data.dof.use_dof = False


def main():
    source, frames, *chosen = sys.argv[sys.argv.index("--") + 1 :]
    poses = [tuple(map(int, pose.split(","))) for pose in chosen] or [(p, y) for p in range(len(PITCH)) for y in range(len(YAW))]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    head = model.build(Path(source), materials.palette())
    quality(scene)
    studio(scene)
    scene.render.border_min_x, scene.render.border_max_x, scene.render.border_min_y, scene.render.border_max_y = HEAD

    def shot(name, samples, cropped):
        path = Path(frames).resolve() / f"{name}.png"
        if path.exists():
            return
        scene.cycles.samples = samples
        scene.render.use_border = scene.render.use_crop_to_border = cropped
        scene.render.filepath = str(path)
        bpy.ops.render.render(write_still=True)

    for kind, samples in (("photo", 96), ("xray", 10)):
        if kind == "xray":
            switch_to_xray(scene)
        model.turn_head(head, 0, 0)
        shot(f"{kind}_body", samples * 2, cropped=False)
        for p, y in poses:
            model.turn_head(head, math.radians(YAW[y]), math.radians(PITCH[p]))
            shot(f"{kind}_{p}_{y:02d}", samples, cropped=True)


main()
