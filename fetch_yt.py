import urllib.request
import re

channels = [
    ("UCJs4-8CiBOQkHSxGZ0NxQSQ", "Digital Intertia"),
    ("UCMD8-A2NoaDVVGZ7JFzNcEw", "Podcast Tamil"),
    ("UC8atsdl0aLOlNag191lsLNg", "Tamil podcast clips"),
    ("UCSYIHqylbY2rgy-nZhtEgEA", "Evolve unto the"),
    ("UC_lop0TAwbgFNhwnBflvT8A", "The upside down"),
    ("UC9ZWe6ovI5Hz63umkZBFa_w", "Unfiltered podcast"),
    ("UCepswvUFYkYed3hL84scL5Q", "Best podcast tamil"),
    ("UCqsgvFbumZmi57kslMTX5_A", "Tamil spotlight")
]

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}

for cid, name in channels:
    url = f"https://www.youtube.com/channel/{cid}"
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=8) as resp:
            html = resp.read().decode('utf-8', errors='ignore')
            
            # subscribers
            s_match = re.search(r'"subscriberCountText":\{.*?"simpleText":"([^"]+)"', html)
            subs = s_match.group(1) if s_match else "N/A"
            
            # videos
            v_match = re.search(r'"videoCountText":\{.*?"simpleText":"([^"]+)"', html)
            vids = v_match.group(1) if v_match else "N/A"
            
            print(f"{name} ({cid}): Subs: {subs} | Vids: {vids}")
    except Exception as e:
        print(f"Error {name}: {e}")
