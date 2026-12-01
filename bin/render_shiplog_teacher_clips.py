"""Render the frames of the two teacher clips (media/sage.*, media/guiding.*): a real environment on the left,
the VLM teacher and its advice on the right. The agent follows a shortest path; when it asks is illustrative.
Usage: uv run --with minigrid --with "gymnasium[toy-text]" --with pillow python bin/render_shiplog_teacher_clips.py sage|guiding OUT_DIR FONT.ttf
then: ffmpeg -framerate 6 -i OUT_DIR/%04d.png ... ; OUT_DIR/still.png is the resting frame."""
import sys, collections, gymnasium as gym, minigrid
from PIL import Image, ImageDraw, ImageFont
which, out, FONT = sys.argv[1], sys.argv[2], sys.argv[3]
W, H, G, OX, OY = 640, 360, 340, 10, 10
CREAM, NAVY, ORANGE, RED, GREY, PAPER = "#f1e8d6", "#27364f", "#e8762c", "#c0392b", "#a9a595", "#faf5ea"
f_big, f_mid, f_q = ImageFont.truetype(FONT, 34), ImageFont.truetype(FONT, 24), ImageFont.truetype(FONT, 26)
frames = []
def arrow(d, c, vec, col):
    cx, cy = c; dx, dy = vec; L = 46
    x0, y0, x1, y1 = cx - dx * L, cy - dy * L, cx + dx * L, cy + dy * L
    d.line([x0, y0, x1, y1], fill=col, width=14)
    px, py = -dy, dx
    d.polygon([(x1 + dx * 24, y1 + dy * 24), (x1 + px * 26, y1 + py * 26), (x1 - px * 26, y1 - py * 26)], fill=col)
def frame(img, agent, phase, hint=None, wrong=False, n=1):
    fr = Image.new("RGB", (W, H), CREAM); fr.paste(img.resize((G, G), Image.NEAREST if which == "sage" else Image.LANCZOS), (OX, OY))
    d = ImageDraw.Draw(fr); on = hint is not None
    # the teacher
    tc = NAVY if on else GREY
    d.rounded_rectangle([388, 22, 612, 86], 10, fill=tc); d.text((408, 34), "VLM", font=f_big, fill=CREAM)
    d.ellipse([528, 36, 592, 72], outline=CREAM, width=4); d.ellipse([550, 44, 570, 64], fill=ORANGE if on else CREAM)
    # its advice
    d.polygon([(486, 112), (514, 112), (500, 92)], fill=NAVY if on else GREY)
    d.rounded_rectangle([404, 110, 596, 262], 14, fill=PAPER, outline=NAVY if on else GREY, width=4)
    if on:
        arrow(d, (500, 186), hint, RED if wrong else ORANGE)
        if wrong: d.line([556, 122, 584, 150], fill=RED, width=7); d.line([584, 122, 556, 150], fill=RED, width=7)
    d.rounded_rectangle([388, 288, 612, 338], 10, outline=NAVY, width=3)
    tw = d.textlength(phase, font=f_mid); d.text((500 - tw / 2, 298), phase, font=f_mid, fill=NAVY)
    if on:   # the learner asks
        ax, ay = agent; qx, qy = min(ax + 26, OX + G - 20), max(ay - 26, OY + 20)
        d.ellipse([qx - 19, qy - 19, qx + 19, qy + 19], fill=ORANGE, outline=PAPER, width=3); d.text((qx - 8, qy - 17), "?", font=f_q, fill=PAPER)
    for _ in range(n): frames.append(fr)
    return len(frames) - 1
still = None
if which == "sage":
    DV = [(1, 0), (0, 1), (-1, 0), (0, -1)]
    def plan(u):
        g = u.grid; s = (tuple(map(int, u.agent_pos)), int(u.agent_dir)); q = collections.deque([s]); prev = {s: None}
        while q:
            (x, y), dr = c = q.popleft(); cell = g.get(x, y)
            if cell is not None and cell.type == "goal":
                acts = []
                while prev[c]: c, a = prev[c]; acts.append(a)
                return acts[::-1]
            nx, ny = x + DV[dr][0], y + DV[dr][1]; f = g.get(nx, ny)
            for a, ns in ((0, ((x, y), (dr - 1) % 4)), (1, ((x, y), (dr + 1) % 4)), (2, ((nx, ny), dr))):
                if a == 2 and not (f is None or f.type == "goal"): continue
                if ns not in prev: prev[ns] = (c, a); q.append(ns)
    env = gym.make("MiniGrid-LavaGapS5-v0", render_mode="rgb_array", tile_size=64, highlight=False); u = env.unwrapped
    pos = lambda: (OX + (u.agent_pos[0] + .5) * G / 5, OY + (u.agent_pos[1] + .5) * G / 5)
    # episode: (seed, phase, steps with advice, step with wrong advice)
    for seed, phase, hints, bad in ((1, "early", {0, 2, 3}, 1), (4, "early", {0, 1, 3}, None), (7, "later", {1}, None), (11, "later", set(), None)):
        env.reset(seed=seed); frame(Image.fromarray(env.render()), pos(), phase, n=2)
        for i, a in enumerate(plan(u)):
            dr = int(u.agent_dir); vec = DV[dr] if a == 2 else DV[(dr + (1 if a == 1 else -1)) % 4]
            if i == bad: frame(Image.fromarray(env.render()), pos(), phase, hint=(-vec[0], -vec[1]), wrong=True, n=4)
            elif i in hints:
                k = frame(Image.fromarray(env.render()), pos(), phase, hint=vec, n=3)
                if still is None and i > 0: still = k
            env.step(a); frame(Image.fromarray(env.render()), pos(), phase, n=1 if i in hints or i == bad else 2)
        frame(Image.fromarray(env.render()), pos(), phase, n=3)
else:
    env = gym.make("FrozenLake8x8-v1", is_slippery=False, render_mode="rgb_array"); u = env.unwrapped
    desc = [[c.decode() for c in r] for r in u.desc]; MV = [(0, -1), (1, 0), (0, 1), (-1, 0)]   # (drow, dcol) per action
    def plan():
        q = collections.deque([(0, 0)]); prev = {(0, 0): None}
        while q:
            r, c = cur = q.popleft()
            if desc[r][c] == "G":
                acts = []
                while prev[cur]: cur, a = prev[cur]; acts.append(a)
                return acts[::-1]
            for a, (dr, dc) in enumerate(MV):
                n = (r + dr, c + dc)
                if 0 <= n[0] < 8 and 0 <= n[1] < 8 and desc[n[0]][n[1]] != "H" and n not in prev: prev[n] = (cur, a); q.append(n)
    path = plan(); pos = lambda: (OX + (u.s % 8 + .5) * G / 8, OY + (u.s // 8 + .5) * G / 8)
    for phase, hints in (("early", {0, 2, 4, 6, 8, 10, 12}), ("later", {5})):
        env.reset(seed=0); frame(Image.fromarray(env.render()), pos(), phase, n=2)
        for i, a in enumerate(path):
            if i in hints:
                k = frame(Image.fromarray(env.render()), pos(), phase, hint=(MV[a][1], MV[a][0]), n=2)
                if still is None and i >= 4: still = k
            env.step(a); frame(Image.fromarray(env.render()), pos(), phase)
        frame(Image.fromarray(env.render()), pos(), phase, n=3)
for i, fr in enumerate(frames): fr.save(f"{out}/{i:04d}.png")
frames[still].save(f"{out}/still.png"); print(which, len(frames), "frames")
