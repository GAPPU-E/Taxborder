"""Open the offline Taxborder distribution using only the Python standard library."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Timer
import argparse
import webbrowser

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--port', type=int, default=0, help='Porta TCP. 0 escolhe uma porta livre.')
parser.add_argument('--no-browser', action='store_true', help='Inicia somente o servidor.')
args = parser.parse_args()
folder = Path(__file__).resolve().parent / 'docs'
if not (folder / 'index.html').is_file():
    parser.error('Extraia o ZIP completo antes de abrir o site.')
handler = partial(SimpleHTTPRequestHandler, directory=str(folder))
with ThreadingHTTPServer(('127.0.0.1', args.port), handler) as server:
    url = f'http://127.0.0.1:{server.server_port}/'
    print(f'TAXBORDER disponível em {url}\nCtrl+C encerra o servidor.', flush=True)
    if not args.no_browser:
        opener = Timer(.3, webbrowser.open, (url,))
        opener.daemon = True
        opener.start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
