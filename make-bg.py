# 배경 그림 두 장을 Blender(5.2)로 렌더한다: 첫 화면 하늘(sky), 연락 연못(pond).
# 파스텔 하늘, 말랑한 3D 뭉게구름, 비눗방울과 별 반짝이, 얕은 초점 흐림.
# 실행: blender -b --factory-startup -P make-bg.py -- sky|pond 출력.png [폭 높이 샘플]
import bpy, math, random, sys, addon_utils
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
MODE, OUT = argv[0], argv[1]
RW, RH, SPP = (int(argv[2]), int(argv[3]), int(argv[4])) if len(argv) > 4 else (1920, 1080, 256)
rnd = random.Random(7 if MODE == "sky" else 11)

bpy.ops.wm.read_factory_settings(use_empty=True)
addon_utils.enable("cycles", default_set=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"
pr = bpy.context.preferences.addons["cycles"].preferences
for t in ("OPTIX", "CUDA"):
    try:
        pr.compute_device_type = t
        pr.get_devices()
        for d in pr.devices:
            d.use = d.type != "CPU"
        sc.cycles.device = "GPU"
        break
    except TypeError:
        pass
sc.cycles.samples = SPP
sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = RW, RH
sc.render.film_transparent = False
sc.view_settings.view_transform = "Standard"  # 파스텔 색을 그대로(AgX는 탁해진다)
sc.view_settings.exposure = 0.0


def hexc(h, a=1.0):
    h = h.lstrip("#")
    return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)) + (a,)


def principled(name, **kw):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    for k, v in kw.items():
        p.inputs[k].default_value = v
    return m, p


# ---------- 하늘: 위는 맑은 하늘색, 지평선 쪽은 분홍 · 연보라 ----------
w = bpy.data.worlds.new("w")
sc.world = w
w.use_nodes = True
nt = w.node_tree
bg = next(n for n in nt.nodes if n.type == "BACKGROUND")
tc = nt.nodes.new("ShaderNodeTexCoord")
sep = nt.nodes.new("ShaderNodeSeparateXYZ")
ramp = nt.nodes.new("ShaderNodeValToRGB")
nt.links.new(tc.outputs["Generated"], sep.inputs[0])
nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
cr = ramp.color_ramp
stops = [(0.0, "#ffc2df"), (0.05, "#ffd3e8"), (0.12, "#e2d2ff"), (0.22, "#a9d2ff"), (0.36, "#6fb3f7"), (1.0, "#3f8fe6")]
cr.elements[0].position, cr.elements[0].color = stops[0][0], hexc(stops[0][1])
cr.elements[1].position, cr.elements[1].color = stops[-1][0], hexc(stops[-1][1])
for pos, c in stops[1:-1]:
    e = cr.elements.new(pos)
    e.color = hexc(c)
nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
bg.inputs["Strength"].default_value = 0.9

# 따뜻한 해(구름 윗면은 크림색, 그늘은 하늘빛 연보라)
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
sc.collection.objects.link(sun)
sun.data.energy = 2.4
sun.data.color = hexc("#fff0e0")[:3]
sun.data.angle = math.radians(12)
sun.rotation_euler = (math.radians(52), 0, math.radians(-32))

# ---------- 재료 ----------
cloud_m, cp = principled("cloud", **{"Base Color": hexc("#ffffff"), "Roughness": 0.6, "Subsurface Weight": 0.35,
                                      "Subsurface Radius": (1.0, 0.9, 1.0), "Subsurface Scale": 0.6,
                                      "Sheen Weight": 0.6, "Sheen Tint": hexc("#ffd6ea"),
                                      "Emission Color": hexc("#f3e8ff"), "Emission Strength": 0.05})
bubble_m, _ = principled("bubble", **{"Base Color": hexc("#ffffff"), "Roughness": 0.0, "Transmission Weight": 1.0,
                                       "IOR": 1.05, "Thin Film Thickness": 420.0, "Thin Film IOR": 1.33, "Alpha": 0.55})
