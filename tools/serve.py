"""Serve site/ at http://localhost:8000 for local testing.

Applies the headers that site/_headers gives for /*, so the Content Security
Policy is enforced locally as it is on Cloudflare. Uses only the standard
library. Like Cloudflare, it does not serve _headers itself.
"""

import http.server
import pathlib
import sys

SITE = pathlib.Path(__file__).resolve().parent.parent / "site"
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000


def global_headers():
    """Return the (name, value) pairs listed under the /* rule of _headers."""
    path = SITE / "_headers"
    if not path.exists():
        return []
    headers, active = [], False
    for line in path.read_text().splitlines():
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if not line[0].isspace():
            active = line.strip() == "/*"
        elif active and ":" in line:
            name, value = line.strip().split(":", 1)
            headers.append((name.strip(), value.strip()))
    return headers


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(SITE), **kwargs)

    def send_head(self):
        if self.path.split("?")[0] == "/_headers":
            self.send_error(404)
            return None
        return super().send_head()

    def do_POST(self):
        # On Cloudflare, worker/count.js counts these. Here they go nowhere.
        self.send_response(204 if self.path.startswith("/count/") else 404)
        self.end_headers()

    def end_headers(self):
        for name, value in global_headers():
            # HSTS on localhost would pin the browser to HTTPS for localhost.
            if name.lower() != "strict-transport-security":
                self.send_header(name, value)
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


Handler.extensions_map[".js"] = "text/javascript"
Handler.extensions_map[".mjs"] = "text/javascript"

if __name__ == "__main__":
    print(f"Serving {SITE} at http://localhost:{PORT}/")
    http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
