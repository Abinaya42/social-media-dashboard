import urllib.request
import re

url = "https://www.youtube.com/@tamilpodcastclips-q4p"
headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req, timeout=10) as resp:
    html = resp.read().decode('utf-8', errors='ignore')

# Extract metadataParts
pattern = r'\"metadataParts\":\[\{\"text\":\{\"content\":\"([^\"]+)\"\}\},\{\"text\":\{\"content\":\"([^\"]+)\"\}\}\]'
m = re.search(pattern, html)
if m:
    print("Metadata match:", m.group(1), "|", m.group(2))

# Also search for viewCountText
vm = re.search(r'\"viewCountText\":\{\"simpleText\":\"([^\"]+)\"\}', html)
if vm:
    print("View count:", vm.group(1))

vm2 = re.search(r'\"viewCount\":\{\"simpleText\":\"([^\"]+)\"\}', html)
if vm2:
    print("View count 2:", vm2.group(1))