star_m, _ = principled("star", **{"Base Color": hexc("#fff4b8"), "Emission Color": hexc("#fff2a8"), "Emission Strength": 6.0})
dot_m, _ = principled("dot", **{"Base Color": hexc("#ffffff"), "Emission Color": hexc("#fff8e8"), "Emission Strength": 8.0})

# ---------- 구름: 메타볼 하나에 모두(서로 녹아 붙는 말랑한 모양) ----------
mb = bpy.data.metaballs.new("clouds")
mb.resolution = 0.4
mb.render_resolution = 0.12
mb.threshold = 0.6
mbo = bpy.data.objects.new("clouds", mb)
sc.collection.objects.link(mbo)
mbo.data.materials.append(cloud_m)


def cloud(x, y, z, s, puffs=4):
    """바닥은 납작하게, 위는 둥근 혹이 솟은 귀여운 뭉게구름"""
    for i in range(3):
        e = mb.elements.new()
        e.type = "ELLIPSOID"
        e.co = (x + (i - 1) * s * 0.9, y + rnd.uniform(-.3, .3) * s, z)
        e.radius = s * 1.25
        e.size_x, e.size_y, e.size_z = 1.1, 0.8, 0.42
    for i in range(puffs):
        t = (i + 0.5) / puffs
        e = mb.elements.new()
        e.co = (x + (t - 0.5) * s * 2.5, y + rnd.uniform(-.4, .4) * s, z + s * (0.35 + 0.55 * math.sin(t * math.pi)) * rnd.uniform(.85, 1.15))
        e.radius = s * (0.75 + 0.45 * math.sin(t * math.pi)) * rnd.uniform(.9, 1.1)


def sphere(loc, r, mat, seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=loc)
    o = bpy.context.object
    bpy.ops.object.shade_smooth()
    o.data.materials.append(mat)
    return o


def star(loc, s, mat):
    """통통한 네 꼭지 별(카메라 쪽을 본다)"""
    import bmesh
    me = bpy.data.meshes.new("star")
    bm = bmesh.new()
    pts = []
    for i in range(8):
        a = i * math.pi / 4
        rr = s if i % 2 == 0 else s * 0.32
        pts.append(bm.verts.new((rr * math.cos(a), 0, rr * math.sin(a))))
    bm.faces.new(pts)
    bm.to_mesh(me)
    o = bpy.data.objects.new("star", me)
    sc.collection.objects.link(o)
    o.location = loc
    o.data.materials.append(mat)
    so = o.modifiers.new("t", "SOLIDIFY")
    so.thickness = s * 0.25
    bv = o.modifiers.new("b", "BEVEL")
    bv.width = s * 0.08
    bv.segments = 3
    o.rotation_euler = (0, 0, rnd.uniform(-.25, .25))
    return o


cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
sc.collection.objects.link(cam)
sc.camera = cam
cam.data.lens = 32
cam.data.dof.use_dof = True

