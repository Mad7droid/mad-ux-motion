"""Serve a prepared evaluation run on loopback for the external scoring harness."""
import functools
import http.server
import json
import os
from pathlib import Path

run = Path(os.environ['UX_MOTION_EVAL_DIR']).expanduser().resolve()
if not (run / 'manifest.json').is_file():
    raise SystemExit('UX_MOTION_EVAL_DIR must contain a prepared manifest.json.')
json.loads((run / 'manifest.json').read_text())
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(run))
http.server.ThreadingHTTPServer(('127.0.0.1', 4183), handler).serve_forever()
