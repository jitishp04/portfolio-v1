"""Builds the JP-01 humanoid, in metres: x is forward, y the robot's left, z up.

The arms and torso are the upper body of Unitree's G1 (BSD-3-Clause, see
LICENSE-unitree-g1.txt), restyled. The helmet, visor, chest plate and materials
are made here.
"""
import math
import xml.etree.ElementTree as ElementTree
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Euler, Matrix, Quaternion, Vector
from mathutils.bvhtree import BVHTree

# Keep these in step with src/components/robot/geometry.ts.
HEAD = Vector((0.004, 0, 0.462))
NECK = Vector((-0.006, 0, 0.405))  # the head turns about this point
HELMET = 0.0925  # half the helmet's height, the unit its shape is given in

MM = 0.001


# ---------- helpers ----------

def smooth(thing, angle=32):
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = thing
    thing.select_set(True)
    bpy.ops.object.shade_auto_smooth(angle=math.radians(angle))


def paint(thing, material):
    thing.data.materials.clear()
    thing.data.materials.append(material)


def surface(name, points, material, mask):
    """A mesh from a (rows, columns, 3) array of points, with the faces whose corners all pass the mask."""
    rows, columns, _ = points.shape
    index = np.arange(rows * columns).reshape(rows, columns)
    quads = np.stack([index[:-1, :-1], index[1:, :-1], index[1:, 1:], index[:-1, 1:]], -1).reshape(-1, 4)
    quads = quads[mask.reshape(-1)[quads].all(1)]
    used = np.unique(quads)
    renumbered = np.full(rows * columns, -1)
    renumbered[used] = np.arange(len(used))
    corners = points.reshape(-1, 3)[used]
    quads = renumbered[quads]

    mesh = bpy.data.meshes.new(name)
    mesh.vertices.add(len(corners))
    mesh.vertices.foreach_set("co", corners.astype(np.float32).ravel())
    mesh.loops.add(quads.size)
    mesh.loops.foreach_set("vertex_index", quads.astype(np.int32).ravel())
    mesh.polygons.add(len(quads))
    mesh.polygons.foreach_set("loop_start", np.arange(0, quads.size, 4, dtype=np.int32))
    mesh.update(calc_edges=True)
    mesh.polygons.foreach_set("use_smooth", np.ones(len(quads), bool))
    mesh.materials.append(material)
    made = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(made)
    return made


def slopes(values):
    return np.gradient(values, axis=0), np.gradient(values, axis=1)


def normals(down, across):
    n = np.cross(down, across)
    return n / (np.linalg.norm(n, axis=-1, keepdims=True) + 1e-12)


def distance_along(values, down, across):
    """Turns a function that is zero on a line into the distance from that line along the surface."""
    a, b = slopes(values)
    return values / np.sqrt(a**2 / (down**2).sum(-1) + b**2 / ((across**2).sum(-1) + 1e-12) + 1e-9)


def fillet(distance, radius):
    """How far a rounded edge lies below the surface, at a distance from the edge."""
    inner = np.clip(radius - distance, 0, radius)
    return np.where(distance < radius, radius - np.sqrt(np.clip(radius**2 - inner**2, 0, None)), 0)


def groove(distance, width, power=0.5):
    """1 in the middle of a line, 0 beside it."""
    return np.clip(1 - np.abs(distance) / (width / 2), 0, 1) ** power


# ---------- helmet ----------

def egg(theta, phi):
    """An egg of half-height 1, whose depth, width and middle change with height."""
    z, ring = np.cos(theta), np.sin(theta)
    up = z / np.sqrt(z * z + 0.45)
    depth, width, middle = 0.86 + 0.085 * up, 0.725 + 0.055 * up, -0.02 - 0.05 * up
    c, s = np.cos(phi), np.sin(phi)
    soften = lambda v: np.sign(v) * np.abs(v) ** (2 / 2.12)
    return np.stack([middle + depth * ring * soften(c), width * ring * soften(s), z], -1)


def outline(points):
    """Zero on the visor's edge, negative on the glass."""
    x, y, z = np.moveaxis(points, -1, 0)
    width = 1.06 - 0.20 * np.clip((0.25 - z) / 0.95, 0, 1) ** 1.5
    across = np.abs(np.arctan2(y / 0.76, x + 0.10)) / width
    return (across**2.8 + (np.abs(z - 0.02) / 0.735) ** 2.8) ** (1 / 2.8) - 1


