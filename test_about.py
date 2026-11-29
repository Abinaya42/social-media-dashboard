import urllib.request
import re

url = "https://www.youtube.com/@tamilpodcastclips-q4p"
headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req, timeout=10) as resp:
    html = resp.read().decode('utf-8', errors='ignore')

matches = re.findall(r'(\d+[\d,\.]*\s*(?:subscribers|subscriber|videos|video|views|view))', html, re.IGNORECASE)
print("Matches found:", matches[:20])
