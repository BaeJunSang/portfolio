# 배경 그림 두 장을 Blender(5.2, Cycles)로 렌더한다: 첫 화면 하늘(sky), 연락 연못(pond).
# 파스텔 하늘, 잔 뭉게 굴곡이 있는 말랑한 구름(빛이 비치는 SSS), 곡면 꽃잎의 연꽃과 잎맥 있는 연잎,
# 파문이 이는 물, 옅은 대기 안개, 비눗방울과 별, 얕은 초점 흐림.
# 실행: blender -b --factory-startup -P make-bg.py -- sky|pond 출력.png [폭 높이 샘플]
import bpy, bmesh, math, random, sys, addon_utils
from mathutils import Vector, Matrix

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
sc.cycles.max_bounces = 16
sc.cycles.transmission_bounces = 16
sc.cycles.volume_bounces = 2
sc.render.resolution_x, sc.render.resolution_y = RW, RH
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


def ramp_into(nt, fac_socket, stops, to_socket):
    r = nt.nodes.new("ShaderNodeValToRGB")
    nt.links.new(fac_socket, r.inputs["Fac"])
    cr = r.color_ramp
    cr.elements[0].position, cr.elements[0].color = stops[0][0], hexc(stops[0][1])
    cr.elements[1].position, cr.elements[1].color = stops[-1][0], hexc(stops[-1][1])
    for pos, c in stops[1:-1]:
        cr.elements.new(pos).color = hexc(c)
    nt.links.new(r.outputs["Color"], to_socket)
    return r


def bump_from(nt, height_socket, bsdf, strength, dist=0.1):
    b = nt.nodes.new("ShaderNodeBump")
    b.inputs["Strength"].default_value = strength
    b.inputs["Distance"].default_value = dist
    nt.links.new(height_socket, b.inputs["Height"])
    nt.links.new(b.outputs["Normal"], bsdf.inputs["Normal"])
    return b


def link(o):
    sc.collection.objects.link(o)
    return o


def smooth(o):
    for p in o.data.polygons:
        p.use_smooth = True


# ---------- 하늘: 위는 맑은 하늘색, 지평선 쪽은 분홍 · 연보라 ----------
w = bpy.data.worlds.new("w")
sc.world = w
w.use_nodes = True
nt = w.node_tree
bg = next(n for n in nt.nodes if n.type == "BACKGROUND")
tc = nt.nodes.new("ShaderNodeTexCoord")
sep = nt.nodes.new("ShaderNodeSeparateXYZ")
nt.links.new(tc.outputs["Generated"], sep.inputs[0])
ramp_into(nt, sep.outputs["Z"], [(0.0, "#ffc2df"), (0.05, "#ffd3e8"), (0.12, "#e2d2ff"), (0.22, "#a9d2ff"), (0.36, "#6fb3f7"), (1.0, "#3f8fe6")], bg.inputs["Color"])
bg.inputs["Strength"].default_value = 0.9

