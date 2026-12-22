"""Local preview with the same clean URLs as GitHub Pages: python3 serve.py  ->  http://localhost:4321"""
import http.server, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p):
        f = super().translate_path(p)
        return f + '.html' if not p.split('?')[0].endswith('/') and os.path.exists(f + '.html') else f
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', 4321), H).serve_forever()
