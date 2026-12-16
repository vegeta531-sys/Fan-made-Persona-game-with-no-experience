"""Keep the intro and first complete loop, preserving the supplied AAC packets.
Input is the audio-only copy made by macOS afconvert -f m4af -d 0 -s 3.
The build already includes the result. This script is optional.
"""
import struct
import sys
from pathlib import Path

source,target=map(Path,sys.argv[1:3])
data=bytearray(source.read_bytes())
def get(offset):
    return struct.unpack_from('>I',data,offset)[0]
def put(offset,value):
    struct.pack_into('>I',data,offset,value)

size=data.index(b'stsz')
chunk=data.index(b'stco')
map_at=data.index(b'stsc')
timing=data.index(b'stts')
content=data.index(b'mdat')+4
assert get(size+8)==0 and get(chunk+12)==content
assert get(map_at+8)==2 and get(map_at+12)==1 and get(timing+16)==1024
assert get(data.index(b'mvhd')+16)==get(data.index(b'mdhd')+16)==44100
per_chunk=get(map_at+16)
chunks=round(88*44100/(1024*per_chunk))
packets=per_chunk*chunks
assert chunks<get(chunk+8) and packets<get(size+12)
cut=get(chunk+12+chunks*4)
assert cut==content+sum(get(size+16+4*i) for i in range(packets))
# Keep all offsets in place by converting unused table entries to padding boxes.
for box,new_size in [(map_at,28),(size,20+4*packets),(chunk,16+4*chunks)]:
    start=box-4
    slack=get(start)-new_size
    assert slack>=8
    put(start,new_size)
    data[start+new_size:start+new_size+slack]=struct.pack('>I4s',slack,b'free')+bytes(slack-8)
# Update Apple's gapless frame count as well as the ISO movie duration.
if b'iTunSMPB' in data:
    count=('%016X'%(get(size+12)*1024)).encode()
    index=data.index(count,data.index(b'iTunSMPB'),content)
    data[index:index+16]=('%016X'%(packets*1024)).encode()
put(map_at+8,1)
put(size+12,packets)
put(chunk+8,chunks)
put(timing+12,packets)
for tag,offset in [(b'mvhd',20),(b'tkhd',24),(b'mdhd',20)]:
    put(data.index(tag)+offset,packets*1024)
put(content-8,cut-content+8)
target.write_bytes(data[:cut])
