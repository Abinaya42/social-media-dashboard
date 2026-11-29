import urllib.request
import re

channels = [
    ("https://www.youtube.com/@Evolveuntothe", "Evolve unto the"),
    ("https://www.youtube.com/channel/UC_lop0TAwbgFNhwnBflvT8A", "The upside down"),
    ("https://www.youtube.com/channel/UCqsgvFbumZmi57kslMTX5_A", "Tamil spotlight")
]

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}

for url, name in channels:
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=10) as resp:
        html = resp.read().decode('utf-8', errors='ignore')
        matches = re.findall(r'(\d+[\d,\.]*\s*(?:subscribers|subscriber|videos|video))', html, re.I)
        print(name, ":", matches[:10])
