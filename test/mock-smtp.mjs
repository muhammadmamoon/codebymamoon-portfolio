// Minimal SMTP server for tests: accepts AUTH + mail and writes each message to ./test/.mail/*.eml
//   node test/mock-smtp.mjs [port]
import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';

const PORT = Number(process.argv[2] || 2525);
const OUT = path.resolve('test/.mail');
fs.mkdirSync(OUT, { recursive: true });
let n = 0;

net.createServer((sock) => {
  let buf = '';
  let data = false;
  let msg = { from: '', to: [], body: '' };
  let authStep = null;
  const say = (s) => sock.write(`${s}\r\n`);
  say('220 mock-smtp ready');
  sock.on('data', (chunk) => {
    buf += chunk.toString('utf8');
    let i;
    while ((i = buf.indexOf('\r\n')) >= 0) {
      const line = buf.slice(0, i);
      buf = buf.slice(i + 2);
      if (data) {
        if (line === '.') {
          data = false;
          n += 1;
          fs.writeFileSync(path.join(OUT, `${Date.now()}-${n}.eml`), `X-Envelope-From: ${msg.from}\nX-Envelope-To: ${msg.to.join(',')}\n${msg.body}`);
          msg = { from: '', to: [], body: '' };
          say('250 OK queued');
        } else msg.body += `${line.startsWith('..') ? line.slice(1) : line}\n`;
        continue;
      }
      if (authStep === 'user') { authStep = 'pass'; say('334 UGFzc3dvcmQ6'); continue; }
      if (authStep === 'pass') { authStep = null; say('235 Authentication successful'); continue; }
      const cmd = line.slice(0, 4).toUpperCase();
      if (cmd === 'EHLO') { sock.write('250-mock-smtp\r\n250-AUTH PLAIN LOGIN\r\n250-8BITMIME\r\n250 SIZE 10485760\r\n'); }
      else if (cmd === 'HELO') say('250 mock-smtp');
      else if (cmd === 'AUTH') { if (/LOGIN/i.test(line) && line.trim().split(/\s+/).length === 2) { authStep = 'user'; say('334 VXNlcm5hbWU6'); } else say('235 Authentication successful'); }
      else if (cmd === 'MAIL') { msg.from = line.slice(10).trim(); say('250 OK'); }
      else if (cmd === 'RCPT') { msg.to.push(line.slice(8).trim()); say('250 OK'); }
      else if (cmd === 'DATA') { data = true; say('354 End data with <CR><LF>.<CR><LF>'); }
      else if (cmd === 'RSET') { msg = { from: '', to: [], body: '' }; say('250 OK'); }
      else if (cmd === 'NOOP') say('250 OK');
      else if (cmd === 'QUIT') { say('221 Bye'); sock.end(); }
      else say('250 OK');
    }
  });
  sock.on('error', () => {});
}).listen(PORT, '127.0.0.1', () => console.log(`mock SMTP on 127.0.0.1:${PORT} → ${OUT}`));
