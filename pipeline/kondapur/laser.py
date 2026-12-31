"""Heights of open ground and of bridge decks along the Gachibowli-Miyapur Road from NASA's ICESat-2 laser (ATL03 v7 photons, public domain): the method of
survey_icesat2.py on this area's box.

    HYD_AREA=kondapur python pipeline/kondapur/laser.py fetch   every pass from OpenAltimetry's public API (no account) into data/raw/kondapur/survey/icesat2/
    HYD_AREA=kondapur python pipeline/kondapur/laser.py make    -> data/build/kondapur/survey_icesat2.pkl"""
import os, sys
os.environ['HYD_AREA'] = 'kondapur'
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import geo
import survey_icesat2 as ice

S, W, N, E = 17.4525, 78.3475, 17.4930, 78.3778
ice.BOX = f'minx={W}&miny={S}&maxx={E}&maxy={N}'
ice.CMR = f'https://cmr.earthdata.nasa.gov/search/granules.json?short_name=ATL08&version=007&page_size=200&bounding_box={W},{S},{E},{N}'
# The undulation of HITEC City (corners computed with PROJ) carried on to the north by its own slope, as in Miyapur. guess: linear; checked against the passes that cross both boxes
ice.GEOID = dict(lat=(17.460, 17.504), lon=(78.362, 78.404), n=((-76.485, -76.493), (-76.288, -76.285)))

if __name__ == '__main__':
    if 'fetch' in sys.argv: ice.fetch()
    if 'make' in sys.argv: ice.make()
