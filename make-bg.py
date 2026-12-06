# 배경 그림 두 장을 Blender(5.2, Cycles)로 렌더한다: 첫 화면 하늘(sky), 연락 연못(pond).
# 하늘색 파스텔(분홍 없음), 속이 비치는 볼륨 뭉게구름과 역광의 은빛 테두리, 빛줄기가 보이는 옅은 안개,
# 얕은 초점 흐림. 연못은 낮은 카메라, 하늘을 비추는 잔물결, 흰 꽃잎 끝이 하늘색으로 물든 연꽃.
# 실행: blender -b --factory-startup -P make-bg.py -- sky|pond 출력.png [폭 높이 샘플]
import bpy, bmesh, math, random, sys, addon_utils
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index("--") + 1:]
MODE, OUT = argv[0], argv[1]
RW, RH, SPP = (int(argv[2]), int(argv[3]), int(argv[4])) if len(argv) > 4 else (1920, 1080, 256)
rnd = random.Random(5 if MODE == "sky" else 13)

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
sc.cycles.max_bounces = 12
sc.cycles.transmission_bounces = 12
sc.cycles.volume_bounces = 4          # 구름 속 여러 번 흩어짐: 하얗고 부드럽게
sc.cycles.volume_step_rate = 1.0 if RW >= 1920 else 2.0
sc.render.resolution_x, sc.render.resolution_y = RW, RH
sc.view_settings.view_transform = "Standard"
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


def math_node(nt, op, a, b=None, c=None):
    m = nt.nodes.new("ShaderNodeMath")
    m.operation = op
    for i, v in enumerate((a, b, c)):
        if v is None:
            continue
        if isinstance(v, (int, float)):
            m.inputs[i].default_value = v
        else:
            nt.links.new(v, m.inputs[i])
    return m.outputs[0]


def bump_from(nt, height_socket, bsdf, strength, dist=0.1, normal=None):
    b = nt.nodes.new("ShaderNodeBump")
    b.inputs["Strength"].default_value = strength
    b.inputs["Distance"].default_value = dist
    nt.links.new(height_socket, b.inputs["Height"])
    if normal is not None:
        nt.links.new(normal, b.inputs["Normal"])
    nt.links.new(b.outputs["Normal"], bsdf.inputs["Normal"])
    return b


def link(o):
    sc.collection.objects.link(o)
    return o


def smooth(o):
    for p in o.data.polygons:
        p.use_smooth = True


def aim(o, d):
    o.rotation_euler = Vector(d).normalized().to_track_quat("-Z", "Y").to_euler()


# ---------- 하늘: 지평선은 거의 흰 물빛, 위로 갈수록 맑은 하늘색 ----------
w = bpy.data.worlds.new("w")
sc.world = w
w.use_nodes = True
nt = w.node_tree
bg = next(n for n in nt.nodes if n.type == "BACKGROUND")
tc = nt.nodes.new("ShaderNodeTexCoord")
sep = nt.nodes.new("ShaderNodeSeparateXYZ")
nt.links.new(tc.outputs["Generated"], sep.inputs[0])
ramp_into(nt, sep.outputs["Z"], [(0.0, "#e6f6ff"), (0.03, "#c9ecff"), (0.1, "#9cd4fb"), (0.22, "#6cb8f2"), (0.4, "#4c9fe6"), (1.0, "#3a8bdb")], bg.inputs["Color"])
bg.inputs["Strength"].default_value = 1.0

