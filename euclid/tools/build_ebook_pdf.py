"""Paginated companion to build_ebook.py. Render the same text and SVG sources."""
from html import escape
import shutil
import subprocess
import re
import build_ebook_activities as activities
from pathlib import Path
from types import SimpleNamespace
from collections import OrderedDict
import fitz
from fontTools.ttLib import TTFont as FontFile
from itertools import groupby
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (BaseDocTemplate, Frame, PageTemplate, Flowable,
    KeepTogether, Table, TableStyle, Paragraph, Spacer, PageBreak, CondPageBreak)
from build_ebook import (TITLE,SUB,FAMILY,TEXTSOURCE,EDITORIAL,FONTCOPY_TEXT,LIC,GEOLIC,
                         section_title,front_name,groups,after_which,label_figure,notes)

W,H=A4
M=18*mm
WIDTH=W-2*M
PINE='#24483e'; DARK='#263b36'; SMOKE='#48635a'; RUST='#914d37'; LIGHT='#e0e4da'; GOLD='#b2905a'; PAPER='#f5f5ed'
def c(v):return colors.HexColor(v)
def esc(s):return escape(str(s),quote=True)
def sty(name,font,size,lead,color=DARK,**kw):
    return ParagraphStyle(name,fontName=font,fontSize=size,leading=lead,textColor=c(color),
                          spaceBefore=0,spaceAfter=0,splitLongWords=1,allowWidows=0,allowOrphans=0,**kw)
ST={
 'title':sty('title','H',36,47,PINE), 'sub':sty('sub','K',16,25,PINE),
 'small':sty('small','H',8.4,14,SMOKE), 'eyebrow':sty('eyebrow','H',9,14,RUST),
 'book':sty('book','H',27,36,PINE), 'subhead':sty('subhead','H',16,23,PINE),
 'prop':sty('prop','H',19,26,PINE), 'shead':sty('shead','H',12,18,PINE),
 'ko':sty('ko','K',10.15,15.8), 'gr':sty('gr','G',10.5,15.8),
 'en':sty('en','G',10,15.5), 'statement':sty('statement','K',12.4,19.3,PINE),
 'source':sty('source','H',8.1,12,SMOKE), 'toc':sty('toc','K',9,13,PINE),
 'tocnum':sty('tocnum','G',8.8,11,RUST),
 'foot':sty('foot','K',8.5,12,SMOKE)
}
def par(t,style='ko'):return Paragraph(t,ST[style])
CMAPS={}
def txt(t,style='ko'):
    face=ST[style].fontName
    if not CMAPS or all(ord(ch) in CMAPS[face] for ch in t):
        return par(esc(t),style)
    def which(ch):
        for key in [face,'U','K','G']:
            if ord(ch) in CMAPS[key]:
                return key
        return face
    parts=[]
    for name,entry in groupby(t,which):
        segment=esc(''.join(entry))
        parts.append(segment if name==face else '<font name="'+name+'">'+segment+'</font>')
    return par(''.join(parts),style)
def links(items):
    return par('　/　'.join('<a href="'+esc(url)+'" color="'+PINE+'"><u>'+esc(name)+'</u></a>' for name,url in items),'source')

class Target(Flowable):
    def __init__(self,name,title,depth,running=None):
        super().__init__();self.name=name;self.title=title;self.depth=depth;self.running=running
        self.width=0;self.height=0
    def draw(self):
        cv=self.canv
        pos=cv.absolutePosition(0,0)[1]
        cv.bookmarkHorizontalAbsolute(self.name,min(H,pos+9))
        cv.addOutlineEntry(self.title,self.name,level=self.depth,closed=(self.depth>0))
        if self.running is not None:cv._doctemplate.running=self.running

class Rule(Flowable):
    def __init__(self,width=None,color=LIGHT,weight=1):
        super().__init__();self.linewidth=width;self.color=color;self.weight=weight;self.height=3
    def wrap(self,availWidth,availHeight):
        self.width=self.linewidth or availWidth;return self.width,self.height
    def draw(self):
        self.canv.setLineWidth(self.weight);self.canv.setStrokeColor(c(self.color))
        self.canv.line(0,1,self.width,1)

