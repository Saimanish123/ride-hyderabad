"""The name of Hafizpet station in its four scripts, as shapes for src/landmarks/hafeezpet-rail. Spelling as on its yellow boards (picture from the street, October 2026).
Needs the optional packages that docs/MIYAPUR.md lists for pipeline/miyapur/signs.py; only to be run when a word changes."""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT / 'pipeline/miyapur'))
import signs
signs.FONTS['hi'] = 'data/raw/fonts/NotoSansDevanagari.ttf'
TEXT = {'te': 'హఫీజ్‌పేట్', 'hi': 'हफिजपेट', 'en': 'HAFIZPET', 'ur': 'حفیظ پیٹ'}
if __name__ == '__main__':
    out = ROOT / 'src/landmarks/hafeezpet-rail/words.json'; out.write_text(json.dumps({k: signs.shape(v, k) for k, v in TEXT.items()}, separators=(',', ':')) + '\n'); print(out.stat().st_size, 'bytes')