# 해: 구름 뒤 위에서 이쪽으로(역광이라 구름 테두리가 은빛으로 빛난다). 차가운 흰빛
sun = link(bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")))
sun.data.energy = 5.2
sun.data.color = hexc("#f6fcff")[:3]
sun.data.angle = math.radians(2.5)
# 앞쪽 채움빛: 구름 앞면이 어두워지지 않게 약하게
fill = link(bpy.data.objects.new("fill", bpy.data.lights.new("fill", "SUN")))
fill.data.energy = 2.3
fill.data.color = hexc("#e4f4ff")[:3]
fill.data.angle = math.radians(20)
try:
    fill.data.use_shadow = False
except AttributeError:
    pass

# ---------- 볼륨 구름 ----------
# 퍼프 하나 = 구 모양 그릇. 가운데가 진하고 가장자리로 옅어지며(구형 그러데이션), 노이즈가 가장자리를 솜처럼 갉는다.
# 퍼프마다 노이즈 무늬가 다르다(Object Info Random → 4D 노이즈의 W). 크기와 상관없이 같은 결(자기닮음).
vol_m = bpy.data.materials.new("cloudvol")
vol_m.use_nodes = True
vn = vol_m.node_tree
for x in list(vn.nodes):
    if x.type == "BSDF_PRINCIPLED":
        vn.nodes.remove(x)
vtc = vn.nodes.new("ShaderNodeTexCoord")
oinfo = vn.nodes.new("ShaderNodeObjectInfo")
grad = vn.nodes.new("ShaderNodeTexGradient")
grad.gradient_type = "SPHERICAL"
vn.links.new(vtc.outputs["Object"], grad.inputs["Vector"])
nz = vn.nodes.new("ShaderNodeTexNoise")
nz.noise_dimensions = "4D"
nz.inputs["Scale"].default_value = 1.7
nz.inputs["Detail"].default_value = 7
nz.inputs["Roughness"].default_value = 0.62
vn.links.new(vtc.outputs["Object"], nz.inputs["Vector"])
vn.links.new(math_node(vn, "MULTIPLY", oinfo.outputs["Random"], 97.0), nz.inputs["W"])
fine = vn.nodes.new("ShaderNodeTexNoise")
fine.inputs["Scale"].default_value = 9.0
fine.inputs["Detail"].default_value = 4
vn.links.new(vtc.outputs["Object"], fine.inputs["Vector"])
# v = g*2.4 + (n-0.5)*1.7 + (f-0.5)*0.35 - 0.4: 가장자리가 또렷한 꽃양배추 같은 뭉게(노이즈가 크게 부풀리고 갉는다)
v = math_node(vn, "MULTIPLY_ADD", grad.outputs["Fac"], 2.2, -0.3 - 1.2 - 0.175)
v = math_node(vn, "MULTIPLY_ADD", nz.outputs["Fac"], 2.4, v)
v = math_node(vn, "MULTIPLY_ADD", fine.outputs["Fac"], 0.35, v)
v = math_node(vn, "MINIMUM", math_node(vn, "MAXIMUM", v, 0.0), 1.0)
DENS = math_node(vn, "MULTIPLY", v, 1.0)
dens_node = DENS.node
pv = vn.nodes.new("ShaderNodeVolumePrincipled")
pv.inputs["Color"].default_value = hexc("#ffffff")
pv.inputs["Anisotropy"].default_value = 0.38
vn.links.new(DENS, pv.inputs["Density"])
vout = next(x for x in vn.nodes if x.type == "OUTPUT_MATERIAL")
vn.links.new(pv.outputs[0], vout.inputs["Volume"])

bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1.0)
puff_mesh = bpy.context.object.data
puff_mesh.materials.append(vol_m)
bpy.data.objects.remove(bpy.context.object)


def puff(loc, r, sz=1.0, dens=1.0):
    o = link(bpy.data.objects.new("puff", puff_mesh))
    o.location = loc
    o.scale = (r * rnd.uniform(1.0, 1.25), r * rnd.uniform(0.85, 1.1), r * sz)
    o.rotation_euler = (0, 0, rnd.uniform(0, 6.28))
    o["d"] = dens
    return o


def set_density(base):
    """구름 밀도(1 m당). 큰 퍼프일수록 속이 더 짙다"""
    dens_node.inputs[1].default_value = base


def cumulus(x, y, z, s, tiers=3, width=1.0):
    """납작한 바닥 + 위로 쌓이는 뭉게 혹. s = 대략의 혹 반지름(m)"""
    n = max(3, int(5 * width))
    for i in range(n):
        t = (i + 0.5) / n - 0.5
        puff((x + t * s * 3.2 * width, y + rnd.uniform(-.3, .3) * s, z), s * rnd.uniform(1.0, 1.25), 0.42)
    cx, cz, rr = x, z, s
    for k in range(tiers):
        m = max(1, int((tiers - k) * 1.6 * width))
        for i in range(m):
            t = (i + 0.5) / m - 0.5
            c = Vector((cx + t * rr * 2.0 * width + rnd.uniform(-.25, .25) * rr, y + rnd.uniform(-.4, .4) * rr, cz + rr * rnd.uniform(.55, .8)))
            puff(c, rr * rnd.uniform(0.85, 1.0), rnd.uniform(0.75, 0.9))
            for q in range(4):   # 혹 둘레의 잔 뭉게
                d = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, .3), rnd.uniform(-.1, 1))).normalized()
                puff(c + d * rr * 0.75, rr * rnd.uniform(0.4, 0.55), 0.9)
        cz += rr * 0.95
        rr *= 0.78
        cx += rnd.uniform(-.25, .25) * s


