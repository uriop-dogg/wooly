import sys,os,json,re,html
from pathlib import Path
english=os.environ.get('REPORT_LANG')=='en'
lang='EN' if english else 'JA'
import pymupdf as fitz
from svglib.svglib import svg2rlg
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
# ReportLab CJK wrapping may encounter an empty image fragment at a line break.
# Guard only character classification; preserve the fragment width and drawing.
import inspect,reportlab.platypus.paragraph as paragraph_module
wrap_source=inspect.getsource(paragraph_module.cjkFragSplit).replace('if ord(u)<0x3000:', 'if u and ord(u)<0x3000:').replace("if uj and category(uj)=='Zs' or ord(uj)>=0x3000:", "if uj and (category(uj)=='Zs' or ord(uj)>=0x3000):")
wrap_source=wrap_source.replace('if u not in ALL_CANNOT_START and i>lineStartPos+1:', 'if (not u or u not in ALL_CANNOT_START) and i>lineStartPos+1:')
exec(wrap_source,paragraph_module.__dict__)
from reportlab.lib.styles import getSampleStyleSheet,ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,Table,TableStyle,Preformatted,KeepTogether,PageBreak,Flowable
root=Path(__file__).resolve().parents[2]/'theory';tmp=Path(os.environ.get('REPORT_BUILD_DIR',str(root.parent/'.report-build')));tmp.mkdir(exist_ok=True)
pdfmetrics.registerFont(TTFont('JP',os.environ.get('REPORT_FONT','C:/Windows/Fonts/times.ttf' if english else 'C:/Windows/Fonts/yumin.ttf')))
pdfmetrics.registerFont(TTFont('JPBold',os.environ.get('REPORT_BOLD_FONT','C:/Windows/Fonts/timesbd.ttf' if english else 'C:/Windows/Fonts/yumindb.ttf')))
pdfmetrics.registerFontFamily('JP',normal='JP',bold='JPBold',italic='JP',boldItalic='JPBold')
data=json.loads((tmp/('tokens-en.json' if english else 'tokens.json')).read_text(encoding='utf8'));tokens=data['tokens'];math=data['math']
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='BodyJP',fontName='JP',fontSize=9.5,leading=16,spaceAfter=7,wordWrap=None if english else 'CJK',autoLeading='max'))
styles.add(ParagraphStyle(name='CellJP',parent=styles['BodyJP'],fontSize=8,leading=12,spaceAfter=0))
styles.add(ParagraphStyle(name='H1JP',parent=styles['BodyJP'],fontName='JPBold',fontSize=25,leading=33,spaceBefore=10,spaceAfter=20,keepWithNext=True))
styles.add(ParagraphStyle(name='H2JP',parent=styles['BodyJP'],fontName='JPBold',fontSize=14,leading=22,spaceBefore=17,spaceAfter=10,keepWithNext=True))
styles.add(ParagraphStyle(name='H3JP',parent=styles['BodyJP'],fontName='JPBold',fontSize=11,leading=18,spaceBefore=12,spaceAfter=6,keepWithNext=True))
styles.add(ParagraphStyle(name='CodeJP',parent=styles['BodyJP'],fontSize=7,leading=10,backColor=colors.HexColor('#f5f5f5'),borderPadding=7))
for m in math:
    doc=fitz.open(root/'figures'/m['name']);pdf=fitz.open('pdf',doc.convert_to_pdf());pdf[0].get_pixmap(matrix=fitz.Matrix(3,3),alpha=True).save(tmp/(m['name']+'.png'))
def formulas(text,maxWidth=440):
    def f(match):
        m=math[int(match[1])];scale=min(.9,maxWidth/m['w'])
        return '<img src="%s" width="%.3f" height="%.3f" valign="middle"/>'%(str((tmp/(m['name']+'.png')).resolve()),m['w']*scale,m['h']*scale)
    return re.sub(r'TMFORMULA(\d+)END',f,text)
def inline(t,maxWidth=440):
    out=''
    for c in t.get('children') or []:
        kind=c['type']
        if kind=='text':out+=formulas(html.escape(c['content']),maxWidth)
        elif kind in ['softbreak','hardbreak']:out+='<br/>' if kind=='hardbreak' else ' '
        elif kind=='code_inline':out+=html.escape(c['content'])
        elif kind=='strong_open':out+='<b>'
        elif kind=='strong_close':out+='</b>'
        elif kind=='em_open':out+='<i>'
        elif kind=='em_close':out+='</i>'
        elif kind=='link_open':out+='<a color="#164668" href="'+html.escape(dict(c['attrs'])['href'],quote=True)+'">'
        elif kind=='link_close':out+='</a>'
    return out
def equation(i):
    m=math[i];d=svg2rlg(str(root/'figures'/m['name']));scale=min(1,465/d.width);d.scale(scale,scale);d.width*=scale;d.height*=scale;d.hAlign='CENTER';return d
class Diagram(Flowable):
    def __init__(self,labels,cycle):Flowable.__init__(self);self.labels=labels;self.cycle=cycle;self.width=450;self.height=len(labels)*43+8
    def draw(self):
        c=self.canv;c.setFont('JP',9);c.setLineWidth(.6)
        for i,label in enumerate(self.labels):
            y=self.height-34-i*43;c.setFillColor(colors.HexColor('#fafafa'));c.rect(50,y,340,27,fill=1);c.setFillColor(colors.black);c.drawCentredString(220,y+9,label)
            if i<len(self.labels)-1:c.line(220,y,220,y-14);c.line(220,y-14,217,y-10);c.line(220,y-14,223,y-10)
        if self.cycle:
            y=self.height-34-(len(self.labels)-1)*43+13;c.line(390,y,420,y);c.line(420,y,420,self.height-20);c.line(420,self.height-20,393,self.height-20);c.line(393,self.height-20,398,self.height-17);c.line(393,self.height-20,398,self.height-23)
