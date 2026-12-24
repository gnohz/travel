"""Build the downloadable guide from the website's own JSON data."""
import json
from io import BytesIO
from pathlib import Path
from xml.sax.saxutils import escape
from urllib.parse import quote
from PIL import Image as Picture
from reportlab import rl_config
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A5
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import HRFlowable, Image, KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Table, TableStyle

rl_config.invariant = 1
rl_config.useA85 = 0
ROOT = Path(__file__).resolve().parents[1]
data = json.loads((ROOT / 'src/data/travel.json').read_text(encoding='utf-8'))
visa = json.loads((ROOT / 'src/data/visa.json').read_text(encoding='utf-8'))
photos = json.loads((ROOT / 'src/data/photos.json').read_text(encoding='utf-8'))
places = {p['id']: p for p in data['places']}
colors = {'sevilla': '#1a3f9c', 'madrid': '#a3134f', 'barcelona': '#00757c', 'air': '#10224a'}
pdfmetrics.registerFont(TTFont('Noto', str(ROOT.parent / 'sedona-2026/scripts/fonts/NotoSansSC-Regular.ttf')))

def style(size, lead, color='#33436a', **kw):
    return ParagraphStyle(f's{size}{color}{len(kw)}', fontName='Noto', fontSize=size, leading=lead, textColor=HexColor(color), wordWrap='CJK', **kw)
def text(value, s): return Paragraph(escape(str(value)), s)
def link(label, url, color): return Paragraph(f'<link href="{escape(url, {chr(34): "&quot;"})}" color="{color}"><u>{escape(label)}</u></link>', style(9.5, 15))
def rule(color, width=2): return HRFlowable(width='100%', thickness=width, color=HexColor(color), spaceBefore=3, spaceAfter=7)
body, small, head = style(10.5, 17), style(9.5, 15), style(12.5, 19, '#10224a')
city = {c['id']: c['name'] for c in data['cities']} | {'air': '路上'}
short = lambda d: f"{int(d[5:7])}/{int(d[8:])}"
W = A5[0] - 28 * mm

story = [text('西班牙 2027', style(30, 40, '#1a3f9c')), text(data['title'], style(17, 27, '#10224a')), text(f"{data['dates']}　{data['party']}", body), rule('#1a3f9c', 4)]
rows = [[text(f"{short(d['date'])} {d['weekday']}", style(10.5, 16, colors[d['city']])), text(d['title'], style(10.5, 16, '#10224a')), text(city[d['city']], style(10.5, 16, colors[d['city']]))] for d in data['days']]
overview = Table(rows, colWidths=[W * .22, W * .55, W * .23])
overview.setStyle(TableStyle([('LINEBELOW', (0, 0), (-1, -1), .5, HexColor('#cfdcee')), ('VALIGN', (0, 0), (-1, -1), 'TOP'), ('LEFTPADDING', (0, 0), (-1, -1), 0), ('TOPPADDING', (0, 0), (-1, -1), 5), ('BOTTOMPADDING', (0, 0), (-1, -1), 6)]))
story += [overview, PageBreak()]

for d in data['days']:
    c = colors[d['city']]
    first = [text(f"{short(d['date'])} {d['weekday']}　{city[d['city']]}", style(11, 18, c)), text(d['title'], style(17, 25, c)), text(d['line'], body), rule(c, 3)]
    last_option = None
    for i, a in enumerate(d['acts']):
        block = []
        option = a.get('option')
        if option and option != last_option:
            block.append(text('玩法一：留在巴塞罗那' if option == 'A' else '玩法二：去小镇赫罗纳', style(12, 20, c, spaceBefore=6)))
        if last_option and not option:
            block.append(text('两种玩法都有', style(12, 20, c, spaceBefore=6)))
        last_option = option
        right = [text(a['title'] + ('（要提前订）' if a['book'] else ''), head), text(a['desc'], body)] + [text('· ' + n, small) for n in a['notes']]
        if a.get('place'):
            p = places[a['place']]
            right.append(link(f"地图：{p['name']}", 'https://www.google.com/maps/search/?api=1&query=' + quote(p['query'], safe=''), c))
        row = Table([[text(a['time'], style(10.5, 19, c)), right]], colWidths=[W * .2, W * .8])
        row.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('LEFTPADDING', (0, 0), (-1, -1), 0), ('TOPPADDING', (0, 0), (-1, -1), 3), ('BOTTOMPADDING', (0, 0), (-1, -1), 7)]))
        block.append(row)
        story.append(KeepTogether((first if i == 0 else []) + block))
    story.append(HRFlowable(width='100%', thickness=0, color=HexColor('#ffffff'), spaceAfter=14))

