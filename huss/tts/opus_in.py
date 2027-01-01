"""python3 opus_in.py OUT.ogg CHUNK1.txt CHUNK2.txt ...  - tool-result files holding base64 of [u16 length + opus packet]* (24 kHz mono, 20 ms) -> playable .ogg. See VOICE.md, Google voice."""
import sys,json,base64,struct,re
b=''
for f in sys.argv[2:]:
    t=open(f).read()
    try:t=json.loads(t)[0]['text']
    except Exception:pass
    b+=max(re.findall(r'[A-Za-z0-9+/=]{1000,}',t),key=len)
d=base64.b64decode(b);P=[];i=0
while i+2<=len(d):n=d[i]|d[i+1]<<8;P.append(d[i+2:i+2+n]);i+=2+n
T=[]
for i in range(256):
    c=i<<24
    for _ in range(8):c=((c<<1)^0x04c11db7 if c&0x80000000 else c<<1)&0xffffffff
    T.append(c)
def crc(x):
    c=0
    for v in x:c=((c<<8)&0xffffffff)^T[((c>>24)^v)&255]
    return c
sq=0
def page(p,g,fl):
    global sq
    s=b'';
    for x in p:s+=b'\xff'*(len(x)//255)+bytes([len(x)%255])
    h=b'OggS\0'+bytes([fl])+struct.pack('<qIII',g,7,sq,0)+bytes([len(s)])+s+b''.join(p);sq+=1;return h[:22]+struct.pack('<I',crc(h))+h[26:]
o=page([b'OpusHead\x01\x01'+struct.pack('<HIhB',312,24000,0,0)],0,2)+page([b'OpusTags'+struct.pack('<I',3)+b'gem'+struct.pack('<I',0)],0,0)
for i in range(0,len(P),40):q=P[i:i+40];o+=page(q,(i+len(q))*960,4 if i+40>=len(P) else 0)
open(sys.argv[1],'wb').write(o);print(len(P),'packets',len(P)*.02,'s')
