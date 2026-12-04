"""Download reproducible Comex Stat snapshots. Run from the project root."""
import argparse
import concurrent.futures as futures
import json
from pathlib import Path
import subprocess

END = '2026-10'
API = 'https://api-comexstat.mdic.gov.br/general?language=pt'
MARKETS = ['160','249','063','023','573','493','676','245','399','190','361','386','275','158','741']
COFFEE = ['09011110', '09011190', '09011200', '09012100', '09012200', '09019000']

def query(spec):
    name, flow, detail, monthly, start, end, filters = spec
    dest = directory / f'{name}-{flow}.json'
    if dest.exists():
        return
    body = dict(flow=flow, monthDetail=monthly, period={'from': start, 'to': end},
                filters=filters, details=detail, metrics=['metricFOB', 'metricKG'])
    response = subprocess.check_output(['curl','-fsS','--max-time','120','--retry','2',
        '-H','Content-Type: application/json','-d',json.dumps(body),API])
    payload = json.loads(response)
    if not payload.get('success') or not payload['data']['list']:
        raise RuntimeError(f'{name} {flow}: {str(payload)[:400]}')
    rows = payload['data']['list']
    dest.write_text(json.dumps(rows,ensure_ascii=False,separators=(',',':')), encoding='utf-8')
    print(name, flow, len(rows), flush=True)

def filt(field, values):
    return {'filter': field, 'values': values}

if __name__ == '__main__':
    parse = argparse.ArgumentParser(description=__doc__)
    parse.add_argument('directory', type=Path)
    args = parse.parse_args()
    directory = args.directory
    directory.mkdir(parents=True, exist_ok=True)
    jobs = []
    for flow in ['export','import']:
        for start, end in [('2016-01','2025-12'),('2026-01',END)]:
            suffix = end[:4]
            for name, details in [('country',['country']),('world',[])]:
                jobs.append((f'{name}-{suffix}',flow,details,True,start,end,[]))
        for start, end in [('2024-01','2025-12'),('2026-01',END)]:
            jobs.append((f'coffee-{end[:4]}',flow,['country','ncm'],True,start,end,[filt('country',['249']),filt('ncm',COFFEE)]))
        for market in ['world', *MARKETS]:
            filters = [] if market == 'world' else [filt('country',[market])]
            jobs.append((f'products-{market}',flow,['ncm'],False,'2025-01','2025-12',filters))
            for start, end in [('2016-01','2025-12'),('2026-01',END)]:
                jobs.append((f'heading-{market}-{end[:4]}',flow,['heading'],False,start,end,filters))
    with futures.ThreadPoolExecutor(8) as pool:
        tasks = {pool.submit(query, job): job for job in jobs}
        failures = []
        for task in futures.as_completed(tasks):
            try:
                task.result()
            except Exception as error:
                print(tasks[task][:2], error, flush=True)
                failures.append(error)
    if failures:
        raise SystemExit(1)