# 따뜻한 해(구름 윗면은 크림색, 그늘은 하늘빛 연보라)
sun = link(bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")))
sun.data.energy = 3.4
sun.data.color = hexc("#fff0e0")[:3]
sun.data.angle = math.radians(6)
sun.rotation_euler = (math.radians(52), 0, math.radians(-32))

# ---------- 공통 재료 ----------
# 구름: 속까지 빛이 스미는 SSS + 아주 잔 솜털 굴곡(bump)
cloud_m, cp = principled("cloud", **{"Base Color": hexc("#ffffff"), "Roughness": 0.7, "Subsurface Weight": 0.6,
                                      "Subsurface Radius": (1.0, 0.95, 1.0), "Subsurface Scale": 0.8,
                                      "Sheen Weight": 0.5, "Sheen Roughness": 0.6, "Sheen Tint": hexc("#ffeaf4"),
                                      "Emission Color": hexc("#f3e8ff"), "Emission Strength": 0.04})
cn = cloud_m.node_tree
cpos = cn.nodes.new("ShaderNodeTexCoord")
cnz = cn.nodes.new("ShaderNodeTexNoise")
cnz.inputs["Scale"].default_value = 0.9
cnz.inputs["Detail"].default_value = 8
cnz.inputs["Roughness"].default_value = 0.55
cn.links.new(cpos.outputs["Object"], cnz.inputs["Vector"])
bump_from(cn, cnz.outputs["Fac"], cp, 0.35, 0.4)

bubble_m, _ = principled("bubble", **{"Base Color": hexc("#ffffff"), "Roughness": 0.0, "Transmission Weight": 1.0,
                                       "IOR": 1.02, "Thin Film Thickness": 480.0, "Thin Film IOR": 1.33, "Alpha": 0.6})
star_m, _ = principled("star", **{"Base Color": hexc("#fff4b8"), "Roughness": 0.3, "Coat Weight": 1.0,
                                   "Emission Color": hexc("#fff2a8"), "Emission Strength": 4.0})
dot_m, _ = principled("dot", **{"Base Color": hexc("#ffffff"), "Emission Color": hexc("#fff8e8"), "Emission Strength": 8.0})


# ---------- 구름: 구름마다 메타볼 하나(서로 다른 이름 = 따로 녹는다) ----------
cloud_n = 0


def cloud(x, y, z, s, puffs=4):
    """바닥은 납작하고 위로 큰 혹, 혹마다 잔 뭉게 굴곡이 붙은 귀여운 뭉게구름"""
    global cloud_n
    cloud_n += 1
    mb = bpy.data.metaballs.new(f"cl{cloud_n}")
    mb.resolution = s * 0.08
    mb.render_resolution = s * 0.022
    mb.threshold = 0.6
    o = link(bpy.data.objects.new(f"cl{cloud_n}", mb))
    o.location = (x, y, z)
    mb.materials.append(cloud_m)

    def ball(co, r, typ="BALL", size=(1, 1, 1)):
        e = mb.elements.new()
        e.type = typ
        e.co = co
        e.radius = r
        if typ == "ELLIPSOID":
            e.size_x, e.size_y, e.size_z = size

    for i in range(3):
        ball(((i - 1) * s * 0.9, rnd.uniform(-.3, .3) * s, 0), s * 1.25, "ELLIPSOID", (1.1, 0.8, 0.42))
    for i in range(puffs):
        t = (i + 0.5) / puffs
        c = Vector(((t - 0.5) * s * 2.5, rnd.uniform(-.4, .4) * s, s * (0.35 + 0.55 * math.sin(t * math.pi)) * rnd.uniform(.85, 1.15)))
        r = s * (0.75 + 0.45 * math.sin(t * math.pi)) * rnd.uniform(.9, 1.1)
        ball(c, r)
        # 잔 뭉게: 혹 위쪽 반구에 작은 공을 흩어 붙인다
        for k in range(9):
            d = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(0.15, 1))).normalized()
            ball(c + d * r * 0.62, r * rnd.uniform(0.34, 0.48))
    return o


def sphere(loc, r, mat, seg=64):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=loc)
    o = bpy.context.object
    bpy.ops.object.shade_smooth()
    o.data.materials.append(mat)
    return o


def star(loc, s, mat):
    """통통한 네 꼭지 별: 두께를 주고 모서리를 둥글린 뒤 매끈하게"""
    me = bpy.data.meshes.new("star")
    bm = bmesh.new()
    pts = []
    for i in range(16):
        a = i * math.pi / 8
        rr = s if i % 4 == 0 else (s * 0.3 if i % 2 == 0 else s * 0.42)
        pts.append(bm.verts.new((rr * math.cos(a), 0, rr * math.sin(a))))
    bm.faces.new(pts)
    bm.to_mesh(me)
    o = link(bpy.data.objects.new("star", me))
    o.location = loc
    o.data.materials.append(mat)
    so = o.modifiers.new("t", "SOLIDIFY")
    so.thickness = s * 0.35
    so.offset = 0
    bv = o.modifiers.new("b", "BEVEL")
    bv.width = s * 0.12
    bv.segments = 4
    o.modifiers.new("s", "SUBSURF").render_levels = 2
    smooth(o)
    o.rotation_euler = (rnd.uniform(-.3, .3), rnd.uniform(-.3, .3), rnd.uniform(-.25, .25))
    return o