class Figure(Flowable):
    def __init__(self,svg,meta,w=163,h=105,activity=False):
        super().__init__();self.svg=svg;self.meta=meta;self.width=w;self.height=h;self.activity=activity
    def draw(self):
        cv=self.canv; x,y=cv.absolutePosition(0,0)
        cv.setFillColor(c(PAPER));cv.roundRect(0,0,self.width,self.height,4,fill=1,stroke=0)
        cv._doctemplate.figures.append((cv.getPageNumber()-1,(x+2,H-y-self.height+2,x+self.width-2,H-y-2),self.svg,self.activity))

class Cover(Flowable):
    def __init__(self):
        super().__init__();self.width=WIDTH;self.height=345
    def draw(self):
        cv=self.canv; w=self.width;h=self.height
        cv.setFillColor(c(PINE));cv.roundRect(0,0,w,h,7,fill=1,stroke=0)
        cv.saveState()
        clip=cv.beginPath();clip.rect(0,0,w,h);cv.clipPath(clip,stroke=0)
        # A compass construction for an equilateral triangle lies over the panel.
        cv.setLineWidth(1.05);cv.setStrokeColor(c('#79a18b'))
        x,y,r=w*.73,h*.47,70
        cv.circle(x-r/2,y,r);cv.circle(x+r/2,y,r)
        cv.setStrokeColor(c('#cbb787'));cv.setLineWidth(1.6)
        p=cv.beginPath();p.moveTo(x-r/2,y);p.lineTo(x+r/2,y);p.lineTo(x,y+r*.8660254);p.close();cv.drawPath(p)
        cv.setLineWidth(.45);cv.setStrokeColor(c('#759488'));cv.line(x-r-66,y,x+r+66,y)
        cv.setFillColor(c('#efe7c8'))
        for xx,yy,letter,delta in [(x-r/2,y,'A',-10),(x+r/2,y,'B',5),(x,y+r*.8660254,'C',4)]:
            cv.circle(xx,yy,2.1,fill=1,stroke=0);cv.setFont('G',11);cv.drawString(xx+delta,yy+6,letter)
        cv.restoreState();cv.setFillColor(c('#e1cc9e'));cv.setFont('G',17);cv.drawString(28,h-44,'Στοιχεῖα')
        cv.setFillColor(colors.white);cv.setFont('H',34);cv.drawString(28,h-108,'유클리드');cv.drawString(28,h-151,'원론')
        cv.setStrokeColor(c('#c2a66b'));cv.setLineWidth(2);cv.line(28,88,77,88)
        cv.setFont('K',11.7);cv.setFillColor(c('#f0f3e9'));cv.drawString(28,61,SUB)
        cv.setFont('G',9);cv.drawString(28,29,'EUCLID  /  THE ELEMENTS')

class Doc(BaseDocTemplate):
    def __init__(self,path):
        super().__init__(str(path),pagesize=A4,leftMargin=M,rightMargin=M,topMargin=M,bottomMargin=M,
                         title='유클리드 원론 13권 대역 전자책',author='유클리드',
                         subject='그리스어와 한국어와 영어로 읽는 465개 명제',
                         pageCompression=1,allowSplitting=1)
        self.figures=[];self.running='대역 전자책'
        frame=Frame(M,M+3,WIDTH,H-2*M-6,id='body',leftPadding=0,rightPadding=0,topPadding=0,bottomPadding=0)
        self.addPageTemplates([PageTemplate(id='regular',frames=[frame],onPageEnd=self.furniture)])
    @staticmethod
    def furniture(cv,doc):
        if doc.page==1:return
        cv.saveState();cv.setStrokeColor(c(LIGHT));cv.setLineWidth(.55)
        cv.line(M,H-34,W-M,H-34);cv.line(M,38,W-M,38)
        cv.setFillColor(c(SMOKE));cv.setFont('K',8.2)
        cv.drawString(M,H-27,'유클리드 원론');cv.drawRightString(W-M,H-27,doc.running)
        cv.setFont('G',8);cv.drawString(M,25,'EUCLID   /   ELEMENTS')
        cv.setFont('H',8.5);cv.drawRightString(W-M,25,str(doc.page));cv.restoreState()

