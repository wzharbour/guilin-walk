"""校园绿化与街具。由主建模脚本提供 box、beam、ball 和 poly。"""


def tree(x, z, seed, kind='camphor', scale=1):
    """以树干底部为原点，按种子生成树冠和枝干。"""
    from math import cos, sin, tau
    from random import Random

    rng = Random(seed)
    phase = rng.uniform(0, tau)
    h = scale * rng.uniform(.92, 1.10)
    w = scale * rng.uniform(.92, 1.09)
    bark = rng.choice(('#62473a', '#725244', '#735747', '#624d42'))
    limb = rng.choice(('#82614b', '#785744', '#85634d'))

    def point(radius, a, y):
        return x + w * radius * cos(a), h * y, z + w * radius * sin(a)

    def crown(color, p, rx, ry, rz):
        ball(color, *p, rx * w, ry * h, rz * w)

    def wood(a, b, ra, rb, color=bark, sides=4):
        beam(color, a, b, ra * w, rb * w, sides)

    if kind == 'pine':
        # Tiers have an irregular fluted hem and a shaded lower surface.
        wood(point(0, 0, -.04), point(.15, phase, 9), .27, .07, bark, 6)
        pine_colors = ('#24564a', '#2e6755', '#387757', '#47855e', '#659866')
        for i, radius in enumerate((2.65, 2.42, 2.0, 1.52, 1.08)):
            y = 2.1 + 1.52 * i
            a = phase + .61 * i
            n = 10
            rim = [point(radius * rng.uniform(.84, 1.08), a + tau * k / n,
                         y + (k % 2) * .31 + rng.uniform(-.1, .13)) for k in range(n)]
            hub = point(.09, phase, y + .52)
            apex = point(.16, phase, y + 3.0 - i * .12)
            for k in range(n):
                left, right = rim[k - 1], rim[k]
                poly(pine_colors[max(0, i - k % 2)], [left, apex, right])
                poly(pine_colors[max(0, i - 2)], [hub, left, right])
        return

    if kind == 'cherry':
        palette = ('#883923', '#9d4229', '#bc6434', '#d5763b', '#e4914d', '#f1ae64')
        fork_y, bend, trunk_r = 1.58, .42, .22
        spread, bottom, top, size, depth = 1.82, 3.50, 5.04, 1.83, 1.28
    elif kind == 'ginkgo':
        palette = ('#967230', '#c58f30', '#dfa535', '#efbd3d', '#f4d55a', '#ffdf7b')
        fork_y, bend, trunk_r = 2.50, .15, .25
        spread, bottom, top, size, depth = 1.22, 5.28, 8.55, 1.56, 2.44
    elif kind == 'willow':
        palette = ('#436c43', '#5b8b48', '#7aa648', '#91b953', '#a5c95c', '#b4ce69')
        fork_y, bend, trunk_r = 1.82, .54, .32
        spread, bottom, top, size, depth = 2.04, 5.08, 6.03, 2.00, 1.60
    else:
        palette = rng.choice((
            ('#255747', '#307057', '#3e8658', '#53975b', '#71aa61', '#96c568'),
            ('#2b5941', '#38774c', '#538e49', '#6da151', '#85b559', '#a2cc6f'),
            ('#305d45', '#3d7650', '#568952', '#639b55', '#84ab5b', '#94bd60'),
        ))
        fork_y, bend, trunk_r = 2.62, .28, .33
        spread, bottom, top, size, depth = 2.00, 5.98, 7.60, 2.37, 2.17

    base = point(0, 0, -.045)
    foot = point(bend * .15, phase, .48)
    fork = point(bend, phase, fork_y)
    wood(base, foot, trunk_r * 1.44, trunk_r, bark, 6)
    wood(foot, fork, trunk_r, trunk_r * .78, bark, 5)
    # Four main boughs support asymmetrically spaced masses. The lower back
    # and upper outside clusters use different shades, like dappled light.
    for i in range(4):
        a = phase + i * tau / 4 + rng.uniform(-.23, .23)
        r = spread * rng.uniform(.86, 1.11)
        y = bottom + rng.uniform(-.31, .34) + i * (top - bottom) * .19
        p = point(r, a, y)
        fraction = .88 if kind == 'willow' and i >= 2 else .54
        elbow = point(r * .79, a, fork_y + fraction * (y - fork_y))
        wood(fork, elbow, trunk_r * .65, trunk_r * .41, limb)
        if kind != 'willow' or i < 2:
            wood(elbow, point(r * .91, a - .17, y), trunk_r * .45, .058, limb)
        crown(palette[1 + i // 2 + rng.randrange(2)], p,
              size * rng.uniform(.85, 1.12), depth * rng.uniform(.89, 1.1),
              size * rng.uniform(.85, 1.12))
    crown(palette[4], point(.30, phase, top), size * 1.12, depth, size * 1.15)
    if kind == 'willow':
        # Triangular pendants form a continuous weeping fringe from either
        # side of the tree, even with one-sided materials.
        for i in range(28):
            a = phase + i * tau / 28
            r = rng.uniform(2.18, 3.22)
            y = 5.46 + rng.uniform(-.29, .31)
            tip = point(r + rng.uniform(-.33, .49), a + .07, rng.uniform(.58, 3.26))
            left = point(r + .29, a - .14, y)
            right = point(r + .29, a + .14, y)
            inner = point(r - .32, a, y + .37)
            tone = rng.randrange(1, 4)
            poly(palette[tone + 1], [left, right, tip])
            poly(palette[tone], [right, inner, tip])
            poly(palette[tone - 1], [inner, left, tip])
        return

    for i in range(3):
        a = phase + .72 + i * tau / 3
        y = bottom + (top - bottom) * rng.uniform(.18, .85)
        radius = spread * rng.uniform(.82, 1.14)
        crown(palette[3 + i], point(radius, a, y), size * .80, depth * .85, size * .81)


def planter(x, z, length, seed):
    """石材花池，长边沿东西方向。"""
    from math import cos, sin, tau
    from random import Random

    rng = Random(seed)
    box('#928474', x, .155, z, length - .085, .31, 1.30)
    box('#dfcfae', x, .325, z, length, .095, 1.40)
    box('#56412f', x, .376, z, length - .22, .023, 1.15)
    count = min(8, max(1, round(length / .95)))
    pitch = (length - .22) / count
    bouquet = rng.choice((
        ('#dd5369', '#f87985', '#ffb9ac', '#fff2d9'),
        ('#f59736', '#ffcb4f', '#fff09b', '#fff6d6'),
        ('#996aad', '#c98cc7', '#ffc4cd', '#fff1d9'),
    ))
    for i in range(count):
        cx = x + (i + .5 - count / 2) * pitch
        cz = z + rng.uniform(-.043, .043)
        green = rng.choice(('#467449', '#588b47', '#36704a', '#649948'))
        ball(green, cx, .545, cz, pitch * .69, .36, .63)
        for k in range(3):
            fx = cx + pitch * ((k - 1) * .255 + rng.uniform(-.035, .035))
            fz = cz + (-1 if (i + k) % 2 else 1) * rng.uniform(.075, .26)
            fy = .86 + rng.uniform(-.01, .07)
            tone = rng.randrange(3)
            start = rng.uniform(0, tau)
            # The five tilted petals cup a golden centre.
            rim = [(fx + .147 * cos(start + tau * j / 5), fy + .046,
                    fz + .147 * sin(start + tau * j / 5)) for j in range(5)]
            for j in range(5):
                poly(bouquet[tone + j % 2], [(fx, fy, fz), rim[j], rim[j - 1]])
            poly('#ffcc52', [(fx - .06, fy + .032, fz - .033),
                             (fx, fy + .032, fz + .064),
                             (fx + .06, fy + .032, fz - .033)])


def bench(x, z, angle=0, base=0):
    """木条长椅，默认朝向 +Z。"""
    from math import cos, sin

    c, s = cos(angle), sin(angle)
    iron = '#304943'

    def at(u, y, v):
        return x + c * u + s * v, y+base, z - s * u + c * v

    def slat(col, u, y, v, width, height, depth):
        box(col, *at(u, y, v), width, height, depth, angle)

    wood = ('#b76635', '#d89151', '#c67a41', '#d98846')
    for j in range(4):
        slat(wood[j], 0, .456, -.186 + .138 * j, 2.0, .056, .124)
    for j in range(3):
        slat(wood[3 - j], 0, .641 + .133 * j, -.236 - .031 * j, 2.0, .114, .052)
    for side in (-.76, .76):
        slat(iron, side, .39, .002, .075, .092, .56)
        for pos in (-.19, .19):
            slat(iron, side, .197, pos, .078, .40, .08)
            slat(iron, side, .028, pos, .125, .05, .133)
        beam(iron, at(side, .36, -.22), at(side, .969, -.358), .048, .045, 4)
        slat(iron, side, .578, .165, .048, .20, .06)
        slat(iron, side, .685, -.015, .078, .043, .45)


def lamp(x, z):
    """校园灯柱，乳色六棱灯罩和铜饰。"""
    iron, trim = '#203e40', '#b28d4c'

    def section(color, y0, y1, r0, r1, n=6):
        beam(color, (x, y0, z), (x, y1, z), r0, r1, n)

    section(iron, 0, .12, .195, .172, 8)
    section(iron, .12, .58, .144, .091)
    section(trim, .575, .626, .103, .103)
    section(iron, .62, 2.856, .081, .055)
    section(trim, 2.84, 2.897, .086, .086)
    section(iron, 2.896, 3.00, .071, .202)
    section('#ffedbe', 3.00, 3.44, .156, .233)
    section(iron, 3.44, 3.495, .30, .30)
    section(iron, 3.494, 3.635, .30, .043)
    section(trim, 3.63, 3.715, .055, .019)
