#!/usr/bin/env python3
"""Ritar Joakims ändringsark. Kör: python3 ark.py <mapp med ark.json> <utfil utan .png>
ark.json: {"datum": "...", "sidor": [[punkt, ...], ...]}
punkt: {"rubrik", "status": "I SPELET"|"TESTAS"|"RÄTTAS"|"BEHÖVER DITT SVAR"|"SPARAT", "text", "gjort": "Claude"/"ChatGPT",
        "bilder": [[fil, bildtext], ...], "kolumner": 1-5, "rader": [[före, efter], ...]}"""
import json, sys, os
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); B = 1080; M = 36
def F(size, w=700):
    f = ImageFont.truetype(os.path.join(HERE, 'nunito.ttf'), size)
    try: f.set_variation_by_axes([w])
    except Exception: pass
    return f
FARG = {'I SPELET': '#1f8a4c', 'TESTAS': '#1d5fd1', 'RÄTTAS': '#b45309', 'BEHÖVER DITT SVAR': '#c02626', 'SPARAT': '#5b5570'}
def bryt(d, text, f, w):
    ut = []
    for stycke in text.split('\n'):
        rad = ''
        for ord_ in stycke.split(' '):
            ny = (rad + ' ' + ord_).strip()
            if d.textlength(ny, font=f) > w and rad: ut.append(rad); rad = ord_
            else: rad = ny
        ut.append(rad)
    return ut
def skriv(d, x, y, text, f, w, farg, lh):
    for rad in bryt(d, text, f, w): d.text((x, y), rad, font=f, fill=farg); y += lh
    return y
def oppna(p):
    i = Image.open(p).convert('RGBA'); v = Image.new('RGBA', i.size, 'white'); v.alpha_composite(i); return v.convert('RGB')
def punkt(im, d, y0, p, nr, mapp):
    w = B - 2 * M; x = M + 30; iw = w - 60; y = y0 + 26
    f = F(24, 800); s = p['status']; tw = d.textlength(s, font=f)
    d.rounded_rectangle([x, y, x + tw + 36, y + 42], 21, fill=FARG[s]); d.text((x + 18, y + 4), s, font=f, fill='white')
    d.text((x + tw + 54, y + 4), 'Gjort av ' + p['gjort'], font=F(24, 600), fill='#5b5570'); y += 58
    y = skriv(d, x, y, f"{nr}. {p['rubrik']}", F(42, 900), iw, '#2e0658', 52) + 6
    y = skriv(d, x, y, p['text'], F(29, 600), iw, '#2f2a3d', 40) + 14
    k = p.get('kolumner', 2); bl = p.get('bilder', [])
    for r in range(0, len(bl), k):
        cw = (iw - (k - 1) * 14) // k; hojd = 0; rad = []
        for fil, txt in bl[r:r + k]:
            b = oppna(os.path.join(mapp, fil)); b = b.resize((cw, round(b.height * cw / b.width)), Image.LANCZOS); tf = F(24, 700)
            t = bryt(d, txt, tf, cw - 8); rad.append((b, t, tf)); hojd = max(hojd, b.height + len(t) * 31)
        for n, (b, t, tf) in enumerate(rad):
            bx = x + n * (cw + 14); im.paste(b, (bx, y)); d.rectangle([bx, y, bx + cw, y + b.height], outline='#d9d2e6', width=2)
            for z, l in enumerate(t): d.text((bx + cw / 2, y + b.height + 6 + z * 31), l, font=tf, fill='#2e0658', anchor='ma')
        y += hojd + 26
    if p.get('rader'):
        cw = (iw - 20) // 2; h = F(24, 800); d.text((x, y), p.get('kol1', 'FÖRE'), font=h, fill='#8a5a00'); d.text((x + cw + 20, y), p.get('kol2', 'EFTER'), font=h, fill='#1f8a4c'); y += 38
        for a, b in p['rader']:
            tf = F(26, 600); n = max(len(bryt(d, a, tf, cw - 24)), len(bryt(d, b, tf, cw - 24))); hh = n * 34 + 20
            d.rounded_rectangle([x, y, x + cw, y + hh], 12, fill='#fff4dc'); d.rounded_rectangle([x + cw + 20, y, x + 2 * cw + 20, y + hh], 12, fill='#e4f6ea')
            skriv(d, x + 12, y + 8, a, tf, cw - 24, '#2f2a3d', 34); skriv(d, x + cw + 32, y + 8, b, tf, cw - 24, '#2f2a3d', 34); y += hh + 10
    return y + 20
def main():
    mapp, ut = sys.argv[1:3]; data = json.load(open(os.path.join(mapp, 'ark.json'))); nr = 1; tot = len(data['sidor'])
    for s, punkter in enumerate(data['sidor'], 1):
        for rit in (0, 1):
            H = 200 if not rit else y + 20
            im = Image.new('RGB', (B, 12000 if not rit else H), '#fbf3de'); d = ImageDraw.Draw(im)
            d.text((M, 26), 'Ändringar i Blomkampen', font=F(52, 900), fill='#2e0658'); d.text((M, 92), f"{data['datum']}  ·  ark {s} av {tot}", font=F(28, 700), fill='#5b5570')
            y = 150; k = nr
            for p in punkter:
                if rit: d.rounded_rectangle([M, y, B - M, y + hojder[k]], 30, fill='white', outline='#cfc3e6', width=3)
                y1 = punkt(im, d, y, p, k, mapp)
                if not rit:
                    hojder = locals().get('hojder') or {}; hojder[k] = y1 - y
                y = y1 + 24; k += 1
        im.save(f'{ut} {s}.png' if tot > 1 else f'{ut}.png'); print(f'{ut} {s}', im.size); nr = k; hojder = {}
main()
