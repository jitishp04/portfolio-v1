"""The robot's materials, as Cycles shader graphs."""
import math

import bpy


def new(name):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    return material, material.node_tree, material.node_tree.nodes["Principled BSDF"]


def node(tree, kind, **settings):
    """Adds a node. Settings name either its inputs or its properties."""
    made = tree.nodes.new(kind)
    for key, value in settings.items():
        if key in made.inputs:
            made.inputs[key].default_value = value
        else:
            setattr(made, key, value)
    return made


def output(tree):
    return next(n for n in tree.nodes if n.type == "OUTPUT_MATERIAL").inputs[0]


def spread(tree, value, source, target):
    """Maps a value from one range to another."""
    made = node(tree, "ShaderNodeMapRange", **{"From Min": source[0], "From Max": source[1], "To Min": target[0], "To Max": target[1]})
    tree.links.new(value, made.inputs["Value"])
    return made.outputs[0]


def painted(name, color, rough, coat=0.35, metal=0.0, peel=0.012, bevel=0.0007, dirt=0.55, smudge=0.10):
    """Satin paint: fine orange peel, uneven roughness, rounded edges and a little dirt in the gaps."""
    material, tree, surface = new(name)
    link = tree.links.new
    place = node(tree, "ShaderNodeTexCoord").outputs["Object"]

    fine = node(tree, "ShaderNodeTexNoise", Scale=1400.0, Detail=2.0)
    link(place, fine.inputs["Vector"])
    edges = node(tree, "ShaderNodeBevel", samples=6, Radius=bevel)
    bump = node(tree, "ShaderNodeBump", Strength=peel, Distance=0.001)
    link(fine.outputs[0], bump.inputs["Height"])
    link(edges.outputs[0], bump.inputs["Normal"])
    link(bump.outputs[0], surface.inputs["Normal"])

    large = node(tree, "ShaderNodeTexNoise", Scale=26.0, Detail=6.0, Roughness=0.62)
    link(place, large.inputs["Vector"])
    link(spread(tree, large.outputs[0], (0.35, 0.7), (rough - smudge / 2, rough + smudge)), surface.inputs["Roughness"])

    gaps = node(tree, "ShaderNodeAmbientOcclusion", samples=6, Distance=0.006)
    tint = node(tree, "ShaderNodeVectorMath", operation="SCALE")
    tint.inputs[0].default_value = color
    link(spread(tree, gaps.outputs["AO"], (0.25, 0.8), (1 - dirt, 1.0)), tint.inputs["Scale"])
    link(tint.outputs[0], surface.inputs["Base Color"])

    surface.inputs["Metallic"].default_value = metal
    surface.inputs["Coat Weight"].default_value = coat
    surface.inputs["Coat Roughness"].default_value = 0.12
    return material


def knit(name, color=(0.012, 0.012, 0.013)):
    """Technical knit, like a gaiter: rows of V stitches wrapped around the vertical axis."""
    material, tree, surface = new(name)
    link = tree.links.new

    def math_node(operation, *values):
        made = node(tree, "ShaderNodeMath", operation=operation)
        for i, value in enumerate(values):
            if hasattr(value, "links"):
                link(value, made.inputs[i])
            else:
                made.inputs[i].default_value = value
        return made.outputs[0]

    place = node(tree, "ShaderNodeSeparateXYZ")
    link(node(tree, "ShaderNodeNewGeometry").outputs["Position"], place.inputs[0])
    x, y, z = place.outputs
    around = math_node("MULTIPLY", math_node("ARCTAN2", y, math_node("ADD", x, 0.01)), 26.0)
    slant = math_node("ABSOLUTE", math_node("SUBTRACT", math_node("FRACT", around), 0.5))
    along = math_node("ADD", math_node("MULTIPLY", z, 430.0), math_node("MULTIPLY", slant, 2.2))
    row = math_node("ABSOLUTE", math_node("SINE", math_node("MULTIPLY", along, math.pi)))
    column = math_node("SINE", math_node("MULTIPLY", math_node("FRACT", math_node("MULTIPLY", around, 2.0)), math.pi))
    height = math_node("MULTIPLY", math_node("POWER", row, 0.6), math_node("POWER", math_node("ABSOLUTE", column), 0.5))

    bump = node(tree, "ShaderNodeBump", Strength=1.0, Distance=0.0012)
    link(height, bump.inputs["Height"])
    link(bump.outputs[0], surface.inputs["Normal"])
    tint = node(tree, "ShaderNodeVectorMath", operation="SCALE")
    tint.inputs[0].default_value = color
    link(math_node("ADD", math_node("MULTIPLY", height, 1.1), 0.25), tint.inputs["Scale"])
    link(tint.outputs[0], surface.inputs["Base Color"])
    surface.inputs["Roughness"].default_value = 0.75
    surface.inputs["Sheen Weight"].default_value = 0.35
    surface.inputs["Sheen Roughness"].default_value = 0.4
    return material