def block(title,body):
    return [Spacer(1,8),txt(title,'shead'),Spacer(1,2),txt(body),Spacer(1,4)]
def front_block(items,book,s):
    if not items:return []
    out=[CondPageBreak(97),Spacer(1,8),txt(section_title(s),'subhead'),Spacer(1,6)]
    for row in items:
        out.extend([CondPageBreak(84),Rule(),Spacer(1,5),txt(front_name(row),'shead'),Spacer(1,2),txt(row['ko'])])
        for lang in ('gr','en'):
            title='이 판의 영어 보충 번역' if lang=='en' and row.get('enSource')=='editorial' else FAMILY[lang]
            out.extend([Spacer(1,4),txt(title,'small'),txt(' '.join(row[lang]),lang)])
            if lang=='en' and row.get('enSupplement'):
                out.extend([txt('이 판의 영어 보충 번역','small'),txt(row['enSupplement'],lang)])
        out.extend([Spacer(1,2),links(notes(row)),Spacer(1,8)])
    return out
def prop_signal(book,row):
    n=row['id'].split('.')[1]
    return f'{book["roman"]}.{n}  {row["title"]}'
def active_row(book,row):
    n=row['id'].split('.')[1]
    fg=row['diagrams'][0]
    statement=[txt('명제','eyebrow'),Spacer(1,3),txt(row['ko'][0],'statement')]
    wide=fg['meta'].get('caseCount',1)>1 or fg['svg'].count('<text')>18 or len(fg['svg'])>7600
    if wide:
        lead=Table([[statement],[Figure(fg['svg'],fg['meta'],330,196)]],colWidths=[WIDTH],hAlign='LEFT')
    else:
        lead=Table([[statement,Figure(fg['svg'],fg['meta'],210,125)]],colWidths=[WIDTH-223,223],hAlign='LEFT')
    lead.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'MIDDLE'),('LEFTPADDING',(0,0),(-1,-1),0),
                              ('RIGHTPADDING',(0,0),(0,0),10),('LEFTPADDING',(1,0),(1,0),9),
                              ('RIGHTPADDING',(1,0),(1,0),0),('ALIGN',(0,1),(0,-1),'CENTER'),('TOPPADDING',(0,0),(-1,-1),3),
                              ('BOTTOMPADDING',(0,0),(-1,-1),3)]))
    running=f'제{book["book"]}권 명제 {n}'
    title=prop_signal(book,row)
    source_links=notes(row)
    if row['id']==book['activity']['id']:
        source_links.append(('수업 활동', '#'+activities.anchor(row['id'])))
    intro=[Target('p'+row['id'],title,1,running),Rule(color=PINE,weight=1.25),Spacer(1,7),
           txt(running,'eyebrow'),Spacer(1,3),txt(row['title'],'prop'),Spacer(1,4),lead,
           Spacer(1,2),links(source_links),Spacer(1,9)]
    if fg['meta'].get('labelNote'):
        intro.extend([txt(fg['meta']['labelNote'],'foot'),Spacer(1,3)])
    out=[KeepTogether(intro)]
    for lang in ('ko','gr','en'):
        words=row[lang][1:] if lang=='ko' else row[lang]
        if not words:continue
        out.extend([CondPageBreak(55),Spacer(1,6),txt(FAMILY[lang],'shead'),Spacer(1,3)])
        for ix,word in enumerate(words,1 if lang=='ko' else 0):
            if lang=='ko':
                for i,fig in enumerate(row['diagrams'][1:],1):
                    if fig['firstAt']==ix:
                        out+= [KeepTogether([Spacer(1,4),txt(label_figure(i,fig),'small'),Figure(fig['svg'],fig['meta'],247,132),
                                             links([('보조정리 도형 출처',fig['meta']['source'])])])]
            out.extend([txt(word,lang),Spacer(1,3)])
    out.extend([Spacer(1,15)])
    return out