def bank(x0, x1, y, z, s, step=None, sz=0.38):
    """먼 구름 띠 / 아래 구름 바다: 납작한 퍼프를 가로로 겹쳐 늘어놓는다"""
    step = step or s * 1.1
    x = x0
    while x < x1:
        puff((x, y + rnd.uniform(-1, 1) * s * .6, z + rnd.uniform(-.25, .25) * s), s * rnd.uniform(0.85, 1.2), sz)
        for q in range(2):
            puff((x + rnd.uniform(-.6, .6) * s, y + rnd.uniform(-.6, .6) * s, z + s * rnd.uniform(.2, .5)), s * rnd.uniform(.45, .7), 0.65)
        x += step * rnd.uniform(0.8, 1.15)


def haze(color, density, size, center, aniso=0.55):
    """공기 원근과 빛줄기: 아주 옅은 물빛 안개(앞으로 흩어져 해 쪽으로 빛줄기가 선다)"""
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
    v.inputs["Anisotropy"].default_value = aniso
    out = next(x for x in n.nodes if x.type == "OUTPUT_MATERIAL")
    n.links.new(v.outputs[0], out.inputs["Volume"])
    o.data.materials.append(m)


def sphere(loc, r, mat, seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=loc)
    o = bpy.context.object
    bpy.ops.object.shade_smooth()
    o.data.materials.append(mat)
    return o


def star(loc, s, mat):
    """작은 네 꼭지 반짝임(두께 · 둥근 모서리)"""
    me = bpy.data.meshes.new("star")
    bm = bmesh.new()
    pts = []
    for i in range(16):
        a = i * math.pi / 8
        rr = s if i % 4 == 0 else (s * 0.22 if i % 2 == 0 else s * 0.34)
        pts.append(bm.verts.new((rr * math.cos(a), 0, rr * math.sin(a))))
    bm.faces.new(pts)
    bm.to_mesh(me)
    o = link(bpy.data.objects.new("star", me))
    o.location = loc
    o.data.materials.append(mat)
    so = o.modifiers.new("t", "SOLIDIFY")
    so.thickness = s * 0.25
    so.offset = 0
    bv = o.modifiers.new("b", "BEVEL")
    bv.width = s * 0.08
    bv.segments = 3
    o.modifiers.new("s", "SUBSURF").render_levels = 2
    smooth(o)
    o.rotation_euler = (rnd.uniform(-.3, .3), rnd.uniform(-.3, .3), rnd.uniform(-.25, .25))
    return o


glow_m, _ = principled("glow", **{"Base Color": hexc("#ffffff"), "Emission Color": hexc("#eefaff"), "Emission Strength": 7.0})
spark_m, _ = principled("spark", **{"Base Color": hexc("#ffffff"), "Roughness": 0.3, "Coat Weight": 1.0,
                                     "Emission Color": hexc("#f2fbff"), "Emission Strength": 3.5})

cam = link(bpy.data.objects.new("cam", bpy.data.cameras.new("cam")))
sc.camera = cam
cam.data.dof.use_dof = True
cam.data.dof.aperture_blades = 9
cam.data.clip_end = 2000

