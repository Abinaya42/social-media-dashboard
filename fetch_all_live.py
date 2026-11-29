import urllib.request
import re

channels = [
    ("https://www.youtube.com/@digitalinertiaads", "Digital Intertia"),
    ("https://www.youtube.com/@podcutstamil", "Podcast Tamil"),
    ("https://www.youtube.com/@tamilpodcastclips-q4p", "Tamil podcast clips"),
    ("https://www.youtube.com/@Evolveuntothe", "Evolve unto the"),
    ("https://www.youtube.com/channel/UC_lop0TAwbgFNhwnBflvT8A", "The upside down"),
    ("https://www.youtube.com/channel/UC9ZWe6ovI5Hz63umkZBFa_w", "Unfiltered podcast"),
    ("https://www.youtube.com/channel/UCepswvUFYkYed3hL84scL5Q", "Best podcast tamil"),
    ("https://www.youtube.com/channel/UCqsgvFbumZmi57kslMTX5_A", "Tamil spotlight")
]

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}

for url, name in channels:
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=10) as resp:
            html = resp.read().decode('utf-8', errors='ignore')
            
            # Find metadataParts
            idx = html.find('subscribers')
            sub_text = "0 subscribers"
            vid_text = "0 videos"
            if idx != -1:
                chunk = html[max(0, idx-80):min(len(html), idx+180)]
                sm = re.search(r'\"content\":\"([^\"]+subscribers?)\"', chunk, re.I)
                if sm: sub_text = sm.group(1)
                vm = re.search(r'\"content\":\"([^\"]+videos?)\"', chunk, re.I)
                if vm: vid_text = vm.group(1)
            
            # Find viewCountText
            views_text = "0 views"
            vm2 = re.search(r'\"viewCountText\":\{\"simpleText\":\"([^\"]+)\"\}', html)
            if vm2:
                views_text = vm2.group(1)
            else:
                vm3 = re.search(r'\"views\":\{\"simpleText\":\"([^\"]+)\"\}', html)
                if vm3: views_text = vm3.group(1)

            print(f"'{name}': {{ subs: '{sub_text}', videos: '{vid_text}', views: '{views_text}' }}")
    except Exception as e:
        print(f"Error {name}: {e}")