def helmet(materials):
    """The shell, the visor's glass, and the lit channel between them."""
    phi = np.linspace(-math.pi, math.pi, 1700)
    phi = phi - 0.45 * np.sin(phi)  # denser at the front
    points = egg(*np.meshgrid(np.linspace(0.0005, math.pi - 0.0005, 1100), phi, indexing="ij"))
    down, across = slopes(points)
    out = normals(down, across)
    edge = np.clip(distance_along(outline(points), down, across), -1, 1) * HELMET
    place, z = points * HELMET, points[..., 2]

    seam = np.where((edge > 0) & (z > 0), groove(place[..., 1], 0.9 * MM) * 0.9 * MM, 0)
    ring = np.hypot(place[..., 0] + 0.016, place[..., 2] - 0.002) - 0.0185
    ear = np.where(np.abs(points[..., 1]) > 0.45, groove(ring, 1.0 * MM) * MM, 0)
    lip = groove(edge + 0.95 * MM, 1.24 * MM)

    sunk = lambda depth: place - out * depth[..., None]
    flat = np.ones_like(edge)
    return [
        surface("shell", sunk(fillet(edge, 1.6 * MM) + seam + ear), materials["helmet"], edge >= -0.05 * MM),
        surface("channel", sunk(3.2 * MM * flat), materials["channel"], np.abs(edge + 0.9 * MM) < 3.6 * MM),
        surface("glass", sunk(0.35 * MM + fillet(-1.9 * MM - edge, 1.5 * MM)), materials["glass"], edge <= -1.85 * MM),
        surface("led", sunk(2.3 * MM - lip * 0.6 * MM), materials["led"], (np.abs(edge + 0.95 * MM) < 0.62 * MM) & (z < 0.42)),
    ]


# ---------- body ----------

def frame(element):
    position = Vector([float(v) for v in element.get("pos", "0 0 0").split()])
    turn = Quaternion([float(v) for v in element.get("quat", "1 0 0 0").split()])
    return Matrix.Translation(position) @ turn.to_matrix().to_4x4()


def load(folder: Path, pose):
    """Imports G1's upper body from its MuJoCo description, with some joints turned."""
    root = ElementTree.parse(folder / "g1.xml").getroot()
    files = {m.get("name", Path(m.get("file")).stem): m.get("file") for m in root.find("asset").findall("mesh")}
    parts = {}

    def walk(body, at):
        at = at @ frame(body) @ pose.get(body.get("name"), Matrix())
        for shape in body.findall("geom"):
            name = shape.get("mesh")
            if shape.get("class") != "visual" or not name or name == "logo_link":
                continue
            path = folder / "assets" / files[name]
            if not path.exists():
                continue  # the hands are out of the picture
            bpy.ops.wm.stl_import(filepath=str(path))
            part = bpy.context.selected_objects[0]
            part.name, part.matrix_world = name, at @ frame(shape)
            parts[name] = part
        for child in body.findall("body"):
            walk(child, at)

    walk(next(b for b in root.iter("body") if b.get("name") == "waist_yaw_link"), Matrix())
    return parts


def cut_above(part, point, normal):
    mesh = bmesh.new()
    mesh.from_mesh(part.data)
    back = part.matrix_world.inverted()
    everything = mesh.verts[:] + mesh.edges[:] + mesh.faces[:]
    direction = (back.to_3x3() @ Vector(normal)).normalized()
    bmesh.ops.bisect_plane(mesh, geom=everything, plane_co=back @ Vector(point), plane_no=direction, clear_outer=True)
    mesh.to_mesh(part.data)
    mesh.free()