def haze(color, density, size, center):
    """공기 원근: 먼 것일수록 연분홍 안개에 잠긴다"""
    bpy.ops.mesh.primitive_cube_add(size=1, location=center)
    o = bpy.context.object
    o.scale = size
    m = bpy.data.materials.new("haze")
    m.use_nodes = True
    n = m.node_tree
    for x in list(n.nodes):
        if x.type == "BSDF_PRINCIPLED":
            n.nodes.remove(x)
    v = n.nodes.new("ShaderNodeVolumePrincipled")
    v.inputs["Color"].default_value = hexc(color)
    v.inputs["Density"].default_value = density
    v.inputs["Anisotropy"].default_value = 0.3
    out = next(x for x in n.nodes if x.type == "OUTPUT_MATERIAL")
    n.links.new(v.outputs[0], out.inputs["Volume"])
    o.data.materials.append(m)
    o.visible_shadow = False


cam = link(bpy.data.objects.new("cam", bpy.data.cameras.new("cam")))
sc.camera = cam
cam.data.lens = 32
cam.data.dof.use_dof = True
cam.data.dof.aperture_blades = 7
cam.data.dof.aperture_rotation = math.radians(10)

if MODE == "sky":
    cam.location = (0, 0, 0)
    cam.rotation_euler = (math.radians(96), 0, 0)
    cam.data.dof.focus_distance = 45
    cam.data.dof.aperture_fstop = 1.0
    for i in range(14):   # 아래 구름 바다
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
        sphere(loc, r, bubble_m, 96)
    for i in range(11):
        star((rnd.uniform(-26, 26), rnd.uniform(30, 60), rnd.uniform(-2, 20)), rnd.uniform(.4, .75), star_m)
    for i in range(18):   # 가까운 빛 알갱이(초점 밖이라 동글게 번진다)
        y = rnd.uniform(2.5, 7)
        sphere((rnd.uniform(-.55, .55) * y * 1.1, y, rnd.uniform(-.3, .4) * y * 0.7), rnd.uniform(.01, .025), dot_m, 16)
    haze("#fff3f8", 0.0014, (260, 260, 80), (0, 130, 0))
