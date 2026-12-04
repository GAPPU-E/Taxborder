"""Compact the public inputs staged in a directory for the static application."""
import argparse
from collections import defaultdict
from datetime import datetime
from pathlib import Path
import json
import re

import openpyxl

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('inputs', type=Path)
parser.add_argument('--output', type=Path, default=Path('docs/data'))
args = parser.parse_args()
raw, out = args.inputs, args.output
out.mkdir(parents=True, exist_ok=True)

def read(name):
    return json.loads((raw / f'{name}.json').read_text(encoding='utf-8'))

def write(name, data):
    (out / f'{name}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')

def code(value):
    return str(value or '').strip().replace('.', '')

def date(value):
    return value.date().isoformat() if isinstance(value, datetime) else str(value or '').strip()

def iso_br(value):
    return datetime.strptime(value, '%d/%m/%Y').date().isoformat()

names = {r['text']: r['id'] for r in read('countries')['data'][0]}
labels = {i: n for n, i in names.items()}
markets = dict(zip(
    '160 249 063 023 361 573 493 245 386 158 399 676 190 741 275 149 628'.split(),
    'CN US AR DE IN NL MX ES IT CL JP RU KR SG FR CA GB'.split()))
short = {'573':'Países Baixos', '190':'Coreia do Sul'}
portfolio = set()
all_stats = defaultdict(lambda: defaultdict(lambda: [0, 0, 0, 0]))
coffee = defaultdict(lambda: defaultdict(lambda: [0, 0, 0, 0]))
for idx, flow in enumerate(['export','import']):
    for end in ['2025','2026']:
        for group in ['world','country','coffee']:
            for row in read(f'comex/{group}-{end}-{flow}'):
                market = names[row['country']] if group != 'world' else 'world'
                period = row['year']+'-'+row['monthNumber']
                bucket = coffee[row['coNcm']][period] if group == 'coffee' else all_stats[market][period]
                bucket[idx] += int(row['metricFOB'])
                bucket[idx+2] += int(row['metricKG'])

assert len(all_stats['world']) == 130
assert sum(len(k)==7 and k.startswith('2025') for k in all_stats['world']) == 12
score = lambda market: sum(sum(v[:2]) for p,v in all_stats[market].items() if p.startswith('2025'))
rank = sorted((m for m in all_stats if m != 'world'), key=score, reverse=True)[:10]
assert set(rank) <= set(markets), rank
assert len(rank) == 10
for period, world in all_stats['world'].items():
    assert world == [sum(rows.get(period, [0]*4)[col] for m,rows in all_stats.items() if m != 'world') for col in range(4)], period

ncm = read('ncm')
catalog = [[code(r['Codigo']),r['Descricao'],iso_br(r['Data_Inicio']),iso_br(r['Data_Fim']),
            ' '.join([r['Tipo_Ato_Ini'],r['Numero_Ato_Ini']+'/'+r['Ano_Ato_Ini']]).strip(' /')]
           for r in ncm['Nomenclaturas'] if re.fullmatch(r'\d{2,8}', code(r['Codigo']))]
assert len([r for r in catalog if len(r[0])==8]) > 9000
write('catalog', catalog)
desc = {}
heading_desc = {}
for market in ['world', *rank, *(m for m in markets if m not in rank and (raw/f'comex/products-{m}-export.json').exists())]:
    products = defaultdict(lambda:[0,0,0,0])
    histories = defaultdict(lambda:defaultdict(lambda:[0,0,0,0]))
    for idx, flow in enumerate(['export','import']):
        current = read(f'comex/products-{market}-{flow}')
        for row in current:
            k = row['coNcm']
            desc[k] = row['ncm']
            products[k][idx] = int(row['metricFOB'])
            products[k][idx+2] = int(row['metricKG'])
        assert sum(r[idx] for r in products.values()) == sum(r[idx] for p,r in all_stats[market].items() if p.startswith('2025')), (market, flow)
        for yr in ['2025','2026']:
            for row in read(f'comex/heading-{market}-{yr}-{flow}'):
                k = row['headingCode']
                if 'heading' in row:
                    heading_desc[k] = row['heading']
                cell = histories[k][row['year']]
                cell[idx] += int(row['metricFOB'])
                cell[idx+2] += int(row['metricKG'])
    # For 2025 derive SH4 from the NCM extract used by the product view.
    # This keeps the complete exercise and its breakdowns reconciled.
    for group in histories.values():
        group.pop('2025', None)
    for key, totals in products.items():
        cell = histories[key[:4]]['2025']
        for i, total in enumerate(totals):
            cell[i] += total
    write(f'products-{market}', products)
    write(f'history-{market}', histories)
    portfolio.add(market)