def remove_hooks(torso):
    """Takes off the two lifting hooks beside the neck."""
    mesh = bmesh.new()
    mesh.from_mesh(torso.data)
    seen, hooks = set(), []
    for start in mesh.verts:
        if start in seen:
            continue
        seen.add(start)
        todo, piece = [start], []
        while todo:
            vertex = todo.pop()
            piece.append(vertex)
            for edge in vertex.link_edges:
                other = edge.other_vert(vertex)
                if other not in seen:
                    seen.add(other)
                    todo.append(other)
        places = [torso.matrix_world @ v.co for v in piece]
        heights, sides = [p.z for p in places], [abs(p.y) for p in places]
        if min(heights) > 0.31 and max(heights) > 0.335 and min(sides) > 0.05 and max(sides) < 0.1:
            hooks += piece
    bmesh.ops.delete(mesh, geom=hooks, context="VERTS")
    mesh.to_mesh(torso.data)
    mesh.free()


def blur(values, width):
    weights = np.exp(-0.5 * (np.arange(-3 * width, 3 * width + 1) / width) ** 2)
    weights /= weights.sum()
    once = lambda line: np.convolve(np.pad(line, 3 * width, mode="edge"), weights, "valid")
    return np.apply_along_axis(once, 1, np.apply_along_axis(once, 0, values))


def finer(values, rows, columns):
    """Resamples with a Catmull-Rom curve, so that the result is smooth up close."""
    for axis, count in ((0, rows), (1, columns)):
        lines = np.moveaxis(values, axis, 0)
        at = np.linspace(0, len(lines) - 1, count)
        first = np.clip(at.astype(int), 0, len(lines) - 2)
        t = (at - first)[:, None]
        a, b, c, d = (lines[np.clip(first + k, 0, len(lines) - 1)] for k in (-1, 0, 1, 2))
        curve = 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3)
        values = np.moveaxis(curve, 0, axis)
    return values


def torso_radius(torso, heights, angles):
    """The torso's distance from its axis in every direction, measured with rays from outside."""
    mesh = bmesh.new()
    mesh.from_mesh(torso.data)
    mesh.transform(torso.matrix_world)
    tree = BVHTree.FromBMesh(mesh)
    mesh.free()
    radius = np.full((len(heights), len(angles)), np.nan)
    for i, z in enumerate(heights):
        for j, angle in enumerate(angles):
            direction = Vector((math.cos(angle), math.sin(angle), 0))
            hit = tree.ray_cast(Vector((0, 0, z)) + direction * 0.3, -direction)
            if hit[0]:
                radius[i, j] = 0.3 - hit[3]
        missing = np.isnan(radius[i]) | (radius[i] < 0.03)
        if missing.any():  # above the collar: borrow from the row below
            radius[i, missing] = radius[i - 1, missing]
    return blur((radius + radius[:, ::-1]) / 2, 5)  # one side has a hatch: make both alike


def chest(torso, materials):
    """Gives the torso a white front plate over black knit, with a gap, a shallow panel, screws and a marking."""
    remove_hooks(torso)
    paint(torso, materials["knit"])
    smooth(torso)
    bpy.context.view_layer.update()

    # The plate is the torso's own surface, lifted and given edges.
    bottom, top, side = 0.10, 0.335, 1.75
    rows, columns = 1300, 1700
    radius = finer(torso_radius(torso, np.linspace(bottom, top, 300), np.linspace(-side, side, 420)), rows, columns)
    z, angle = np.meshgrid(np.linspace(bottom, top, rows), np.linspace(-side, side, columns), indexing="ij")
    points = np.stack([radius * np.cos(angle), radius * np.sin(angle), z], -1)
    y = np.abs(points[..., 1])
    down, across = slopes(points)
    out = normals(across, down)
    away = lambda values: distance_along(values, down, across)
    joined = lambda a, b, round_: np.maximum(a, b) + np.clip(round_ - np.abs(a - b), 0, None) ** 2 / (4 * round_)

    half_width = np.interp(z, [0.10, 0.15, 0.19, 0.23, 0.262, 0.29, 0.335], [0.056, 0.0625, 0.0715, 0.0815, 0.0885, 0.0905, 0.084])
    half_width = finer(blur(half_width[::5, ::5], 9), rows, columns)
    collar = 0.3225 - 0.0165 * np.exp(-((y / 0.047) ** 2)) - 0.02 * np.clip((y - 0.066) / 0.03, 0, 1) ** 2
    edge = away(joined(y - half_width, z - collar, 0.016))
    chevron = z - (0.2075 + 0.022 * (y / 0.075) ** 1.5)
    gap = groove(away(chevron), 1.1 * MM, 0.4) * 2.2 * MM
    panel = np.clip(-away(joined(y - half_width + 0.014, chevron + 0.004, 0.006)) / (0.9 * MM), 0, 1)
    panel = panel**2 * (3 - 2 * panel) * 0.8 * MM

    lifted = lambda height: points + out * height[..., None]
    plate = surface("plate", lifted(2.6 * MM - gap - panel - fillet(-edge, 1.5 * MM)), materials["white"], edge <= 0)
    rim = np.abs(edge + 0.2 * MM) < MM
    surface("plate_edge", lifted(1.1 * MM - np.clip(edge, -MM, MM) * 1.2), materials["channel"], rim)
    marking(plate, materials["print"])
    screws(plate, materials)