else:
    cam.location = (0, 0, 1.5)
    cam.rotation_euler = (math.radians(84), 0, 0)
    cam.data.dof.focus_distance = 14
    cam.data.dof.aperture_fstop = 1.4

    # 물: 하늘을 비추는 잔물결 + 큰 물결
    bpy.ops.mesh.primitive_plane_add(size=600, location=(0, 200, 0))
    water = bpy.context.object
    wm, wp = principled("water", **{"Base Color": hexc("#7fd6e6"), "Roughness": 0.02, "IOR": 1.33, "Specular IOR Level": 0.6})
    mt = wm.node_tree
    wtc = mt.nodes.new("ShaderNodeTexCoord")
    nz = mt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 0.35
    nz.inputs["Detail"].default_value = 6
    mt.links.new(wtc.outputs["Object"], nz.inputs["Vector"])
    bump_from(mt, nz.outputs["Fac"], wp, 0.12, 0.2)
    water.data.materials.append(wm)

    # 수평선 위 구름 산과 높은 구름
    for x, y, z, s in [(-62, 160, 3, 7), (-28, 175, 9, 13), (10, 165, 4, 8), (42, 150, 2, 6), (80, 175, 10, 14), (-100, 170, 5, 11)]:
        cloud(x, y, z, s, 5)
    cloud(-14, 120, 30, 5)
    cloud(30, 110, 34, 4)

    # 연잎: 가운데가 밝고 가장자리가 짙은 초록, 방사형 잎맥, 살짝 들린 테두리
    pad_m, pp = principled("pad", **{"Roughness": 0.35, "Coat Weight": 0.6, "Coat Roughness": 0.15,
                                     "Sheen Weight": 0.4, "Sheen Tint": hexc("#f4ffd8"), "Subsurface Weight": 0.2,
                                     "Subsurface Radius": (0.4, 1.0, 0.3), "Subsurface Scale": 0.02})
    pn = pad_m.node_tree
    ptc = pn.nodes.new("ShaderNodeTexCoord")
    psep = pn.nodes.new("ShaderNodeSeparateXYZ")
    pn.links.new(ptc.outputs["Object"], psep.inputs[0])
    plen = pn.nodes.new("ShaderNodeVectorMath")
    plen.operation = "LENGTH"
    pn.links.new(ptc.outputs["Object"], plen.inputs[0])
    ramp_into(pn, plen.outputs["Value"], [(0.0, "#c8ef8e"), (0.55, "#98d860"), (0.9, "#76bf4a"), (1.0, "#b9e58a")], pp.inputs["Base Color"])
    ang = pn.nodes.new("ShaderNodeMath")
    ang.operation = "ARCTAN2"
    pn.links.new(psep.outputs["Y"], ang.inputs[0])
    pn.links.new(psep.outputs["X"], ang.inputs[1])
    mul = pn.nodes.new("ShaderNodeMath")
    mul.operation = "MULTIPLY"
    mul.inputs[1].default_value = 22
    pn.links.new(ang.outputs[0], mul.inputs[0])
    sn = pn.nodes.new("ShaderNodeMath")
    sn.operation = "SINE"
    pn.links.new(mul.outputs[0], sn.inputs[0])
    ab = pn.nodes.new("ShaderNodeMath")
    ab.operation = "ABSOLUTE"
    pn.links.new(sn.outputs[0], ab.inputs[0])
    pw = pn.nodes.new("ShaderNodeMath")
    pw.operation = "POWER"
    pw.inputs[1].default_value = 0.25
    pn.links.new(ab.outputs[0], pw.inputs[0])
    bump_from(pn, pw.outputs[0], pp, 0.25, 0.02)

    drop_m, _ = principled("drop", **{"Base Color": hexc("#ffffff"), "Roughness": 0.0, "Transmission Weight": 1.0, "IOR": 1.33})

    def pad(x, y, r, rot):
        me = bpy.data.meshes.new("pad")
        bm = bmesh.new()
        RINGS, SEG, GAP = 14, 120, 0.2
        grid = []
        for i in range(RINGS + 1):
            rr = r * i / RINGS
            row = []
            for j in range(SEG + 1):
                a = GAP + j * (2 * math.pi - 2 * GAP) / SEG
                wob = 1 + 0.025 * math.sin(a * 5 + x) + 0.015 * math.sin(a * 11 + y)
                z = r * 0.06 * (i / RINGS) ** 6   # 테두리가 살짝 들린다
                row.append(bm.verts.new((rr * wob * math.cos(a), rr * wob * math.sin(a), z)))
            grid.append(row)
        for i in range(RINGS):
            for j in range(SEG):
                v = [grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]]
                if i == 0:
                    if j == 0:
                        bm.faces.new([grid[0][0], grid[1][1], grid[1][0]])
                    bm.faces.new([grid[0][0], grid[1][j + 1], grid[1][j]]) if j else None
                    continue
                bm.faces.new(v)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        bm.to_mesh(me)
        o = link(bpy.data.objects.new("pad", me))
        o.location = (x, y, 0.015)
        o.rotation_euler = (0, 0, rot)
        so = o.modifiers.new("t", "SOLIDIFY")
        so.thickness = r * 0.035
        bv = o.modifiers.new("b", "BEVEL")
        bv.width = r * 0.012
        bv.segments = 3
        bv.limit_method = "ANGLE"
        o.modifiers.new("s", "SUBSURF").render_levels = 1
        o.data.materials.append(pad_m)
        smooth(o)
        o.scale = (1, 1, 1)
        # 물방울 몇 개
        for k in range(rnd.randint(1, 3)):
            a, d = rnd.uniform(0, 6.28), rnd.uniform(.2, .65) * r
            dr = r * rnd.uniform(.03, .06)
            s_ = sphere((x + d * math.cos(a), y + d * math.sin(a), 0.03 + dr * 0.45), dr, drop_m, 32)
            s_.scale = (1, 1, 0.55)

    # 꽃잎: 밑은 크림색, 끝으로 갈수록 분홍. 결을 따라 가는 맥, 빛이 비친다
    petal_m, ptp = principled("petal", **{"Roughness": 0.42, "Subsurface Weight": 0.6, "Subsurface Radius": (1, .45, .55),
                                          "Subsurface Scale": 0.08, "Sheen Weight": 0.5, "Sheen Tint": hexc("#fff0f6"),
                                          "Coat Weight": 0.2})
    tn = petal_m.node_tree
    ttc = tn.nodes.new("ShaderNodeTexCoord")
    tsep = tn.nodes.new("ShaderNodeSeparateXYZ")
    tn.links.new(ttc.outputs["UV"], tsep.inputs[0])
    tmix = tn.nodes.new("ShaderNodeMix")
    tmix.data_type = "RGBA"
    tmix.blend_type = "MULTIPLY"
    tmix.inputs["Factor"].default_value = 0.18
    mixA, mixB = [i for i in tmix.inputs if i.type == "RGBA"]
    mixOut = next(o for o in tmix.outputs if o.type == "RGBA")
    ramp_into(tn, tsep.outputs["Y"], [(0.0, "#fffaf0"), (0.3, "#ffe6ef"), (0.7, "#ff8fbd"), (1.0, "#ee4f8f")], mixA)
    wv = tn.nodes.new("ShaderNodeTexWave")
    wv.wave_type = "BANDS"
    wv.bands_direction = "X"
    wv.inputs["Scale"].default_value = 9
    wv.inputs["Distortion"].default_value = 2
    tn.links.new(ttc.outputs["UV"], wv.inputs["Vector"])
    vr = ramp_into(tn, wv.outputs["Fac"], [(0.0, "#e0507f"), (0.12, "#ffffff"), (1.0, "#ffffff")], mixB)
    tn.links.new(mixOut, ptp.inputs["Base Color"])
    bump_from(tn, wv.outputs["Fac"], ptp, 0.08, 0.01)

    def petal_mesh(L, W, cup, curl, name="petal"):
        """길이 L, 폭 W. 밑은 좁고 가운데가 넓고 끝은 뾰족. 폭 방향으로 오목(cup), 끝은 안으로 말린다(curl)"""
        me = bpy.data.meshes.new(name)
        bm = bmesh.new()
        U, V = 28, 14
        uv_l = bm.loops.layers.uv.new()
        rows = []
        for i in range(U + 1):
            u = i / U
            wdt = W * (0.18 + 0.82 * math.sin(math.pi * min(1, u * 1.05)) ** 0.85) * (1 - u ** 3)
            wdt = max(wdt, W * 0.004)
            row = []
            for j in range(V + 1):
                v = j / V * 2 - 1
                xx = v * wdt
                yy = cup * (xx ** 2) / W + curl * L * u ** 2.2
                zz = L * u
                row.append(bm.verts.new((xx, yy, zz)))
            rows.append(row)
        for i in range(U):
            for j in range(V):
                f = bm.faces.new([rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]])
                for lp, (ii, jj) in zip(f.loops, [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)]):
                    lp[uv_l].uv = (jj / V, ii / U)
        bm.to_mesh(me)
        return me

    stamen_m, _ = principled("stamen", **{"Base Color": hexc("#ffd24a"), "Roughness": 0.5, "Subsurface Weight": 0.3,
                                          "Emission Color": hexc("#ffcf4a"), "Emission Strength": 0.25})
    pod_m, podp = principled("pod", **{"Base Color": hexc("#d9e46a"), "Roughness": 0.45, "Coat Weight": 0.3})
    hole_m, _ = principled("hole", **{"Base Color": hexc("#a8b83a"), "Roughness": 0.6})

    def place(me, mat, x, y, z0, r0, a, tilt, scale=1.0):
        o = link(bpy.data.objects.new("p", me))
        o.data.materials.append(mat) if not o.data.materials else None
        o.location = (x + r0 * math.cos(a), y + r0 * math.sin(a), z0)
        o.rotation_euler = (math.radians(tilt), 0, a + math.pi / 2)
        o.scale = (scale, scale, scale)
        so = o.modifiers.new("t", "SOLIDIFY")
        so.thickness = 0.012
        so.offset = 0
        o.modifiers.new("s", "SUBSURF").render_levels = 2
        smooth(o)
        return o

    def lotus(x, y, s, open_=True):
        z0 = 0.1
        if open_:
            layers = [(8, 1.0, 0.44, 0.7, 0.0, 58, 0.0, 0.08), (8, 0.92, 0.42, 0.9, 0.08, 36, 0.5, 0.06),
                      (6, 0.8, 0.38, 1.05, 0.16, 16, 0.25, 0.04)]
        else:
            layers = [(5, 1.0, 0.36, 1.1, 0.2, 6, 0.0, 0.02)]
        for n, L, W, cup, curl, tilt, off, r0 in layers:
            me = petal_mesh(L * s, W * s, cup, curl)
            me.materials.append(petal_m)
            for i in range(n):
                a = (i + off) * 2 * math.pi / n + rnd.uniform(-.06, .06)
                place(me, petal_m, x, y, z0, r0 * s, a, tilt + rnd.uniform(-5, 5))
        if not open_:
            return
        # 연밥: 윗면이 평평한 원뿔, 위에 씨방 점
        bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=s * 0.09, radius2=s * 0.15, depth=s * 0.14, location=(x, y, z0 + s * 0.12))
        pod = bpy.context.object
        b = pod.modifiers.new("b", "BEVEL")
        b.width = s * 0.02
        b.segments = 4
        pod.data.materials.append(pod_m)
        smooth(pod)
        for k in range(9):
            a, d = k * 2 * math.pi / 8, (s * 0.085 if k < 8 else 0)
            sphere((x + d * math.cos(a), y + d * math.sin(a), z0 + s * 0.19), s * 0.018, hole_m, 16)
        # 수술: 연밥을 둘러싼 노란 실
        for k in range(36):
            a = k * 2 * math.pi / 36 + rnd.uniform(-.05, .05)
            tilt = rnd.uniform(25, 45)
            bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=s * 0.006, depth=s * 0.16, location=(0, 0, 0))
            st = bpy.context.object
            st.data.transform(Matrix.Translation((0, 0, s * 0.08)))
            st.location = (x + s * 0.15 * math.cos(a), y + s * 0.15 * math.sin(a), z0 + s * 0.03)
            st.rotation_euler = (math.radians(tilt), 0, a + math.pi / 2)
            st.data.materials.append(stamen_m)
            tip = Vector((0, 0, s * 0.16))
            tip.rotate(st.rotation_euler)
            sphere(Vector(st.location) + tip, s * 0.014, stamen_m, 12)

    def ripple(x, y, r0):
        """꽃 둘레에 번지는 동심원 파문(물과 같은 재료의 가는 고리)"""
        for k, rr in enumerate((r0, r0 * 1.6, r0 * 2.4)):
            bpy.ops.mesh.primitive_torus_add(major_radius=rr, minor_radius=0.03 + 0.01 * k, major_segments=96, minor_segments=12, location=(x, y, -0.012))
            t = bpy.context.object
            t.scale = (1, 1, 0.35)
            t.data.materials.append(wm)
            bpy.ops.object.shade_smooth()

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
    ripple(4.4, 12.1, 1.7)
    ripple(7.9, 17.3, 2.2)
    ripple(-3.0, 15.0, 0.6)
    for loc, r in [((-3.5, 14, 1.9), .35), ((1.4, 10, 2.6), .22), ((6, 26, 3.4), .5), ((-8, 22, 3), .4)]:
        sphere(loc, r, bubble_m, 96)
    for i in range(14):
        star((rnd.uniform(-20, 22), rnd.uniform(30, 70), rnd.uniform(5, 16)), rnd.uniform(.3, .6), star_m)
    for i in range(30):   # 물 위 반딧불(초점 밖은 동글게 번진다)
        y = rnd.uniform(3, 30)
        sphere((rnd.uniform(-.6, .6) * y * 1.1, y, rnd.uniform(0.3, 2.6)), rnd.uniform(.015, .05), dot_m, 16)
    haze("#fff3f8", 0.0022, (400, 400, 40), (0, 200, 15))

sc.render.filepath = OUT
sc.render.image_settings.file_format = "PNG"
bpy.ops.render.render(write_still=True)
print("RENDERED", OUT)
