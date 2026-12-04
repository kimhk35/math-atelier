#!/usr/bin/env python3
"""Build matching single-file HTML and searchable PDF editions of Euclid.

Run: python3 tools/build_ebook.py --out ./ebooks
Requires Node.js, fontTools, reportlab, PyMuPDF, and Noto CJK/DejaVu on Linux.
All edition text and diagrams are read only from the packaged dist directory.
"""
import argparse
from collections import defaultdict
from functools import partial
from html import escape
from pathlib import Path
import json
import logging
import re
import subprocess
import tempfile

from build_ebook_fonts import font_assets
import build_ebook_activities as activities

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / 'dist'
REV = 'cc8a039fd0cecbf2d03738b8bf013f0335595303'
SOURCE = ('https://github.com/PerseusDL/canonical-greekLit/blob/'+REV+
          '/data/tlg1799/tlg001/tlg1799.tlg001.perseus-')
CLAY = 'https://www.claymath.org/library/historical/euclid/files/elem.'
LIC = 'https://creativecommons.org/licenses/by-sa/4.0/'
GEOLIC = 'https://creativecommons.org/licenses/by/4.0/'
TEXTSOURCE = [
    ('그리스어 원문', '유클리드 저. 요한 루드비히 하이베르크가 교정한 Euclidis Elementa. 라이프치히의 토이브너가 1883년부터 1888년까지 발행한 판본이다. 전자 전사는 터프츠 대학교의 Perseus Digital Library가 제공한다.', SOURCE+'grc2.xml'),
    ('영어 번역', '토머스 리틀 히스가 하이베르크 판본에서 영어로 옮긴 The Thirteen Books of Euclid’s Elements. 1908년 케임브리지 대학교 출판부 판본을 바탕으로 한 Perseus Digital Library의 전사다.',SOURCE+'eng2.xml'),
    ('한국어 번역', '히스의 영어 번역을 바탕으로 AI의 도움을 받아 이 판을 위해 새로 작성한 학습용 한국어 번역이다. 증명에 쓰인 글자와 추론 순서를 살리고 일부 문장은 현대 기호로 풀었다. 한국어 번역과 전사 가공 자료는 CC BY-SA 4.0으로 제공한다.',LIC),
    ('도형', 'İbrahim Sağıroğlu의 Elements 도형 자료를 바탕으로 선과 면을 다시 그리고 히스의 기호에 맞춰 조정했다. 평면도형과 길이 모형과 입체의 평면 투영을 사용한다. 도형의 색은 독서를 돕기 위한 편집 표시다. 원작과 이 판의 도형은 CC BY 4.0이다.', 'https://github.com/ibrahimsag/elements-data/tree/81580bef6ef5899f1af7494deb8b82e6a460eb6b'),
    ('전자 전사', '그리스어와 영어 본문 전사의 제공처는 Perseus Digital Library다. 두 전자 전사와 이 판의 편집 본문은 CC BY-SA 4.0이다. 원자료 저장소 버전은 cc8a039fd0cecbf2d03738b8bf013f0335595303이다.', 'https://www.perseus.tufts.edu/'),
    ('필사본과 대조', '클레이 수학연구소의 색인에서 명제별 그리스어와 영어를 확인하고 보들리언 도서관 필사본의 해당 면을 찾을 수 있다.', 'https://www.claymath.org/library/historical/euclid/index.html'),
]
EDITORIAL = [
    '명제와 증명에는 그 명제에 딸린 보조정리와 따름정리도 들어 있다. 증명에서 인용된 앞선 명제의 표지는 영어 본문에 남겼다. 초기 정의와 공준과 공통개념도 해당 권에 실었다. 히스의 별도 비평 주석과 인쇄본의 머리말은 이 판의 수록 범위에서 제외했다.',
    '한국어는 각 영어 문단의 차례를 따른다. 그리스어는 고유의 문단 구분을 유지한다. 따라서 문단의 수가 두 판본에서 다를 수 있다. ⟦ ⟧는 교정자가 삭제 대상으로 표시한 구절이고 ⟨ ⟩는 보충한 구절이다.',
    '하이베르크 전사에서 한데 묶인 I.29와 I.30 및 II.6과 II.7 및 X.5와 X.6 및 XII.6과 XII.7의 경계를 본문의 명제 문장에 따라 나누었다. XIII.5 서두에 들어 있던 XIII.4의 증명 두 문단은 XIII.4와 합쳤다. 히스 전사 X.42의 두 번째 표제로 들어 있던 명제 문장을 되살렸다.',
    'V.22와 IX.10과 XI.4와 XI.33의 영어 보충 기호 다섯 곳과 V권 정의 10의 보충 기호 한 곳을 정리했다. 문자 lt와 gt로 잘못 전사된 부분을 꺾쇠로 표시했다. XIII.16에서 영어 전사에 빠진 선분 이름 두 곳은 그리스어 본문의 Α#Χ에 따라 ⟨A′W⟩로 보충했다.',
    'I권 공통개념은 그리스어 자료에서 아홉 자리를 차지한다. 일반적으로 쓰는 다섯 공통개념은 전사 순서 1과 2와 3과 7과 8이다. 영어 본문이 비어 있는 그리스어 전승 항목은 이 판에서 옮긴 보충 영어임을 밝혔다. VI권 정의 2는 히스의 지시문과 이 판의 보충 번역을 함께 실었다.'
]
TITLE='유클리드 원론'
SUB='그리스어 원문과 한국어 번역과 영어 번역'
ROMANS=('I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII')
FAMILY={'ko':'한국어 번역','gr':'그리스어 원문','en':'영어 번역'}
ORDER=['ko','gr','en']
FONTCOPY=('fonts-noto-cjk','fonts-dejavu-core')
FONTCOPY_TEXT='\n\n'.join((Path('/usr/share/doc') / f / 'copyright').read_text() for f in FONTCOPY)
FONTCOPY_LINK='https://github.com/notofonts/noto-cjk'
OUTPUT='Euclid_Elements_Trilingual'