def marking(plate, material):
    text = bpy.data.curves.new("mark", "FONT")
    text.body, text.size, text.align_x, text.space_character, text.resolution_u = "JP–01", 0.0085, "CENTER", 1.35, 8
    font = Path("C:/Windows/Fonts/seguisb.ttf")
    if font.exists():
        text.font = bpy.data.fonts.load(str(font))
    mark = bpy.data.objects.new("mark", text)
    bpy.context.scene.collection.objects.link(mark)
    mark.matrix_world = Matrix.Translation((0.14, 0, 0.268)) @ Euler((math.pi / 2, 0, math.pi / 2)).to_matrix().to_4x4()
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = mark
    mark.select_set(True)
    bpy.ops.object.convert(target="MESH")
    mark = bpy.context.object
    wrap = mark.modifiers.new("wrap", "SHRINKWRAP")
    wrap.wrap_method, wrap.target, wrap.offset = "PROJECT", plate, 0.00012
    wrap.use_project_z = wrap.use_negative_direction = True
    wrap.use_positive_direction = False
    paint(mark, material)


def screws(plate, materials):
    """Hex sockets, sunk into the plate."""
    tree = BVHTree.FromObject(plate, bpy.context.evaluated_depsgraph_get())
    for y, z in ((0.0745, 0.2985), (-0.0745, 0.2985), (0.0655, 0.2355), (-0.0655, 0.2355)):
        place, normal, _, _ = tree.ray_cast(Vector((0.3, y, z)), Vector((-1, 0, 0)))
        normal = normal if normal.x > 0 else -normal
        for radius, depth, lift, material, sides in (
            (0.0026, 0.0003, 0, "channel", 48),
            (0.0021, 0.0008, 0, "steel", 48),
            (0.00105, 0.0009, 0.00005, "channel", 6),
        ):
            bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=depth, location=place + normal * lift, vertices=sides)
            screw = bpy.context.object
            screw.rotation_mode = "QUATERNION"
            screw.rotation_quaternion = normal.to_track_quat("Z", "Y")
            paint(screw, materials[material])
            smooth(screw)


def build(folder: Path, materials):
    """Makes the whole robot and returns the parts of its head, which `turn_head` moves."""
    pose = {}
    for side, sign in (("left", 1), ("right", -1)):
        pose[f"{side}_elbow_link"] = Matrix.Rotation(math.radians(66), 4, "Y")
        pose[f"{side}_shoulder_roll_link"] = Matrix.Rotation(math.radians(5 * sign), 4, "X")
    parts = load(folder, pose)
    looks = {
        "torso_link": "white", "shoulder_roll": "white", "shoulder_yaw": "white", "elbow": "white",
        "shoulder_pitch": "graphite", "wrist": "graphite", "waist": "graphite", "head_link": "knit",
    }
    for name, part in parts.items():
        paint(part, materials[next(look for key, look in looks.items() if key in name)])
        smooth(part)
    cut_above(parts["head_link"], (0, 0, 0.402), (0.62, 0, 1))  # only its neck is kept
    chest(parts["torso_link"], materials)
    return helmet(materials)


def turn_head(head, yaw, pitch):
    """Turns the head, in radians. It tilts a little when it turns and nods at once."""
    turned = Euler((yaw * pitch / 2, pitch, yaw), "XYZ").to_matrix().to_4x4()
    for part in head:
        part.matrix_world = Matrix.Translation(NECK) @ turned @ Matrix.Translation(HEAD - NECK)
