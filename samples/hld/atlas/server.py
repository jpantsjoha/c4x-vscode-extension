"""Atlas lets a dispatcher record a delivery exception."""
import sqlite3
from http.server import BaseHTTPRequestHandler, HTTPServer


def record_exception(reason):
    with sqlite3.connect("exceptions.db") as db:
        db.execute("CREATE TABLE IF NOT EXISTS exceptions (reason TEXT)")
        db.execute("INSERT INTO exceptions VALUES (?)", (reason,))


class Intake(BaseHTTPRequestHandler):
    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        if not 0 < length <= 256:
            self.send_error(400)
            return
        reason = self.rfile.read(length).decode("utf-8")
        record_exception(reason)
        self.send_response(201)
        self.end_headers()


if __name__ == "__main__":
    HTTPServer(("127.0.0.1", 8123), Intake).serve_forever()