for cid in ['sevilla', 'madrid', 'barcelona']:
    c = colors[cid]
    story += [PageBreak(), text(f'{city[cid]}去哪里玩', style(20, 30, c)), rule(c, 4)]
    for p in sorted((p for p in data['places'] if p['city'] == cid), key=lambda p: p['tier']):
        lines = [text(p['name'] + ('' if p['tier'] == 1 else '（有空再去）'), head), text(p['why'], body), text('孩子：' + p['kids'], small), text(f"要多久：{p['duration']}　票价：{p['price']}", small), text('时间：' + p['hours'], small)]
        if p.get('book'): lines.append(text('订票：' + p['book'], small))
        lines += [text('· ' + t, small) for t in p['tips']]
        lines.append(link('中文介绍', p['about'], c))
        if p.get('url'): lines.append(link('官网', p['url'], c))
        shot = photos[p['id']]
        scale = min(W * .36 / shot['w'], 56 * mm / shot['h'])
        small_copy = BytesIO()
        with Picture.open(ROOT / f"public/images/places/{p['id']}.jpg") as original:
            original.thumbnail((640, 640))
            original.save(small_copy, 'JPEG', quality=78)
        small_copy.seek(0)
        image = Image(small_copy, shot['w'] * scale, shot['h'] * scale)
        lines = [Table([[image, lines]], colWidths=[W * .4, W * .6], style=TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('LEFTPADDING', (0, 0), (-1, -1), 0), ('RIGHTPADDING', (0, 0), (-1, -1), 0)]))]
        story.append(KeepTogether(lines + [HRFlowable(width='100%', thickness=.5, color=HexColor('#cfdcee'), spaceBefore=5, spaceAfter=7)]))

story += [PageBreak(), text('出发前要办的', style(20, 30, '#1a3f9c')), rule('#1a3f9c', 4)]
for g in data['prep']:
    story.append(KeepTogether([text(g['when'], head)] + [text('□ ' + i, body) for i in g['items']]))
story += [text('城市之间', head)] + [text(f"{m['when']}　{m['how']}　{m['route']}。{m['note']}", body) for m in data['moves']]
story += [text('到了以后', head)] + [text('· ' + t, body) for t in data['tips']]
story += [PageBreak(), text('西班牙签证怎么办', style(20, 30, '#1a3f9c')), text(visa['lead'], body), rule('#1a3f9c', 4)]
story += [text(f"{f['name']}：{f['value']}", body) for f in visa['facts']]
gap = style(12.5, 19, '#10224a', spaceBefore=10)
story += [text(visa['checklistTitle'], gap)] + [text('□ ' + i['name'] + ('。' + i['detail'] if i['detail'] else ''), body) for i in visa['checklist']]
for s in visa['sections']:
    story.append(KeepTogether([text(s['title'], gap)] + [text('· ' + i, body) for i in s['items']]))
for l in visa['letters']:
    story.append(KeepTogether([text('样本：' + l['title'], gap)] + [text(p, small) if p else text(' ', style(5, 7)) for p in l['text'].split('\n')]))
story += [text(visa['officialTitle'], gap)] + [link(o['name'], o['url'], '#1a3f9c') for o in visa['official']]
for n, g in enumerate(visa['posts']):
    top = [text(visa['postsTitle'], gap), text(visa['postsNote'], small)] if n == 0 else []
    story.append(KeepTogether(top + [text(g['group'], head)] + [link(f"{p['title']}（{p['date']}）", p['url'], '#1a3f9c') for p in g['items']]))
story += [PageBreak(), text('照片', head), text('来自维基共享资源，已缩小和压缩，沿用原来的授权。' + '；'.join(f"{p['name']}：{photos[p['id']]['author']}，{photos[p['id']]['license']}" for p in data['places']) + '。', small)]

def footer(canvas, doc):
    canvas.setFont('Noto', 8.5); canvas.setFillColor(HexColor('#33436a'))
    canvas.drawString(14 * mm, 8 * mm, f"西班牙 2027　更新：{data['updatedAt']}"); canvas.drawRightString(A5[0] - 14 * mm, 8 * mm, str(doc.page))
SimpleDocTemplate(str(ROOT / 'public/spain-2027-guide.pdf'), pagesize=A5, leftMargin=14 * mm, rightMargin=14 * mm, topMargin=14 * mm, bottomMargin=17 * mm, title='西班牙 2027｜三城之春', author='Travel').build(story, onFirstPage=footer, onLaterPages=footer)