def safe(s): return escape(str(s),quote=True)
def gid(key): return 'p-'+key.replace('.','-')
def fsid(key): return 'f-'+key.replace('.','-').replace('_','-')
def source_url(lang,lines):
    return SOURCE+('eng2' if lang=='en' else 'grc2')+'.xml#L'+str(lines[0])+'-L'+str(lines[1])
def front_name(row):
    s=row['section'];n=row['number']
    if s=='comm_not':
        if n in (1,2,3):return f'공통개념 {n}'
        if n in (7,8):return f'공통개념 {n-3} 〔그리스어 전사 {n}〕'
        return f'공통개념 전승 항목 {n}'
    if s=='post':return f'공준 {n}'
    if s.startswith('def_'):return f'제{s[-1]}정의군의 정의 {n}'
    return f'정의 {n}'
def groups(rows):
    result=defaultdict(list)
    for r in rows:result[(r['book'],r['section'])].append(r)
    return result
def foundations():
    src=(BASE/'foundations.js').read_text()
    return json.loads(src.split('globalThis.EUCLID_FOUNDATIONS =',1)[1].strip().removesuffix(';'))
def notes(row):
    v=[(FAMILY['gr']+' 출처',source_url('gr',row['grLines']))]
    if row.get('enLines'):v.append((FAMILY['en']+' 출처',source_url('en',row['enLines'])))
    if 'diagrams' in row:
        v += [('판본 대조',CLAY+row['id']+'.html'),('도형 출처',row['diagrams'][0]['meta']['source'])]
    return v
def label_figure(i,fig):
    if i==0:return fig['meta']['kindLabel']
    code=fig['key'].split('-')[-1].removeprefix('lem')
    return '보조정리 도형'+(' '+code if code else '')
def local_links(items):
    return ' <span class="sep">/</span> '.join('<a href="'+safe(url)+'">'+safe(name)+'</a>' for name,url in items)
def font_css(assets):
    return ''.join('@font-face{font-family:E'+k+';src:url(data:font/woff;base64,'+v[1]+') format("woff");font-display:swap;}' for k,v in assets.items())
def section_title(s):
    if s.startswith('def_'):return '제'+s[-1]+'정의군'
    return {'def':'정의','post':'공준','comm_not':'공통개념'}[s]
def after_which(b,n):
    return 'def_2' if (b,n)==(10,48) else 'def_3' if (b,n)==(10,85) else None
def html_foundation(r):
    parts=['<article class="foundation" id="'+fsid(r['id'])+'"><h4>'+safe(front_name(r))+'</h4>']
    for lang in ORDER:
        words=r['ko'] if lang=='ko' else ' '.join(r[lang])
        label='이 판의 영어 보충 번역' if lang=='en' and r.get('enSource')=='editorial' else FAMILY[lang]
        parts+=['<div class="foundation-lang language '+lang+'"><b>'+label+'</b><p lang="'+('grc' if lang=='gr' else lang)+'">'+safe(words)+'</p>']
        if lang=='en' and r.get('enSupplement'):parts+=['<b>이 판의 영어 보충 번역</b><p lang="en">'+safe(r['enSupplement'])+'</p>']
        parts+=['</div>']
    return ''.join(parts)+'<p class="sources">'+local_links(notes(r))+'</p></article>'