def index_table(book):
    rows=book['rows']; half=(len(rows)+1)//2; data=[]
    for i in range(half):
        def cell(r):
            if not r:return ''
            return par('<a href="#p'+r['id']+'">'+esc(prop_signal(book,r))+'</a>','toc')
        data.append([cell(rows[i]),cell(rows[i+half]) if i+half<len(rows) else ''])
    tab=Table(data,colWidths=[WIDTH/2,WIDTH/2],hAlign='LEFT')
    tab.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),0),
                             ('RIGHTPADDING',(0,0),(-1,-1),9),('TOPPADDING',(0,0),(-1,-1),1.2),
                             ('BOTTOMPADDING',(0,0),(-1,-1),1.2)]))
    return tab

def activity_appendix(books):
    out=[PageBreak(),Target('activities',activities.TITLE,0,activities.TITLE),
         txt('수업용 부록','eyebrow'),Spacer(1,6),txt(activities.TITLE,'book'),
         Spacer(1,8),txt(activities.INTRO),Spacer(1,5),txt(activities.CREDIT,'foot'),
         Spacer(1,14),Rule(color=PINE,weight=1.3),Spacer(1,8)]
    for book in books:
        lab=book['activity']
        ref=activities.referenced_title(book)
        out.extend([links([(ref+'　'+lab['title'],'#'+activities.anchor(lab['id']))]),Spacer(1,6)])
    for book in books:
        lab=book['activity']; key=lab['id']; example=lab['example']
        ref=activities.referenced_title(book); extra,solution,criterion=activities.PRACTICE[key]
        out.extend([PageBreak(),Target(activities.anchor(key),'탐구 '+ref+'  '+lab['title'],1,activities.TITLE+' / '+ref),
                    txt('수업용 탐구 활동 / '+ref,'eyebrow'),Spacer(1,4),txt(lab['title'],'prop'),
                    Spacer(1,3),links([(ref+' 본문과 증명','#p'+key),('활동 차례','#activities')]),
                    Spacer(1,10),Rule(color=PINE,weight=1.15),Spacer(1,6),txt(lab['question'],'statement'),
                    Spacer(1,5),txt(lab['instruction']),Spacer(1,3),txt('기본 설정  '+lab['settings'],'foot')])
        metrics=[]
        for fact in example['facts']:
            metrics.extend([txt(str(fact['label']),'small'),txt(str(fact['value']),'shead'),Spacer(1,4)])
        geometry=Figure(example['svg'],None,w=297,h=157,activity=True)
        table=Table([[geometry,metrics]],colWidths=[310,WIDTH-310],hAlign='LEFT')
        table.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'MIDDLE'),('LEFTPADDING',(0,0),(0,0),0),
                                   ('LEFTPADDING',(1,0),(1,0),5),('RIGHTPADDING',(0,0),(-1,-1),0),
                                   ('TOPPADDING',(0,0),(-1,-1),1),('BOTTOMPADDING',(0,0),(-1,-1),1)]))
        out.extend([Spacer(1,4),table,Spacer(1,2),txt(example['description'],'foot'),Spacer(1,4),
                    txt(lab['explanation']),Spacer(1,8),txt('도전 문제','shead'),txt(lab['challenge']),
                    Spacer(1,4),txt('내 예상과 근거','small'),Spacer(1,9),Rule(),Spacer(1,4),
                    txt('도전 문제 풀이','small'),txt(lab['answer'],'ko'),Spacer(1,8),txt('다른 조건에 적용하기','shead'),
                    txt(extra),Spacer(1,3),txt('풀이 예시','small'),txt(solution),Spacer(1,8),
                    Rule(80,GOLD),Spacer(1,4),txt('교사 관찰 기준','small'),txt(criterion,'foot')])
    return out