if MODE == "sky":
    cam.location = (0, 0, 0)
    cam.rotation_euler = (math.radians(96), 0, 0)
    cam.data.dof.focus_distance = 45
    cam.data.dof.aperture_fstop = 1.0
    # 아래 구름 바다
    for i in range(14):
        cloud(-46 + i * 7 + rnd.uniform(-2, 2), 44 + rnd.uniform(-8, 10), -13 + rnd.uniform(-1.5, 1.5), rnd.uniform(3.2, 4.4), 5)
    cloud(13, 46, 2.5, 5.2, 5)     # 캐릭터 뒤 큰 구름
    cloud(-17, 52, 13, 3.6)        # 왼쪽 위
    cloud(-2, 80, 21, 3.0)
    cloud(25, 72, 18, 3.2)
    cloud(-29, 58, 1, 3.4)
    cloud(30, 40, 9, 2.4)
    cloud(6.5, 14, 4.6, 0.9, 3)    # 가까이 흐린 작은 구름
    for x, y, z, s in [(-60, 130, -3, 7), (-20, 140, -4, 8), (22, 125, -2, 6), (62, 135, -3, 8), (-2, 110, 4, 3.5)]:
        cloud(x, y, z, s, 5)       # 지평선 쪽 먼 구름
    for loc, r in [((-6, 18, 2.6), .7), ((9.5, 20, -2.5), 1.0), ((-12, 30, 7), .9), ((3, 11, -1.6), .45), ((17, 26, 5), .6)]:
        sphere(loc, r, bubble_m)
    for i in range(11):
        star((rnd.uniform(-26, 26), rnd.uniform(30, 60), rnd.uniform(-2, 20)), rnd.uniform(.4, .75), star_m)
    for i in range(18):   # 가까운 빛 알갱이(초점 밖이라 동글게 번진다)
        y = rnd.uniform(2.5, 7)
        sphere((rnd.uniform(-.55, .55) * y * 1.1, y, rnd.uniform(-.3, .4) * y * 0.7), rnd.uniform(.01, .025), dot_m, 12)
