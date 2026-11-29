import urllib.request
import re

url = "https://www.youtube.com/@tamilpodcastclips-q4p"
headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req, timeout=10) as resp:
    html = resp.read().decode('utf-8', errors='ignore')

# Search for subscribers
for m in re.finditer(r'subscribers', html, re.IGNORECASE):
    start = max(0, m.start() - 60)
    end = min(len(html), m.end() + 60)
    print("Context around subscribers:", html[start:end])
    break