def glow(name, strength):
    material, _, surface = new(name)
    surface.inputs["Base Color"].default_value = (0, 0, 0, 1)
    surface.inputs["Emission Color"].default_value = (1, 1, 1, 1)
    surface.inputs["Emission Strength"].default_value = strength
    return material


def smoked(name, clear=0.10):
    """Smoked visor glass: a mirror-smooth coat over a dark tint."""
    material, tree, surface = new(name)
    link = tree.links.new
    tree.nodes.remove(surface)
    mix = node(tree, "ShaderNodeMixShader")
    link(node(tree, "ShaderNodeFresnel", IOR=1.55).outputs[0], mix.inputs[0])
    link(node(tree, "ShaderNodeBsdfTransparent", Color=(clear, clear, clear * 1.02, 1)).outputs[0], mix.inputs[1])
    link(node(tree, "ShaderNodeBsdfGlossy", Roughness=0.015).outputs[0], mix.inputs[2])
    link(mix.outputs[0], output(tree))
    return material


def xray(name="xray"):
    """See-through: surfaces only glow where they turn away from the camera."""
    material, tree, surface = new(name)
    link = tree.links.new
    tree.nodes.remove(surface)
    facing = node(tree, "ShaderNodeMath", operation="POWER")
    facing.inputs[1].default_value = 4.0
    link(node(tree, "ShaderNodeLayerWeight", Blend=0.5).outputs["Facing"], facing.inputs[0])
    strength = node(tree, "ShaderNodeMath", operation="MULTIPLY_ADD")
    strength.inputs[1].default_value, strength.inputs[2].default_value = 0.42, 0.008
    link(facing.outputs[0], strength.inputs[0])
    light = node(tree, "ShaderNodeEmission")
    link(strength.outputs[0], light.inputs["Strength"])
    both = node(tree, "ShaderNodeAddShader")
    link(light.outputs[0], both.inputs[0])
    link(node(tree, "ShaderNodeBsdfTransparent").outputs[0], both.inputs[1])
    link(both.outputs[0], output(tree))
    return material


def palette():
    return {
        "white": painted("white", (0.80, 0.80, 0.805), 0.33),
        "helmet": painted("helmet", (0.016, 0.016, 0.017), 0.33, coat=0.12, dirt=0.3, peel=0.02),
        "graphite": painted("graphite", (0.045, 0.046, 0.05), 0.42, coat=0, metal=0.6, dirt=0.4),
        "steel": painted("steel", (0.42, 0.42, 0.43), 0.38, coat=0, metal=1.0, bevel=0.0003),
        "channel": painted("channel", (0.004, 0.004, 0.004), 0.6, coat=0),
        "print": painted("print", (0.05, 0.05, 0.055), 0.5, coat=0, bevel=0.00001),
        "knit": knit("knit"),
        "glass": smoked("glass"),
        "led": glow("led", 9.0),
    }