def write_pdf(path,cache,books,front,assets):
    for k,v in assets.items():
        pdfmetrics.registerFont(TTFont(k,str(v[0])))
        with FontFile(v[0]) as f:
            CMAPS[k]=set(f.getBestCmap())
    raw=cache/'unillustrated.pdf';doc=Doc(raw);out=[]
    out.extend([Target('cover',TITLE,0,'대역 전자책'),Spacer(1,53),Cover(),Spacer(1,25),
                txt('그리스어 원문  /  한국어 번역  /  영어 번역','eyebrow'),Spacer(1,9),
                txt('원론 13권의 465개 명제를 도형과 함께 읽는다. 증명에 앞서 제시되는 정의와 공준을 원래의 자리에서 확인하고 책 뒤의 수업 활동 13개로 탐구를 이어갈 수 있다.','sub'),
                Spacer(1,28),Rule(86,GOLD,2),Spacer(1,9),txt('하이베르크 교정본과 히스 영어 번역을 바탕으로 한 학습용 대역판','small')])
    out.extend([PageBreak(),Target('toc','전체 차례',0,'전체 차례'),txt('CONTENTS','eyebrow'),txt('전체 차례','book'),
                txt('명제 이름을 누르면 해당 증명으로 이동한다. PDF의 책갈피에서도 권과 명제를 찾을 수 있다.'),Spacer(1,8),
                links([('판본과 편집 원칙','#sources'),('교실 탐구 활동 차례','#activities')]),Spacer(1,10)])
    for book in books:
        label=f'제{book["book"]}권 {book["title"]}'
        out.extend([CondPageBreak(53),par('<a href="#b'+str(book['book'])+'">'+esc(label)+'</a>','shead'),
                    Spacer(1,4),index_table(book),Spacer(1,8)])
    out.extend([PageBreak(),Target('sources','판본과 편집 원칙',0,'판본과 편집 원칙'),txt('EDITION','eyebrow'),
                txt('판본과 편집 원칙','book')])
    for name,txtval,url in TEXTSOURCE:
        out.extend(block(name,txtval));out.extend([links([('자료 확인',url)]),Spacer(1,3)])
    out.extend([CondPageBreak(62),txt('읽기 안내','subhead'),Spacer(1,5)])
    for t in EDITORIAL:out.extend([txt(t),Spacer(1,5)])
    out.extend([links([('본문 이용 조건',LIC),('도형 이용 조건',GEOLIC)]),
                Spacer(1,8),txt('내장 글꼴은 Noto CJK와 DejaVu Serif다. 글꼴 이용 조건 전문은 이 PDF의 첨부파일에 담았다.','foot')])
    fgroups=groups(front)
    for book in books:
        b=book['book'];label=f'제{b}권 {book["title"]}'
        out.extend([PageBreak(),Target('b'+str(b),label,0,label),txt('BOOK '+book['roman'],'eyebrow'),
                    Spacer(1,4),txt(label,'book'),Spacer(1,5),txt(book['description'],'sub'),
                    Spacer(1,8),Rule(color=PINE,weight=1.4),Spacer(1,7)])
        for s in ('def','def_1','post','comm_not'):
            out.extend(front_block(fgroups.get((b,s),[]),b,s))
        for i,row in enumerate(book['rows'],1):
            sec=after_which(b,i)
            if sec:out.extend(front_block(fgroups.get((b,sec),[]),b,sec))
            out.extend(active_row(book,row))
    out.extend(activity_appendix(books))
    doc.build(out)
    result=fitz.open(raw)
    figures=doc.figures
    for i,(page_idx,rect,svg,is_activity) in enumerate(figures):
        if is_activity and shutil.which('inkscape'):
            # The models contain Korean SVG labels. Convert with the system CJK
            # fonts to vector outlines so every PDF viewer draws the same glyphs.
            vector_path=cache/f'activity-vector-{i}.pdf'
            source=svg.replace('font-family="sans-serif"','font-family="Noto Sans CJK KR, sans-serif"')
            subprocess.run(['inkscape','--pipe','--export-type=pdf','--export-text-to-path',
                            '--export-filename='+str(vector_path.resolve())],
                           input=source.encode(),check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
            vector=fitz.open(vector_path)
        else:
            with fitz.open('svg',svg.encode()) as drawing:
                vector=fitz.open('pdf',drawing.convert_to_pdf())
        with vector:
            result[page_idx].show_pdf_page(fitz.Rect(rect),vector,0,keep_proportion=True)
    result.embfile_add('FONT-LICENSES.txt',FONTCOPY_TEXT.encode('utf-8'),desc='Font licenses')
    if path.exists():path.unlink()
    result.save(path,garbage=4,deflate=True)
    print('PDF:',len(result),'pages;',len(figures),'vector figures;',len(result.get_toc()),'bookmarks',flush=True)
    result.close()