def html_prop(book,r):
    n=int(r['id'].split('.')[1]); rs=book['roman']
    parts=[f'<article class="proposition" id="{gid(r["id"])}"><div class="eyebrow">제{book["book"]}권 명제 {n}</div><h3>{safe(r["title"])}</h3>']
    parts+=['<div class="lead"><div class="statement language ko"><b>명제</b><p>'+safe(r['ko'][0])+'</p></div>']
    d=r['diagrams'][0]
    parts+=['<figure>'+d['svg']+'<figcaption>'+safe(label_figure(0,d))+'</figcaption></figure></div>']
    if d['meta'].get('labelNote'):parts+=['<p class="subline">'+safe(d['meta']['labelNote'])+'</p>']
    sources = notes(r)
    if r['id']==book['activity']['id']:
        sources.append(('수업 활동', '#'+activities.anchor(r['id'])))
    parts+=['<p class="sources">'+local_links(sources)+'</p>']
    for lang in ORDER:
        words=r[lang]
        parts+=['<section class="language '+lang+'"><h4>'+FAMILY[lang]+'</h4>']
        if lang!='ko':parts+=['<p class="foreign-statement" lang="'+('grc' if lang=='gr' else lang)+'">'+safe(words[0])+'</p>']
        for ix,w in enumerate(words[1:],1):
            if lang=='ko':
                for i,fig in enumerate(r['diagrams'][1:],1):
                    if fig['firstAt']==ix:
                        parts+=['<figure class="lemma">'+fig['svg']+'<figcaption>'+safe(label_figure(i,fig))+' / '+local_links([('도형 출처',fig['meta']['source'])])+'</figcaption></figure>']
            parts+=['<p lang="'+('grc' if lang=='gr' else lang)+'">'+safe(w)+'</p>']
        parts+=['</section>']
    return ''.join(parts)+'</article>'