if MODE == "sky":
    cam.data.lens = 28
    cam.location = (0, 0, 0)
    cam.rotation_euler = (math.radians(93), 0, 0)
    cam.data.dof.focus_distance = 66
    cam.data.dof.aperture_fstop = 5.6
    aim(sun, (-0.38, -0.8, -0.46))          # 오른쪽 위 구름 뒤에서 이쪽으로
    aim(fill, (0.25, 0.9, -0.35))           # 카메라 쪽에서 앞으로
    set_density(5.0)

    # 아래 구름 바다: 가까운 줄은 작고 먼 줄은 크게, 위로 갈수록 옅은 안개에 잠긴다
    for y, z, s in [(42, -15, 4.2), (60, -16, 5.5), (85, -17, 7.5), (120, -18, 10), (170, -19, 14)]:
        bank(-y * 1.05, y * 1.05, y, z, s)
    # 캐릭터 뒤(화면 오른쪽) 높이 솟은 큰 뭉게구름: 해가 그 뒤에 있어 테두리가 빛난다
    cumulus(19, 66, -10, 7.0, tiers=4, width=1.1)
    cumulus(33, 88, -12, 6.0, tiers=3, width=0.9)
    # 왼쪽 위 작은 조각구름(글자 뒤라 작고 멀게)
    cumulus(-24, 95, 22, 2.6, tiers=2, width=0.8)
    cumulus(-6, 120, 30, 3.2, tiers=2, width=0.9)
    # 지평선 먼 구름 띠
    bank(-260, 260, 260, -6, 22, sz=0.33)
    # 가까이 스치는 흐린 구름 한 조각(초점 밖)
    puff((-9, 16, -5.5), 2.2, 0.45)
    puff((-6.5, 17, -5.0), 1.6, 0.5)
    # 반짝임과 빛 알갱이(흰 물빛)
    for i in range(9):
        star((rnd.uniform(-34, 30), rnd.uniform(45, 75), rnd.uniform(0, 24)), rnd.uniform(.35, .7), spark_m)
    for i in range(22):
        y = rnd.uniform(3, 9)
        sphere((rnd.uniform(-.55, .55) * y * 1.1, y, rnd.uniform(-.3, .35) * y * 0.7), rnd.uniform(.012, .03), glow_m, 16)
    haze("#eaf7ff", 0.0006, (700, 700, 90), (0, 300, 0))