else:
    cam.location = (0, 0, 1.5)
    cam.rotation_euler = (math.radians(84), 0, 0)
    cam.data.dof.focus_distance = 14
    cam.data.dof.aperture_fstop = 1.2
    # 물: 하늘을 비추는 잔물결
    bpy.ops.mesh.primitive_plane_add(size=600, location=(0, 200, 0))
    water = bpy.context.object
    wm, wp = principled("water", **{"Base Color": hexc("#7fd6e6"), "Roughness": 0.03, "IOR": 1.33, "Metallic": 0.0,
                                     "Specular IOR Level": 0.6})
    mt = wm.node_tree
    nz = mt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 0.6
    bump = mt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.08
    mt.links.new(nz.outputs["Fac"], bump.inputs["Height"])
    mt.links.new(bump.outputs["Normal"], wp.inputs["Normal"])
    water.data.materials.append(wm)
    # 수평선 위 구름 산
    for x, y, z, s in [(-62, 160, 3, 7), (-28, 175, 9, 13), (10, 165, 4, 8), (42, 150, 2, 6), (80, 175, 10, 14), (-100, 170, 5, 11)]:
        cloud(x, y, z, s, 5)
    cloud(-14, 120, 30, 5)
    cloud(30, 110, 34, 4)
    pad_m, _ = principled("pad", **{"Base Color": hexc("#8fd65a"), "Roughness": 0.45, "Sheen Weight": 0.5,
                                    "Sheen Tint": hexc("#f4ffd8"), "Subsurface Weight": 0.15})
    petal_m, pp = principled("petal", **{"Roughness": 0.4, "Subsurface Weight": 0.4, "Subsurface Radius": (1, .5, .6),
                                         "Subsurface Scale": 0.05, "Sheen Weight": 0.4})
    pn = petal_m.node_tree
    ptc = pn.nodes.new("ShaderNodeTexCoord")
    psep = pn.nodes.new("ShaderNodeSeparateXYZ")
    pr_ = pn.nodes.new("ShaderNodeValToRGB")
    pn.links.new(ptc.outputs["Generated"], psep.inputs[0])
    pn.links.new(psep.outputs["Z"], pr_.inputs["Fac"])
    pr_.color_ramp.elements[0].color = hexc("#fff4f8")
    pr_.color_ramp.elements[1].color = hexc("#ff8fbd")
    pn.links.new(pr_.outputs["Color"], pp.inputs["Base Color"])
    heart_m, _ = principled("heart", **{"Base Color": hexc("#ffd75e"), "Roughness": 0.5, "Emission Color": hexc("#ffcf4a"), "Emission Strength": 0.6})

    def pad(x, y, r, rot):
        import bmesh
        me = bpy.data.meshes.new("pad")
        bm = bmesh.new()
        c = bm.verts.new((0, 0, 0))
        ring = [bm.verts.new((r * math.cos(a), r * math.sin(a), 0)) for a in
                [0.22 + i * (2 * math.pi - 0.44) / 40 for i in range(41)]]
        for i in range(40):
            bm.faces.new((c, ring[i], ring[i + 1]))
        bm.faces.new((c, ring[-1], ring[0]))
        bm.to_mesh(me)
        o = bpy.data.objects.new("pad", me)
        sc.collection.objects.link(o)
        o.location = (x, y, 0.02)
        o.rotation_euler = (0, 0, rot)
        so = o.modifiers.new("t", "SOLIDIFY")
        so.thickness = r * 0.07
        bv = o.modifiers.new("b", "BEVEL")
        bv.width = r * 0.03
        bv.segments = 3
        o.modifiers.new("s", "SUBSURF").levels = 1
        o.data.materials.append(pad_m)
        for p in o.data.polygons:
            p.use_smooth = True

    def lotus(x, y, s, open_=True):
        rings = [(6, 30, 0.0), (6, 55, 0.5)] if open_ else [(5, 8, 0.0)]
        for n, tilt, off in rings:
            for i in range(n):
                a = (i + off) * 2 * math.pi / n
                bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1, location=(0, 0, 0))
                p = bpy.context.object
                p.scale = (s * 0.22, s * 0.12, s * 0.5)
                bpy.ops.object.transform_apply(scale=True)
                p.location = (0, 0, s * 0.45)
                bpy.ops.object.transform_apply(location=True)  # 꽃잎 밑동이 원점
                p.location = (x, y, 0.12)
                p.rotation_euler = (0, math.radians(tilt), a)  # XYZ: 먼저 바깥으로 눕히고 돌린다
                bpy.ops.object.shade_smooth()
                p.data.materials.append(petal_m)
        if open_:
            sphere((x, y, 0.12 + s * 0.12), s * 0.14, heart_m, 24)

    for x, y, r, rot in [(4.2, 12, 1.4, .4), (7.5, 17, 1.8, 2.5), (2.2, 8.5, 0.9, 4), (10.5, 24, 2.2, 1.2), (-1.5, 21, 1.6, 5.2),
                         (14, 34, 2.6, 3.1), (-7, 30, 2.0, .9), (5.5, 40, 2.8, 2.2), (-15, 45, 3.0, 4.4), (1.2, 6.2, 0.55, 1.9),
                         (-4.3, 9.6, 0.8, 3.6), (19, 22, 1.6, 0.2)]:
        pad(x, y, r, rot)
    lotus(4.4, 12.1, 1.0)
    lotus(7.9, 17.3, 1.3)
    lotus(10.2, 24.4, 1.4)
    lotus(-6.8, 30.2, 1.2)
    lotus(2.6, 8.6, 0.55, False)
    lotus(-1.2, 21.2, 0.9, False)
    lotus(14.6, 34.5, 1.5, False)
    for loc, r in [((-3.5, 14, 1.9), .35), ((1.4, 10, 2.6), .22), ((6, 26, 3.4), .5), ((-8, 22, 3), .4)]:
        sphere(loc, r, bubble_m)
    for i in range(14):
        star((rnd.uniform(-20, 22), rnd.uniform(30, 70), rnd.uniform(5, 16)), rnd.uniform(.3, .6), star_m)
    for i in range(30):   # 물 위 반딧불(초점 밖은 동글게 번진다)
        y = rnd.uniform(3, 30)
        sphere((rnd.uniform(-.6, .6) * y * 1.1, y, rnd.uniform(0.3, 2.6)), rnd.uniform(.015, .05), dot_m, 12)

sc.render.filepath = OUT
sc.render.image_settings.file_format = "PNG"
bpy.ops.render.render(write_still=True)
print("RENDERED", OUT)