CSS = """
:root{--ink:#243834;--faint:#486057;--pine:#234d43;--rust:#954b33;--paper:#fbfaf5;--line:#d5d7c9}
*{box-sizing:border-box}html{scroll-behavior:auto}body{margin:0;background:var(--paper);color:var(--ink);font-family:EK,EG,EU,serif;line-height:1.82;font-size:1.06rem;overflow-wrap:break-word}
a{color:var(--pine);text-underline-offset:3px}a:focus-visible,select:focus-visible{outline:3px solid #c56337;outline-offset:3px}
.shell{max-width:1040px;margin:auto;padding:0 5vw}.bar{position:sticky;top:0;z-index:3;background:#f6f6eff5;border-bottom:1px solid var(--line);font:0.93rem EH,system-ui;color:var(--pine)}
.bar .shell{min-height:48px;display:flex;gap:17px;align-items:center;flex-wrap:wrap;padding-block:6px}.bar a{text-decoration:none}.bar select{font:inherit;color:inherit;background:#fff;border:1px solid #bfc8ba;border-radius:5px;padding:5px 8px}.bar label{margin-left:auto}.cover{padding:8vh 0 7vh;border-bottom:2px solid var(--pine)}h1,h2,h3,h4,b,.eyebrow{font-family:EH,EK,sans-serif}
.eyebrow,.sources,.subline,figcaption{font-size:.83rem;color:var(--faint)}.eyebrow{letter-spacing:.04em;color:var(--rust)}h1{font-size:clamp(2.8rem,9vw,6.1rem);letter-spacing:-.06em;line-height:1.15;margin:.2em 0 .1em}h2{font-size:clamp(1.8rem,5vw,3rem);line-height:1.32;letter-spacing:-.04em}h3{font-size:clamp(1.65rem,4vw,2.65rem);line-height:1.36;letter-spacing:-.04em;margin:.15em 0 .72em}.cover .greek{font:italic 2.1rem EG,serif;color:var(--rust);margin:0}.cover .deck{font:1.22rem EH,EK,serif}.cover .rule{height:3px;width:74px;background:var(--rust);margin:1.5rem 0}.cover p{max-width:50ch}
.book,.edition,.toc{margin:4rem 0;scroll-margin:5rem}.toc ul{list-style:none;margin:0;padding:0;columns:2;column-gap:2rem}.toc li{break-inside:avoid;padding:.2em 0}.toc a{text-decoration:none}.toc a:hover{text-decoration:underline}.toc .roman{display:inline-block;min-width:3.5em;color:var(--rust);font-family:EG}.toc .tocbook{padding:1.1rem 0;border-bottom:1px solid var(--line)}.toc h4{margin:.25rem 0 .65rem}.proposition,.foundation{border-top:1px solid var(--line);padding:2.7rem 0;scroll-margin-top:4.5rem}.proposition .lead{display:grid;grid-template-columns:1.1fr 1fr;gap:1.3rem;align-items:center}.statement{padding:1rem 1.3rem;border-left:3px solid var(--rust);background:#eeefe7}.statement b{font-size:.9rem;color:var(--rust)}.statement p{font-size:1.2rem;margin:.22em 0 .12em}
figure{margin:0;background:#f4f4eb;padding:.75rem;border:1px solid #e2e3d8;border-radius:5px;text-align:center}figure svg{width:100%;height:auto;max-height:240px;display:block}figcaption{font-size:.8rem}.sources{margin:.8rem 0 1.6rem;line-height:1.65}.sources .sep{color:#919c8a;padding:0 .35em}.language p{margin:.6rem 0}.language h4,.foundation h4,.edition h3{font-size:1.2rem;color:var(--pine);margin:1.6em 0 .4em}.language.gr p,.language.en p{font-family:EG,EU,EK,serif}.language.gr p{line-height:1.7}.foreign-statement{font-weight:normal;border-left:2px solid var(--pine);padding-left:1em}.lemma{max-width:520px;margin:1em 0}
.bookheader{border-top:4px solid var(--pine);padding-top:1em}.bookheader h2{margin:.3rem 0}.foundation{padding:1rem 0}.foundation h4{color:var(--rust);margin:.7rem 0}.foundation-lang b{color:var(--faint);font-size:.83em}.foundation-lang p{margin:.11rem 0 .55rem}.edition .entry{margin:1.3rem 0}.edition .entry strong{font-family:EH}.edition details pre{white-space:pre-wrap;word-break:break-word}.edition details summary{cursor:pointer}body[data-filter=ko] .language:not(.ko),body[data-filter=gr] .language:not(.gr),body[data-filter=en] .language:not(.en){display:none}
@media(max-width:680px){.toc ul{columns:1}.proposition .lead{display:flex;flex-direction:column;align-items:stretch}.bar .shell{gap:.65rem}.bar label{margin-left:0}.cover{padding:2.5rem 0}.shell{padding-inline:6vw}.proposition{padding:2rem 0}figure svg{max-height:200px}.bar label span{position:absolute;clip-path:inset(50%)}}@media print{@page{size:A4;margin:17mm}.bar{display:none}.shell{max-width:none;padding:0}.cover,.toc,.edition{break-after:page}.book{break-before:page}.sources,.eyebrow{font-size:8pt}body{background:#fff;color:#141918;font-size:10pt;line-height:1.45}.proposition{padding:1.2rem 0}.language p{margin:.3rem 0}.lead,figure,h2,h3,h4{break-inside:avoid}.language[hidden],body[data-filter] .language{display:block!important}.toc ul{columns:2}}
"""
def write_html(path,books,front,assets):
    parts=['<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+TITLE+' — 대역 전자책</title><style>'+font_css(assets)+CSS+activities.css(BASE)+'</style><body><nav class="bar" aria-label="전자책 탐색"><div class="shell"><a href="#toc">전체 차례</a><a href="#edition">판본과 출처</a><a href="#activities">수업 활동</a><select aria-label="권 바로 가기" id="jump"><option value="">권 바로 가기</option>']
    parts += ['<option value="b'+str(b['book'])+'">제'+str(b['book'])+'권 '+safe(b['title'])+'</option>' for b in books]
    parts+=['</select><label><span>읽을 언어 </span><select id="langs"><option value="">세 언어 모두</option><option value="ko">한국어</option><option value="gr">그리스어</option><option value="en">영어</option></select></label></div></nav><main class="shell">']
    parts+=['<header class="cover"><p class="greek" lang="grc">Στοιχεῖα</p><h1>'+TITLE+'</h1><div class="rule"></div><p class="deck">'+SUB+'</p><p>명제 465개의 증명을 도형과 함께 읽고 부록의 수업 활동 13개에서 직접 확인한다.</p></header><section class="toc" id="toc"><div class="eyebrow">CONTENTS</div><h2>전체 차례</h2><p><a href="#edition">판본과 편집 원칙</a>　/　<a href="#activities">교실 탐구 활동 차례</a></p>']
    fgroups=groups(front)
    for book in books:
        b=book['book']; rn=book['roman']
        parts+=['<div class="tocbook"><h4><a href="#b'+str(b)+'">제'+str(b)+'권 '+safe(book['title'])+'</a></h4><ul>']
        parts+=['<li><a href="#'+gid(r['id'])+'"><span class="roman">'+rn+'.'+r['id'].split('.')[1]+'</span>'+safe(r['title'])+'</a></li>' for r in book['rows']]
        parts+=['</ul></div>']
    parts+=['</section><section class="edition" id="edition"><div class="eyebrow">EDITION</div><h2>판본과 편집 원칙</h2>']
    for name,txt,url in TEXTSOURCE:
        parts+=['<div class="entry"><h3>'+name+'</h3><p>'+safe(txt)+'</p><a href="'+safe(url)+'">자료 확인</a></div>']
    parts+=['<h3>읽기 안내</h3>']+['<p>'+safe(t)+'</p>' for t in EDITORIAL]
    parts+=['<p>'+local_links([('전사 및 번역 이용 조건',LIC),('도형 이용 조건',GEOLIC),('글꼴 정보',FONTCOPY_LINK)])+'</p><details><summary>내장 글꼴 이용 조건</summary><pre>'+safe(FONTCOPY_TEXT)+'</pre></details></section>']
    def fblock(b,s):
        values=fgroups.get((b,s),[])
        if not values:return ''
        return '<section><h3>'+section_title(s)+'</h3>'+''.join(html_foundation(r) for r in values)+'</section>'
    for book in books:
        b=book['book']
        parts+=['<section class="book" id="b'+str(b)+'"><header class="bookheader"><div class="eyebrow">BOOK '+book['roman']+'</div><h2>제'+str(b)+'권 '+safe(book['title'])+'</h2><p>'+safe(book['description'])+'</p></header>']
        parts += [fblock(b,s) for s in ('def','def_1','post','comm_not')]
        for i,row in enumerate(book['rows'],1):
            sec=after_which(b,i)
            if sec:parts.append(fblock(b,sec))
            parts.append(html_prop(book,row))
        parts.append('</section>')
    parts.append(activities.html(books))
    parts.append(activities.scripts(BASE))
    parts+=['</main><script>document.querySelector("#jump").addEventListener("change",function(){if(this.value)location.hash=this.value;this.value="";});document.querySelector("#langs").addEventListener("change",function(){document.body.dataset.filter=this.value;});</script></body></html>']
    path.write_text('\n'.join(parts),encoding='utf-8')

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--out',type=Path,default=Path('ebooks'))
    ap.add_argument('--cache',type=Path)
    ap.add_argument('--books',type=int,nargs='*',help='Select books for a local proof copy')
    ap.add_argument('--html-only',action='store_true')
    args=ap.parse_args()
    args.out.mkdir(exist_ok=True,parents=True)
    with tempfile.TemporaryDirectory() as td:
        cache=args.cache or Path(td);cache.mkdir(parents=True,exist_ok=True)
        books=json.loads(subprocess.check_output(['node',str(ROOT/'tools/build_ebook_data.cjs'),*map(str,args.books or [])]))
        front=foundations()
        if not args.books:assert sum(len(b['rows']) for b in books)==465 and len(front)==146
        else:front=[r for r in front if r['book'] in args.books]
        texts=json.dumps([books,front,TEXTSOURCE,EDITORIAL,TITLE,SUB,FAMILY,activities.PRACTICE,activities.INTRO,activities.CREDIT],ensure_ascii=False)
        texts+=Path(__file__).read_text()+Path(__file__).with_name('build_ebook_pdf.py').read_text()+Path(activities.__file__).read_text()
        logging.getLogger('fontTools').setLevel(logging.ERROR)
        assets=font_assets(cache,texts)
        write_html(args.out/(OUTPUT+'.html'),books,front,assets)
        if not args.html_only:
            from build_ebook_pdf import write_pdf
            write_pdf(args.out/(OUTPUT+'.pdf'),cache,books,front,assets)
        print('Created',args.out.resolve(),flush=True)

if __name__=='__main__':
    main()