else:
    cam.data.lens = 30
    cam.location = (0, 0, 0.85)
    cam.rotation_euler = (math.radians(83), 0, 0)
    cam.data.dof.focus_distance = 4.9
    cam.data.dof.aperture_fstop = 2.0
    aim(sun, (-0.55, -0.6, -0.58))
    aim(fill, (0.2, 0.9, -0.4))
    sc.view_settings.exposure = -0.4   # 위를 보는 연잎과 꽃잎이 하얗게 날아가지 않게
    set_density(4.0)

    # 물: 하늘을 비추는 거울. 큰 너울 + 잔물결(두 겹 노이즈 범프)
    bpy.ops.mesh.primitive_plane_add(size=2000, location=(0, 900, 0))
    water = bpy.context.object
    wm, wp = principled("water", **{"Base Color": hexc("#8fd3ee"), "Roughness": 0.015, "IOR": 1.33, "Specular IOR Level": 0.7})
    mt = wm.node_tree
    wtc = mt.nodes.new("ShaderNodeTexCoord")
    big = mt.nodes.new("ShaderNodeTexNoise")
    big.inputs["Scale"].default_value = 0.06
    big.inputs["Detail"].default_value = 3
    small = mt.nodes.new("ShaderNodeTexNoise")
    small.inputs["Scale"].default_value = 1.4
    small.inputs["Detail"].default_value = 6
    small.inputs["Roughness"].default_value = 0.55
    sx = mt.nodes.new("ShaderNodeMapping")
    sx.inputs["Scale"].default_value = (1.0, 3.2, 1.0)   # 물결은 가로로 길게
    mt.links.new(wtc.outputs["Object"], sx.inputs["Vector"])
    mt.links.new(sx.outputs["Vector"], small.inputs["Vector"])
    mt.links.new(sx.outputs["Vector"], big.inputs["Vector"])
    b1 = mt.nodes.new("ShaderNodeBump")
    b1.inputs["Strength"].default_value = 0.25
    b1.inputs["Distance"].default_value = 0.6
    mt.links.new(big.outputs["Fac"], b1.inputs["Height"])
    bump_from(mt, small.outputs["Fac"], wp, 0.09, 0.05, normal=b1.outputs["Normal"])
    water.data.materials.append(wm)

    # 수평선 위 구름 산(물에 비친다)과 높은 구름
    bank(-420, 420, 380, 8, 30, sz=0.42)
    cumulus(-70, 260, 2, 16, tiers=3, width=1.0)
    cumulus(95, 240, 0, 18, tiers=4, width=1.1)
    cumulus(20, 300, 4, 12, tiers=2, width=1.2)
    cumulus(-25, 160, 40, 6, tiers=2, width=0.8)

    # 연잎: 민트빛 파스텔, 가운데 밝고 가장자리 짙게, 방사형 잎맥, 살짝 들린 테두리, 물방울
    pad_m, pp = principled("pad", **{"Roughness": 0.6, "Specular IOR Level": 0.25, "Coat Weight": 0.08, "Coat Roughness": 0.3,
                                     "Sheen Weight": 0.15, "Sheen Tint": hexc("#effff6"), "Subsurface Weight": 0.25,
                                     "Subsurface Radius": (0.4, 1.0, 0.6), "Subsurface Scale": 0.02})
    pn = pad_m.node_tree
    ptc = pn.nodes.new("ShaderNodeTexCoord")
    psep = pn.nodes.new("ShaderNodeSeparateXYZ")
    pn.links.new(ptc.outputs["Object"], psep.inputs[0])
    plen = pn.nodes.new("ShaderNodeVectorMath")
    plen.operation = "LENGTH"
    pn.links.new(ptc.outputs["Object"], plen.inputs[0])
    ramp_into(pn, plen.outputs["Value"], [(0.0, "#c6f2d4"), (0.5, "#8fdcae"), (0.9, "#5fc48e"), (1.0, "#a8e8c0")], pp.inputs["Base Color"])
    ang = math_node(pn, "ARCTAN2", psep.outputs["Y"], psep.outputs["X"])
    vein = math_node(pn, "POWER", math_node(pn, "ABSOLUTE", math_node(pn, "SINE", math_node(pn, "MULTIPLY", ang, 22.0))), 0.25)
    bump_from(pn, vein, pp, 0.25, 0.02)
    drop_m, _ = principled("drop", **{"Base Color": hexc("#ffffff"), "Roughness": 0.0, "Transmission Weight": 1.0, "IOR": 1.33})

    def pad(x, y, r, rot):
        me = bpy.data.meshes.new("pad")
        bm = bmesh.new()
        RINGS, SEG, GAP = 18, 160, 0.2
        grid = []
        for i in range(RINGS + 1):
            rr = r * i / RINGS
            row = []
            for j in range(SEG + 1):
                a = GAP + j * (2 * math.pi - 2 * GAP) / SEG
                wob = 1 + 0.025 * math.sin(a * 5 + x) + 0.015 * math.sin(a * 11 + y)
                z = r * 0.07 * (i / RINGS) ** 6 + r * 0.01 * math.sin(a * 7 + x) * (i / RINGS) ** 3
                row.append(bm.verts.new((rr * wob * math.cos(a), rr * wob * math.sin(a), z)))
            grid.append(row)
        for i in range(RINGS):
            for j in range(SEG):
                if i == 0:
                    bm.faces.new([grid[0][j], grid[1][j + 1], grid[1][j]]) if j else bm.faces.new([grid[0][0], grid[1][1], grid[1][0]])
                    continue
                bm.faces.new([grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]])
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        bm.to_mesh(me)
        o = link(bpy.data.objects.new("pad", me))
        o.location = (x, y, 0.012)
        o.rotation_euler = (0, 0, rot)
        so = o.modifiers.new("t", "SOLIDIFY")
        so.thickness = r * 0.03
        bv = o.modifiers.new("b", "BEVEL")
        bv.width = r * 0.01
        bv.segments = 3
        bv.limit_method = "ANGLE"
        o.modifiers.new("s", "SUBSURF").render_levels = 1
        o.data.materials.append(pad_m)
        smooth(o)
        for k in range(rnd.randint(1, 3)):
            a, d = rnd.uniform(0, 6.28), rnd.uniform(.2, .65) * r
            dr = r * rnd.uniform(.03, .055)
            s_ = sphere((x + d * math.cos(a), y + d * math.sin(a), 0.03 + dr * 0.45), dr, drop_m, 32)
            s_.scale = (1, 1, 0.55)

    # 꽃잎: 밑은 우윳빛 흰색, 끝으로 갈수록 하늘색. 결을 따라 가는 맥, 빛이 비친다
    petal_m, ptp = principled("petal", **{"Roughness": 0.4, "Subsurface Weight": 0.65, "Subsurface Radius": (0.6, 0.85, 1.0),
                                          "Subsurface Scale": 0.08, "Sheen Weight": 0.55, "Sheen Tint": hexc("#f2fbff"),
                                          "Coat Weight": 0.25})
    tn = petal_m.node_tree
    ttc = tn.nodes.new("ShaderNodeTexCoord")
    tsep = tn.nodes.new("ShaderNodeSeparateXYZ")
    tn.links.new(ttc.outputs["UV"], tsep.inputs[0])
    tmix = tn.nodes.new("ShaderNodeMix")
    tmix.data_type = "RGBA"
    tmix.blend_type = "MULTIPLY"
    tmix.inputs["Factor"].default_value = 0.14
    mixA, mixB = [i for i in tmix.inputs if i.type == "RGBA"]
    mixOut = next(o for o in tmix.outputs if o.type == "RGBA")
    ramp_into(tn, tsep.outputs["Y"], [(0.0, "#fbfdf4"), (0.35, "#ffffff"), (0.72, "#d6efff"), (1.0, "#8fcdf7")], mixA)
    wv = tn.nodes.new("ShaderNodeTexWave")
    wv.wave_type = "BANDS"
    wv.bands_direction = "X"
    wv.inputs["Scale"].default_value = 10
    wv.inputs["Distortion"].default_value = 2
    tn.links.new(ttc.outputs["UV"], wv.inputs["Vector"])
    ramp_into(tn, wv.outputs["Fac"], [(0.0, "#7fb8e6"), (0.12, "#ffffff"), (1.0, "#ffffff")], mixB)
    tn.links.new(mixOut, ptp.inputs["Base Color"])
    bump_from(tn, wv.outputs["Fac"], ptp, 0.07, 0.01)

    def petal_mesh(L, W, cup, curl):
        """길이 L, 폭 W. 밑은 좁고 가운데 넓고 끝은 뾰족. 폭 방향으로 오목(cup), 끝은 안으로 말린다(curl)"""
        me = bpy.data.meshes.new("petal")
        bm = bmesh.new()
        U, V = 40, 20
        uv_l = bm.loops.layers.uv.new()
        rows = []
        for i in range(U + 1):
            u = i / U
            wdt = max(W * (0.18 + 0.82 * math.sin(math.pi * min(1, u * 1.05)) ** 0.85) * (1 - u ** 3), W * 0.004)
            row = []
            for j in range(V + 1):
                vv = j / V * 2 - 1
                xx = vv * wdt
                row.append(bm.verts.new((xx, cup * (xx ** 2) / W + curl * L * u ** 2.2 + 0.012 * L * math.sin(vv * 9) * u, L * u)))
            rows.append(row)
        for i in range(U):
            for j in range(V):
                f = bm.faces.new([rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]])
                for lp, (ii, jj) in zip(f.loops, [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)]):
                    lp[uv_l].uv = (jj / V, ii / U)
        bm.to_mesh(me)
        me.materials.append(petal_m)
        return me

    stamen_m, _ = principled("stamen", **{"Base Color": hexc("#ffe58a"), "Roughness": 0.5, "Subsurface Weight": 0.3,
                                          "Emission Color": hexc("#ffe27a"), "Emission Strength": 0.2})
    pod_m, _ = principled("pod", **{"Base Color": hexc("#e3efb0"), "Roughness": 0.45, "Coat Weight": 0.3})
    hole_m, _ = principled("hole", **{"Base Color": hexc("#b9cc78"), "Roughness": 0.6})

    def place(me, x, y, z0, r0, a, tilt):
        o = link(bpy.data.objects.new("p", me))
        o.location = (x + r0 * math.cos(a), y + r0 * math.sin(a), z0)
        o.rotation_euler = (math.radians(tilt), 0, a + math.pi / 2)
        so = o.modifiers.new("t", "SOLIDIFY")
        so.thickness = 0.01
        so.offset = 0
        o.modifiers.new("s", "SUBSURF").render_levels = 2
        smooth(o)

    def lotus(x, y, s, open_=True):
        z0 = 0.08
        layers = ([(9, 1.0, 0.44, 0.7, 0.0, 60, 0.0, 0.08), (8, 0.92, 0.42, 0.9, 0.08, 38, 0.5, 0.06),
                   (6, 0.8, 0.38, 1.05, 0.16, 18, 0.25, 0.04)] if open_ else [(5, 1.0, 0.36, 1.1, 0.2, 6, 0.0, 0.02)])
        for n, L, W, cup, curl, tilt, off, r0 in layers:
            me = petal_mesh(L * s, W * s, cup, curl)
            for i in range(n):
                place(me, x, y, z0, r0 * s, (i + off) * 2 * math.pi / n + rnd.uniform(-.06, .06), tilt + rnd.uniform(-5, 5))
        if not open_:
            return
        bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=s * 0.09, radius2=s * 0.15, depth=s * 0.14, location=(x, y, z0 + s * 0.12))
        pod = bpy.context.object
        b = pod.modifiers.new("b", "BEVEL")
        b.width = s * 0.02
        b.segments = 4
        pod.data.materials.append(pod_m)
        smooth(pod)
        for k in range(9):
            a, d = k * 2 * math.pi / 8, (s * 0.085 if k < 8 else 0)
            sphere((x + d * math.cos(a), y + d * math.sin(a), z0 + s * 0.19), s * 0.018, hole_m, 16)
        for k in range(40):
            a = k * 2 * math.pi / 40 + rnd.uniform(-.05, .05)
            bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=s * 0.005, depth=s * 0.16, location=(0, 0, 0))
            st = bpy.context.object
            st.data.transform(Matrix.Translation((0, 0, s * 0.08)))
            st.location = (x + s * 0.15 * math.cos(a), y + s * 0.15 * math.sin(a), z0 + s * 0.03)
            st.rotation_euler = (math.radians(rnd.uniform(25, 45)), 0, a + math.pi / 2)
            st.data.materials.append(stamen_m)
            tip = Vector((0, 0, s * 0.16))
            tip.rotate(st.rotation_euler)
            sphere(Vector(st.location) + tip, s * 0.013, stamen_m, 12)

    def ripple(x, y, r0):
        for k, rr in enumerate((r0, r0 * 1.6, r0 * 2.4)):
            bpy.ops.mesh.primitive_torus_add(major_radius=rr, minor_radius=0.025 + 0.008 * k, major_segments=128, minor_segments=12, location=(x, y, -0.01))
            t = bpy.context.object
            t.scale = (1, 1, 0.3)
            t.data.materials.append(wm)
            bpy.ops.object.shade_smooth()

    # 오른쪽 앞에 초점이 맞은 큰 연꽃 하나, 뒤로 갈수록 흐려지는 꽃과 잎
    for x, y, r, rot in [(2.1, 4.8, 0.95, .4), (4.6, 9.8, 1.0, 2.5), (0.6, 3.6, 0.4, 4), (7.5, 14, 1.8, 1.2), (-2.4, 12.5, 1.3, 5.2),
                         (11, 22, 2.4, 3.1), (-6.5, 20, 1.8, .9), (4, 26, 2.6, 2.2), (-12, 32, 2.8, 4.4), (16, 30, 2.2, 0.2),
                         (-2.6, 6.4, 0.6, 3.6), (8.5, 34, 2.8, 1.7)]:
        pad(x, y, r, rot)
    lotus(2.1, 4.85, 0.75)
    lotus(4.6, 9.9, 0.7, False)
    lotus(7.6, 14.1, 1.2)
    lotus(-6.4, 20.1, 1.1)
    lotus(-2.3, 12.4, 0.6, False)
    lotus(11.2, 22.2, 1.4, False)
    ripple(2.1, 4.85, 1.15)
    for i in range(10):
        star((rnd.uniform(-22, 24), rnd.uniform(35, 80), rnd.uniform(5, 18)), rnd.uniform(.3, .6), spark_m)
    for i in range(34):   # 물 위 빛 알갱이(초점 밖은 동글게 번진다)
        y = rnd.uniform(2.5, 30)
        sphere((rnd.uniform(-.6, .6) * y * 1.1, y, rnd.uniform(0.25, 2.4)), rnd.uniform(.012, .04), glow_m, 16)
    haze("#eaf7ff", 0.0011, (900, 900, 70), (0, 400, 20))

sc.render.filepath = OUT
sc.render.image_settings.file_format = "PNG"
bpy.ops.render.render(write_still=True)
print("RENDERED", OUT)