features = []
for f in read('world')['features']:
    if f['properties']['ADM0_A3'] == 'ATA':
        continue
    coords = f['geometry']['coordinates']
    polygons = coords if f['geometry']['type']=='MultiPolygon' else [coords]
    def project(lon, lat):
        return [round((lon+180)*2,1),round((87-lat)*2.08,1)]
    path = ''.join('M'+' '.join(','.join(format(v,'g') for v in project(*point)) for point in ring)+'Z'
                   for p in polygons for ring in p)
    features.append([f['properties']['ISO_A2_EH'], path])
write('map', features)
write('coffee', coffee)
write('headings', heading_desc)
write('descriptions', desc)
write('meta', dict(start='2016-01',end='2026-10',review='2026-12-01',ncmDate=ncm['Data_Ultima_Atualizacao_NCM'],
                   markets={m:[short.get(m,labels[m]),iso] for m,iso in markets.items() if m in portfolio},
                   coverage=sorted(portfolio), rank=rank))
write('trade', {m:dict(sorted(v.items())) for m,v in all_stats.items() if m in portfolio})

book = openpyxl.load_workbook(raw/'tec.xlsx',data_only=True,read_only=True)
br = defaultdict(lambda: [None,None,[]])
for i,s in enumerate(book.worksheets):
    annex = s.title.split(' -')[0]
    for row in s.values:
        k = code(row[0])
        if not re.fullmatch(r'\d{8}',k):
            continue
        if i in (0,1):
            rate = row[2] if i==0 else row[5]
            if rate is not None and rate != '':
                br[k][i] = [rate, str(row[7] or '') if i==1 else '']
        else:
            br[k][2].append([annex,*[date(c) if isinstance(c,datetime) else c for c in row[1:]]])
write('tariff-br', br)

eu = defaultdict(list)
for row in openpyxl.load_workbook(raw/'eu.xlsx',data_only=True,read_only=True).worksheets[0].values:
    if len(code(row[1]))==8 and code(row[1]).isdigit():
        eu[code(row[0])].append([str(x) if x is not None else '' for x in row[1:8]])
write('tariff-eu', eu)

if (raw/'eubr.xlsx').exists():
    offers = defaultdict(list)
    book = openpyxl.load_workbook(raw/'eubr.xlsx',data_only=True,read_only=True)
    for row in book.worksheets[0].values:
        k = code(row[1])
        if re.fullmatch(r'\d{8}', k):
            offers[k].append([row[4], row[2], row[3], row[5]])
    write('tariff-eubr',offers)

us = defaultdict(list)
for row in read('us-full'):
    k = code(row['htsno'])
    if not row['general'] or len(k)<8 or not k.isdigit() or k[:2] in ['98','99']:
        continue
    us[k[:6]].append([row['htsno'],row['description'],row['general'],row.get('additionalDuties') or ''])
write('tariff-us',us)

print(f'{len(catalog)} registros de classificação · {len(br)} NCM com referências tarifárias · {sum(map(len,eu.values()))} NC UE · {sum(map(len, us.values()))} linhas HTS com tarifa')
print('Ranking',[(labels[m],score(m)) for m in rank])
