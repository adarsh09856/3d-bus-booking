"""Local demonstration only. Run with py -3 server.py."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from http.cookies import SimpleCookie
from datetime import date
from contextlib import closing
import secrets, json, sqlite3, re
ROOT=Path(__file__).resolve().parent
PLACES={v[0]:v for v in json.loads((ROOT/'geo.js').read_text(encoding='utf8').split('=',1)[1])['places']}
import math
def valid_pair(a,b):
    if a==b or not a[7] or not b[7]:return False
    h=math.sin(math.radians(a[3]-b[3])/2)**2+math.cos(math.radians(a[3]))*math.cos(math.radians(b[3]))*math.sin(math.radians(a[4]-b[4])/2)**2
    return 15<=int(12742*math.asin(math.sqrt(h))+.5)<=1100
DB=ROOT/'journeys.sqlite'
files={'creator.js':'text/javascript','geo.js':'text/javascript','network.js':'text/javascript','planner.js':'text/javascript','index.html':'text/html','coach.js':'text/javascript','aurel.css':'text/css','booking.js':'text/javascript'}
class Handler(BaseHTTPRequestHandler):
    def send_data(self,data,mime='application/json',code=200,owner=None):
        self.send_response(code)
        self.send_header('Content-Type',mime+('; charset=utf-8' if mime!='video/mp4' else ''))
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(data)))
        if owner:self.send_header('Set-Cookie',f'aurel={owner}; Path=/; Max-Age=2592000; HttpOnly; SameSite=Strict')
        self.end_headers()
        try:self.wfile.write(data)
        except (BrokenPipeError,ConnectionResetError,ConnectionAbortedError):pass
    def do_GET(self):
        name=self.path.split('?')[0][1:] or 'index.html'
        if name not in files:return self.send_error(404)
        data=(ROOT/name).read_bytes()
        if name=='index.html':
            data=data.replace(b'<head>',b'<head><meta name=aurel-server>')
            if not self.owner():return self.send_data(data,files[name],owner=secrets.token_hex(24))
        self.send_data(data,files[name])
    def owner(self):
        cookies=SimpleCookie(self.headers.get('Cookie',''))
        token=cookies['aurel'].value if 'aurel' in cookies else ''
        return token if re.fullmatch('[0-9a-f]{48}',token) else ''
    def do_POST(self):
        owner=self.owner()
        if self.path!='/journeys' or not owner or self.headers.get('Content-Type')!='application/json':
            return self.send_data(b'{"error":"Reload the site to restore the session."}',code=403)
        try:
            length=int(self.headers.get('Content-Length',0))
            if not 0<length<4096:raise ValueError()
            data=json.loads(self.rfile.read(length))
            action,key=data['action'],data['key']
            if not re.fullmatch(r'[0-9]{5,9}\.[0-9]{5,9}/\d{4}-\d{2}-\d{2}/(Midnight|Jade|Garnet)',key):raise ValueError()
            src,dst=(PLACES[k] for k in key.split('/')[0].split('.'))
            if not valid_pair(src,dst):raise ValueError()
            with closing(sqlite3.connect(DB)) as db, db:
                db.row_factory=sqlite3.Row
                db.execute('CREATE TABLE IF NOT EXISTS tickets (id TEXT PRIMARY KEY, owner TEXT, key TEXT, seat TEXT, passenger TEXT, UNIQUE(key,seat))')
                db.execute('CREATE TABLE IF NOT EXISTS stops (id TEXT PRIMARY KEY, pickup INTEGER, dropoff INTEGER)')
                if action=='available':
                    return self.send_data(json.dumps([r[0] for r in db.execute('SELECT seat FROM tickets WHERE key=?',(key,))]).encode())
                if action=='reserve':
                    places,names=data['places'],data['names']
                    if not isinstance(places,list) or not isinstance(names,list) or not 1<=len(places)==len(names)<=35 or date.fromisoformat(key.split('/')[1])<date.today():raise ValueError()
                    for seat,passenger in zip(places,names):
                        if not re.fullmatch('U[1-8]|[1-9][ABC]',seat) or seat in ['U3','U6','2A','3C','7B','8A'] or not 1<=len(passenger.strip())<=60:raise ValueError()
                        ticket=secrets.token_hex(5).upper()
                        a,b=data.get('pickup',1),data.get('dropoff',1)
                        if type(a)!=int or type(b)!=int or not 1<=a<=len(src[7]) or not 1<=b<=len(dst[7]):raise ValueError()
                        db.execute('INSERT INTO tickets VALUES(?,?,?,?,?)',(ticket,owner,key,seat,passenger))
                        db.execute('INSERT INTO stops VALUES(?,?,?)',(ticket,a,b))
                elif action=='cancel':
                    db.execute('DELETE FROM stops WHERE id IN (SELECT id FROM tickets WHERE id=? AND owner=?)',(data['id'],owner))
                    db.execute('DELETE FROM tickets WHERE id=? AND owner=?',(data['id'],owner))
                elif action!='trips':raise ValueError()
                result=[dict(r) for r in db.execute('SELECT t.id,key,seat,passenger,pickup,dropoff FROM tickets t LEFT JOIN stops USING(id) WHERE owner=? AND instr(key,char(46))>0 ORDER BY t.rowid DESC',(owner,))]
            self.send_data(json.dumps(result).encode())
        except sqlite3.IntegrityError:self.send_data(b'{"error":"Seat just taken. Close and select another seat."}',code=409)
        except (AttributeError,ValueError,TypeError,KeyError):self.send_data(b'{"error":"Check passenger, date and seat."}',code=400)
if __name__=='__main__':
    print('Aurel demo at http://127.0.0.1:18949/',flush=True)
    ThreadingHTTPServer(('127.0.0.1',18949),Handler).serve_forever()