story=[]
idx=0;listDepth=0;listStack=[];prefix=""
while idx<len(tokens):
    t=tokens[idx];kind=t['type']
    if kind=='heading_open':
        level=int(t['tag'][1]);content=inline(tokens[idx+1]);story.append(Paragraph(content,styles['H%dJP'%min(level,3)]));idx+=3;continue
    if kind=='paragraph_open':
        inside=tokens[idx+1];raw=inside['content'];match=re.fullmatch(r'TMFORMULA(\d+)END',raw)
        figure=re.fullmatch(r'TMFIGURE(\d+)END',raw)
        if match:story.extend([Spacer(1,7),equation(int(match[1])),Spacer(1,10)])
        elif figure:
            one=figure[1]=='1';labels=['Ionian','Phrygian','Mixolydian','Locrian','Dorian','Lydian','Aeolian'] if one else (['Input audio','STFT amplitude','Remap amplitudes using the pitch-class map','Target amplitude spectrogram','GLA / FGLA / AGLA phase estimation','Transformed audio'] if english else ['入力音声','STFT振幅','音名写像で振幅再配置','目標振幅スペクトログラム','GLA / FGLA / AGLA位相推定','変換後音声']);story.append(KeepTogether([Diagram(labels,one),Paragraph('Conceptual diagram from the manuscript Mermaid flow' if english else '原稿のMermaid図を描画した概念図',styles['CellJP']),Spacer(1,10)]))
        else:story.append(Paragraph(prefix+inline(inside),styles['BodyJP']))
        prefix="";idx+=3;continue
    if kind in ['bullet_list_open','ordered_list_open']:
        listDepth+=1;listStack.append({'ordered':kind=='ordered_list_open','count':0})
    elif kind in ['bullet_list_close','ordered_list_close']:listDepth-=1;listStack.pop()
    elif kind=='list_item_open':
        listStack[-1]['count']+=1;prefix=(str(listStack[-1]['count'])+'. ') if listStack[-1]['ordered'] else ('• ' if english else '・ ')
    elif kind=='hr':story.append(Spacer(1,10))
    elif kind=='fence':
        # Keep source line breaks; long lines wrap without losing characters.
        code='<br/>'.join(html.escape(line).replace(' ','&#160;') for line in t['content'].splitlines());story.append(Paragraph(code,styles['CodeJP']))
    elif kind=='table_open':
        rows=[];row=[];idx+=1
        while tokens[idx]['type']!='table_close':
            q=tokens[idx]
            if q['type']=='tr_open':row=[]
            elif q['type']=='inline':row.append(q)
            elif q['type']=='tr_close':rows.append(row)
            idx+=1
        n=len(rows[0]);widths=[465/n]*n
        if n==2:widths=[130,335]
        rows=[[Paragraph(inline(cell,widths[j]-12),styles['CellJP']) for j,cell in enumerate(row)] for row in rows]
        table=Table(rows,colWidths=widths,repeatRows=1,hAlign='LEFT');table.setStyle(TableStyle([('GRID',(0,0),(-1,-1),.35,colors.HexColor('#aaa')),('BACKGROUND',(0,0),(-1,0),colors.HexColor('#f0f0f0')),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),6),('RIGHTPADDING',(0,0),(-1,-1),6),('TOPPADDING',(0,0),(-1,-1),6),('BOTTOMPADDING',(0,0),(-1,-1),6)]));story.extend([table,Spacer(1,12)])
    idx+=1
def page(canvas,doc):
    canvas.saveState();canvas.setFont('JP',8);canvas.setFillColor(colors.HexColor('#555'));canvas.drawString(48,815,'Tonal Morph — Theory and Technical Report v0.1.0 / 2026-12-12' if english else 'Tonal Morph — 理論・技術報告書 v0.1.0 / 2026-12-12');canvas.drawRightString(547,28,str(doc.page));canvas.restoreState()
out=root/f'Tonal_Morph_Theory_and_Technical_Report_{lang}.pdf'
pdf=SimpleDocTemplate(str(out),pagesize=A4,rightMargin=65,leftMargin=65,topMargin=48,bottomMargin=45,title='Tonal Morph Theory and Technical Report v0.1.0' if english else 'Tonal Morph 理論・技術報告書 v0.1.0',author='Wooly')
pdf.build(story,onFirstPage=page,onLaterPages=page)
tmp=tmp/lang;tmp.mkdir(exist_ok=True)
doc=fitz.open(out);print('PDF pages:',len(doc));
for i,p in enumerate(doc):p.get_pixmap(matrix=fitz.Matrix(.7,.7)).save(tmp/f'page-{i+1:02d}.png')
from PIL import Image,ImageOps,ImageDraw
for start in range(0,len(doc),12):
    sheet=Image.new('RGB',(4*310,3*460),'#cccccc');draw=ImageDraw.Draw(sheet)
    for j in range(start,min(start+12,len(doc))):
        im=Image.open(tmp/f'page-{j+1:02d}.png');im.thumbnail((300,430));x=(j-start)%4*310;y=(j-start)//4*460;sheet.paste(im,(x,y+20));draw.text((x+4,y+3),f'Page {j+1}',fill='black')
    sheet.save(tmp/f'contact-{start//12+1}.png')
text='\n'.join(p.get_text() for p in doc);(tmp/'extracted.txt').write_text(text,encoding='utf8')
assert 'Tonal Morph' in text and ('Appendix C' if english else '付録C') in text

