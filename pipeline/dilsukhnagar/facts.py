"""What is known of Dilsukhnagar beyond OpenStreetMap's own tags on roads. `guess:` marks what has no source."""
METRO = 'Hyderabad Metro Red Line'
METRO_W = 9.0       # guess: as wide as the Blue Line's deck in HITEC City
# Deck above the street. Between the stations: 9.8 +-1, measured 334 m west of Dilsukhnagar station in the panorama of 16 May 2015 (Commons, WP_20150516_14_13_03, CC BY-SA 4.0): the parapet's top stands
# 11 m over the road, scaled by autos and buses in the picture. guess: as low between the other stations. At the stations: 14.2, estimated between the Blue Line's stations of the same kind (14.4 to 16) and
# the first pier outside Dilsukhnagar station in a photo of 2018 (Commons, Dilsukhnagar Metro station.jpg, CC BY-SA 4.0), whose deck lies about 12.5 +-1 over the road.
METRO_Y = 14.2
METRO_MID = 9.8
METRO_RAMP = 230.   # guess: metres from the end of the level part to the low part; about 2 % steep
STATION_HALF = 70.  # guess: metres to each side of a station's middle in which the line is level
# Middles of the stations in metres of the one map: OpenStreetMap nodes 7246815452, 11737669099, 11738179197
STATIONS = {'Musarambagh': (13696., 7407.), 'Dilsukhnagar': (15158., 7686.), 'Chaitanyapuri': (16244., 7715.)}
# Outlines that are no houses: Musarambagh station itself, and the stairs beside Musarambagh (four), Chaitanyapuri (two) and Dilsukhnagar (the north-western one, in two pieces), which satellite pictures show
# as long narrow roofs. Street photos of 14 July 2025 show the last one (Mapillary 1439004724102467, 1096470162334632). src/landmarks/red-line-east builds them where these outlines lie.
STATION_PARTS = {'w635386167', 'v9f7d7d3d7a', 'v3727729d9d', 've4f22d0ea8', 'v2aa62b7754', 'v195d706d71', 'v7186835d44', 'w1242159965', 'va5652c8046'}
# Houses drawn by src/landmarks/dilsukhnagar-row: J.C. Brothers; Saree Niketan and KLM; R.S. Brothers; Sri Kamala Hospitals; Siddhartha and Ideal colleges
ROW = {'w356533925', 'w356533923', 'w356533916', 'w356532159', 'w356532217'}

# ---- NH 65 as the street photos show it: Mapillary, CC BY-SA 4.0, ph4ni 14 July 2025 (north side) and 7 February 2026 (south side), Poorna06 20 October 2024 (along the road). Picture numbers: docs/research/areas/dilsukhnagar.md
# Places below are metres along the line east of the middle of Dilsukhnagar station, and metres south of the line.
S_AXIS = ((15088.8, 7684.6), (15227.2, 7686.3))
LANES = 3           # counted in four pictures between 60 m west and 60 m east of the station's middle, where OpenStreetMap says two. guess: three as well where no picture was read
# Four lanes between the line at the kerb and the divider: counted on the southern carriageway in 14 pictures of 20 October 2024 from Musarambagh station to 78.519 E (Mapillary, Poorna06, among them 519378114233663, 1439204770086124, 413169841826692);
# measured there against the height of the camera: about 13 m. guess: the same width on the northern one from Moosarambagh junction on, where the map leaves the same room; the houses stand closer beside Musarambagh station, so three lanes there.
FOUR = {1: (-1600., -345.), -1: (-1140., -330.)}     # side of the tracks (1 south): metres along
LANE_W = 3.2        # guess: a little under the 3.5 m of a national highway, for the traffic in the pictures stands four abreast on three lanes with little room
# Here the inner lane runs along the wall of the median (same pictures); OpenStreetMap draws the southern carriageway 3 m farther out. guess: the same at Chaitanyapuri station, whose stairs begin 12.1 m from the line.
# North side of NH 65 from 130 m to 474 m east of the station's middle: pale dusty concrete from the carriageway to the shops, no kerb and no pavers (ten pictures of 14 July 2025, among them 2174404909668433, 1273614594287093, 1467863217682384, 1434505377893404).
FLAT = (15288., 7640., 15632., 7686.)
# ---- Side streets as the photos show them: Mapillary, CC BY-SA 4.0. Picture numbers: docs/research/areas/dilsukhnagar.md
# Gaddiannaram Main Road (6 February 2021): two lanes between white edge lines, dusty edges, no kerb, no divider. Measured against an oncoming car: 7 to 9 m between the lines.
WIDTHS = {'Gaddiannaram Main Road': (2, 9.)}
# Saroor Nagar Mini Tank Bund Road (11 February 2020): a yellow and black concrete barrier parts the carriageways, a kerb of the same colours on the lake side.
BUND = 'Saroor Nagar Mini Tank Bund Road'
# Colony streets (two pictures, and V V Nagar Road, 27 March 2025): grey cement concrete, paved on to the compound walls, no kerb, no lines. guess: the same in every colony street that the map does not call unpaved.
# Konark Theatre Road (10 November 2018) and the road through Venkateshwara Colony (30 December 2017): asphalt, no kerb, no lines. guess: the same on every tertiary road.
APRON = {'residential': 2.2, 'service': 1.2, 'tertiary': 3.}     # guess: metres paved beside the carriageway, or as far as the nearest house
# The divider is no wider than its piers in every picture between Musarambagh and 470 m east of Dilsukhnagar, so both carriageways run beside it all along. guess: also between there and Chaitanyapuri.
HUG = ((-1800., 1400.),)
# Here houses stand so near that the carriageway is narrower: (side, from, to, metres between the kerbs). The houses take from its outer edge only; the inner one stays at the divider. Measured from the house outlines.
NARROW = ((1, -1600., -1288., 12.4), (-1, -1600., -1146., 9.4), (1, 690., 788., 9.), (1, 1006., 1400., 9.4), (-1, 952., 1400., 9.4))
# Houses the photos show gone: two whose place is paved forecourt before Indriya and Joyalukkas, and the low buildings before Croma, a cleared site with excavators in February 2026.
# v5f0e7f7cf8 was being pulled down on 7 February 2026 (Mapillary 1174365167878904): src/landmarks/dilsukhnagar-fronts draws what is left of it.
# v51572ae14b is no house but the open steel shed on the bund (Mapillary 144219291023143), drawn by src/landmarks/dilsukhnagar-fronts/places.ts.
GONE = {'vcf6cf362b0', 'w357976885', 'w357048377',     # several houses in one outline, cut apart in ROWS
        'w1242159983', 'w1242159982', 'w357048619', 'v720e90d528', 'v7a43ad40c7', 'v5f0e7f7cf8', 'v51572ae14b',
        'v37f2fe00f9',
        'w357077743',      # three houses on one outline: xwinvision, xluggage, xsangeetha in ROWS
        'w357345286', 'w357615871', 'w357161055', 'w358007975', 'w357781569',     # roofs of petrol stations (src/landmarks/dilsukhnagar-fronts/fuel.ts)
        'v202ac54ec8', 'va9a72466b9', 'v2a92d630f1',     # no sheds but the tin fence of the cleared fruit market (dilsukhnagar-fronts/places.ts)
        'v772ad87f82', 'w357758358',     # only the service road, a tin fence and open ground there, 7 February 2026 (1550470276018667)
        'vd2f70f2a36', 'v562fe49f79', 'v13ff655ad4', 'vc9954c168a', 'v8e7fe6105e', 'vaf057eebd6', 'w1193927884',     # pieces of the row of shops 'xrow1' to 'xrow5'
        'vd4193f1012',     # a paved yard before Jos Alukkas (Mapillary 1243250646970661, 14 July 2025)
        'v49961b0b57', 'va26f3050b8'}     # both stairs of the footbridge beside Bajaj Electronics; 'v37f2fe00f9': the last one: the eastern end of the D'Cot building (below)
# Houses the photos show and no map has, as (from, to, near, far), and one whose row goes on to the corner. Along: +-2 m, from the houses beside them. guess: how deep they are.
NEW = {
    'xlingala': (25.6, 38.4, 30.2, 46.),            # Lingala Complex, wall to wall between Hotel Swagath and the yellow corner house
    'xframe': (-168., -150., -48., -33.),           # concrete frame of five floors, not finished in July 2025
    'xjoyalukkas': (353.2, 364.2, -40., -26.),      # Joyalukkas behind its forecourt
}
# Traffic signals, which OpenStreetMap does not have here: place, radius within which junction nodes of larger roads get the flag, source.
SIGNALS = [
    ((14011., 7543.5), 16., 'Moosarambagh junction: mast with an arm just past the mouth of Moosarambagh Road, stop lines and zebras (Mapillary 1389235088100618, 951611205650703)'),
    ((15078., 7692.), 8., 'Konark Theatre Road, opposite the bus station: masts left and in the median, stop line, zebra (Mapillary 1416477615995998 to 1236414404231047, 20 October 2024)'),
]
# The service road behind the retaining wall between Gaddiannaram Main Road and the lane at x 14231: (x, metres above the highway beside it), read off street photos of 7 February 2026 (928514576496748 to 1700604014250898): the wall is about
# 3.5 m high with a rail on it. guess: +-0.4 m, and how the road comes down at both ends.
TERRACE = ((14238., 2.7), (14250., 3.3), (14275., 3.4), (14300., 3.4), (14330., 3.4), (14350., 3.2), (14366., 2.4))
# guess: the yards of the theatres are paved for parked two-wheelers up to the street; the satellite's green there is the trees over them. Corners in the game's metres.
YARDS = [((14988., 7740.), (15064., 7740.), (15064., 7781.), (14988., 7781.)), ((15229., 7733.), (15302., 7740.), (15298., 7772.), (15228., 7762.)), ((14895., 7704.), (14939., 7704.), (14939., 7780.), (14895., 7780.)),
         ((15296., 7600.), (15355., 7600.), (15355., 7662.), (15296., 7662.)), ((14897., 8444.), (14938., 8466.), (14899., 8530.), (14854., 8501.)), ((16244., 7740.), (16318., 7744.), (16296., 7848.), (16236., 7838.))]
# Towers and stairs of the footbridge before Bajaj Electronics (src/landmarks/dilsukhnagar-fronts/footbridge.ts): x0, z0, x1, z1.
FOOTBRIDGE = [(14756.8, 7654.9, 14763., 7660.2), (14762.6, 7654.9, 14778.5, 7658.1), (14756.8, 7692.9, 14763., 7698.2), (14762.6, 7694.8, 14778.5, 7698.)]
# Zebra crossings away from signals: a point on the carriageway, source.
ZEBRAS = [
    ((13614., 7368.5), 'west-bound, west of the south-western stair of Musarambagh station, no signal (Mapillary 1550470276018667, 7 February 2026)'),
    ((14216., 7580.), 'before the last of the five shelters at Moosarambagh (Mapillary 1469587380886705, 3070066889839908, 14 July 2025)'),
    ((14408.5, 7631.9), 'between the two trees west of the solar blinker (the pictures after Mapillary 1477332267025836, 14 July 2025)'),
    ((14607., 7664.3), 'before Nandini Complex (Mapillary 1243208647057410, 1384498059315787)'),
    ((14797., 7668.8), 'before Easy Kitchens, east of the footbridge (Mapillary 714370754847127)'),
    ((14282., 7615.9), 'west-bound, at the stair in the retaining wall (Mapillary 1700604014250898, 7 February 2026)'),
    ((14456., 7662.1), 'west-bound, before Sunrise Handlooms (Mapillary 1503287218039201)'),
    ((14583., 7680.8), 'west-bound, by the lane of Nikhil Hospitals (Mapillary 876272811866848)'),
    ((14720., 7683.9), 'west-bound, west of three shelters (Mapillary 4409441649274964)'),
    ((14854., 7685.8), 'west-bound, before J.C. Brothers'),
    ((15878., 7710.), 'west-bound, before GIVA (Mapillary 1593909611744867, 7 February 2026)'),
    ((16122.5, 7718.), 'west-bound, before the trees west of Kalyan; it leads on to the closed railing (Mapillary, ph4ni, 7 February 2026)'),
    ((15112., 7694.), 'west-bound, by the stairs of Dilsukhnagar station (Mapillary 1416477615995998)'),
]
# Speed breakers on Gaddiannaram Main Road: the photos show the warning signs (x 14712 z 8050 and x 14728 z 8240, 6 February 2021). guess: the breaker itself 15 m past the sign.
BREAKERS = [((14716., 8065.), 'past the sign by Hitachi ATM'), ((14730., 8255.), 'past the sign by the open square')]
# The street of silk and matching shops at P&T Colony: nearly every house on it has a shop on the ground storey (Mapillary, saritha52, 11 February 2020: 479976873242029, 533770411329244, 494237775225756). guess: what the ones that could not be read sell.
SHOP_STREETS = [((15534., 8905.), (15534., 8845.), (15537., 8754.), (15549., 8724.), (15560., 8660.))]
# Moosarambagh Road at its mouth: the photos show an island with a statue between its two halves. The map has them 10 m apart, middle to middle; guess: 7.4 m of road each way.
MOUTH = ('Moosarambagh Road', 7.4)
# Houses the photos show and no map has apart, with their corners.
ROWS = {
    'xwhite': ((14213.3, 7555.1), (14220.6, 7556.8), (14224.6, 7539.8), (14217.3, 7538.1)),       # white house behind a compound wall, between Celio and the grey balconies
    # North side from the lane at x 13815 to Mohammedia Masjid, 14 July 2025 (Mapillary 706530165528771 to 1453748995814961): 29 shops of one storey in an unbroken row at the road, in five pieces along its bend; the maps have seven small outlines with gaps.
    'xrow1': ((13822.0, 7464.3), (13844.5, 7477.2), (13847.4, 7472.0), (13825.0, 7459.1)),
    'xrow2': ((13844.5, 7477.2), (13869.0, 7490.9), (13872.0, 7485.7), (13847.4, 7472.0)),
    'xrow3': ((13869.0, 7490.9), (13893.0, 7501.2), (13895.3, 7495.6), (13872.0, 7485.7)),
    'xrow4': ((13893.0, 7501.2), (13915.0, 7509.5), (13917.0, 7503.9), (13895.3, 7495.6)),
    'xrow5': ((13915.0, 7509.5), (13928.0, 7513.6), (13929.7, 7507.8), (13917.0, 7503.9)),
    'xfamousmeat': ((13946.2, 7518.5), (13952.5, 7519.7), (13953.7, 7513.8), (13947.4, 7512.6)),
    # Three outlines that hold several houses, cut where the photos show the seams (1848762163150867, 3208284609338683, 872472999120935); between House of Oils and Exide lie 7 m of open ground.
    'xcost2less': ((14014.6, 7571.3), (14004.8, 7568.2), (14000.2, 7582.7), (14010., 7585.8)), 'xysmandi': ((13991.2, 7563.9), (13986.6, 7578.4), (14000.2, 7582.7), (14004.8, 7568.2)),
    'xganesh': ((13986.2, 7578.9), (13989.9, 7565.8), (13985.2, 7564.5), (13981.5, 7577.6)), 'xgrillaffair': ((13981.5, 7577.6), (13985.2, 7564.5), (13977.2, 7562.2), (13973.5, 7575.4)),
    'xbulljeans': ((13973.5, 7575.4), (13977.2, 7562.2), (13971.8, 7560.7), (13968., 7573.8)),
    'xhouseofoils': ((15826.6, 7735.7), (15827.8, 7720.4), (15821.6, 7719.9), (15820.5, 7735.2)), 'xexide': ((15813.5, 7734.7), (15814.6, 7719.4), (15810., 7719.1), (15808.9, 7734.4)),
    # South side west of Capital, 7 February 2026 (1532563011148089 to 1933275770730487); no map has them. Booths of sheet metal before the ground of the TV Tower. guess: how deep they are, how far from the road.
    'xnaseeb': ((13893.6, 7543.2), (13888.7, 7541.2), (13886.2, 7547.6), (13891.3, 7549.6)),
    'xbabatyres': ((13888.5, 7541.1), (13880.3, 7537.7), (13878., 7543.2), (13886., 7546.8)),
    'xtyres2': ((13880., 7537.6), (13873.6, 7534.9), (13871.8, 7539.2), (13878., 7542.)),
    'xbooths1': ((13862., 7521.3), (13855., 7521.1), (13854.9, 7523.9), (13861.9, 7524.1)),
    'xbooths2': ((13852.2, 7521.1), (13834.5, 7520.), (13834.3, 7522.7), (13852., 7523.8)),
    # A hospital of six storeys in the gap between Maruti and Anand Clinic (1239793547331875, 1412005840036451). guess: how deep.
    'xkvnn': ((13760.6, 7400.3), (13770.9, 7406.3), (13781., 7389.), (13770.7, 7383.)),
    'h13666_7335': ((13659.2, 7339.), (13662.6, 7340.9), (13668.7, 7329.9), (13665.3, 7328.)),
    # Three fronts between the lane at x 14499 and Lawrence & Mayo on one outline of the map; its notch at x 14534 is the first of the two borders. guess: the second one, +-1 m.
    'xwinvision': ((14522., 7634.), (14533.8, 7634.), (14533.8, 7606.), (14523., 7606.)),
    'xluggage': ((14534., 7634.), (14540., 7634.), (14540., 7614.), (14534., 7614.)),
    'xsangeetha': ((14540.2, 7634.), (14545.4, 7634.), (14545.4, 7614.), (14540.2, 7614.)),
    # Low blocks on the footpath: toilets under a hoarding, toilets and lassi shops east of SBI Road. Along: +-2 m. guess: how deep they are.
    'xpriya': ((14511.5, 7649.0), (14525, 7651.6), (14525, 7648.9), (14511.5, 7646.3)),
    'xpayuse': ((14848.6, 7664.9), (14853.5, 7665.1), (14853.5, 7660.9), (14848.6, 7660.7)),
    # The low row of shops beside Royal Furniture, on one outline of the map with it.
    # Cotton Castle, 23 m wide from Bantia to Citi Eye; the maps have a third of it. guess: how deep it is.
    'xcottoncastle': ((14490.2, 7687.3), (14511.4, 7689.5), (14510.6, 7697.3), (14489.4, 7695.1)),
    # Low blocks on the southern footpath, seen on 7 February 2026: a black booth on four steps beside the footbridge, what it is for cannot be read; a public toilet in brown and cream before the terrace. guess: how deep they are.
    'xboothsouth': ((14746.0, 7693.1), (14755.0, 7693.4), (14755.0, 7696.6), (14746.0, 7696.3)),
    'xtoiletsouth': ((14212.0, 7607.5), (14221.0, 7609.8), (14221.0, 7613.4), (14212.0, 7611.1)),
    # Three houses that only the height map shows; pinned, because the photos name them.
    'xrefrigeration': ((14582.4, 7701.4), (14587., 7705.9), (14590.2, 7702.7), (14585.5, 7698.2)),
    'xpinkflats': ((14563.5, 7715.1), (14572.4, 7723.8), (14576.3, 7719.9), (14567.3, 7711.1)),
    'xwheelcare': ((14111.3, 7594.), (14116.2, 7594.7), (14114.6, 7604.5), (14110.2, 7603.8)),
    'xshetoilet': ((15649.5, 7713.1), (15658.5, 7713.4), (15658.5, 7716.1), (15649.5, 7715.8)),        # guess: how deep
    'xnewtower': ((16209., 7744.), (16215., 7744.), (16215., 7757.), (16209., 7757.)),        # missing on every map; guess: +-6 m along the road, how deep
    'xapolo': ((15601.9, 7667.4), (15609.3, 7667.7), (15609.6, 7661.7), (15602.2, 7661.4)),        # guess: how deep the yard before it is
    # North side east of the temple gateway, 14 July 2025; no map has them. guess: how deep they are; the toilets were seen +-4 m along, so they stand just east of the gateway.
    'xsriram': ((16085.9, 7670.9), (16094.3, 7672.6), (16096.6, 7661.), (16088.2, 7659.3)),
    'xtoilets2': ((16125., 7680.6), (16135., 7680.9), (16135.2, 7676.4), (16125.2, 7676.1)),
    'xcooldrinks': ((16158., 7681.9), (16162., 7682.), (16162.2, 7677.2), (16158.2, 7677.1)),
    'xwhiteshop': ((16165.5, 7681.9), (16170.5, 7682.), (16170.7, 7677.), (16165.7, 7676.9)),
    'xlowwhite': ((16289.6, 7672.), (16296.6, 7672.), (16296.6, 7664.5), (16289.6, 7664.5)),
    # The tower in bare concrete on the cleared fruit market (way 232953541, brownfield), at least 12 storeys in July 2025: three open ones below, nine and more above them. guess: its place +-15 m, its breadth, 13 storeys in all.
    'xmarketbase': ((16262., 7641.), (16334., 7643.), (16335., 7597.), (16263., 7595.)),
    'xpaytoilet': ((15974.2, 7677.2), (15978.2, 7677.3), (15978.4, 7672.3), (15974.4, 7672.2)),
    'xshahi': ((16003.8, 7677.), (16007.4, 7677.1), (16007.6, 7671.8), (16004., 7671.7)),
    'xnewlyborn': ((16010., 7674.), (16030.5, 7674.5), (16030.8, 7660.5), (16010.3, 7660.)),
    'xkanakadurga': ((15916., 7674.2), (15928.7, 7674.5), (15929., 7655.5), (15916.3, 7655.2)),
    'xoakley': ((14487.2, 7629.1), (14495.8, 7629.3), (14497.1, 7612.9), (14487.2, 7612.7)),
    'xlassi': ((14853.7, 7665.1), (14864.3, 7665.4), (14864.3, 7662.2), (14853.7, 7661.9))}
# Mapped outlines that stop 11 to 14 m short of the real front: the height map shows the same roof, at the same height, going on towards the highway, and photos show the front with nothing before it.
# K K Arcade, HIP, Croma. guess: that the western half of Croma, low in the height map of 2023 and five storeys in the photos, was built up to the same line.
FORWARD = {
    # The D'Cot building, six storeys with stairs at both ends, July 2025 (Mapillary 690510067322389); the maps and the height map of 2023 have two low houses there. guess: how deep it is.
    'veaa3936888': ((14063.4, 7518.6), (14082.9, 7523.6), (14087.3, 7506.), (14067.8, 7501.)),
    # Mohammedia Masjid stands about 10 m behind its green wall and gateway (dilsukhnagar-fronts/places.ts); the front 7 m of its outline are the yard.
    'w1237786890': ((13918.4, 7498.3), (13952.2, 7504.6), (13954.4, 7481.8), (13946.4, 7481.), (13946.3, 7482.3), (13937.3, 7481.2), (13936.3, 7485.2), (13931.4, 7484.4), (13931.7, 7481.), (13920.2, 7479.3), (13919.7, 7487.7), (13917.4, 7487.2)),
    'vc189208409': ((14471.9, 7622.8), (14482.7, 7623.), (14482.6, 7629.), (14486.6, 7629.1), (14486.8, 7598.2), (14476.8, 7598.), (14476.6, 7605.6), (14472.3, 7605.5)),
    've19a1988cd': ((15100., 7746.1), (15102.4, 7736.5), (15105., 7723.2), (15084.9, 7719.6), (15082.8, 7730.9), (15089.9, 7733.4), (15087.7, 7743.)),
    'w1096242656': ((14960.5, 7747.3), (14978.7, 7749.8), (14979.2, 7746.), (14981.5, 7745.5), (14983.5, 7727.9), (14982.3, 7713.7), (14962.3, 7712.3)),
    # The Swayamvar, Skechers and Crocs stand in the eastern 19 m; before the western part is a yard behind a yellow wall, with a white block of flats at the back ('xapolo'). Mapillary, ph4ni, 14 July 2025: 759237896677000 to 770500125407387.
    'w357321339': ((15609.5, 7675.5), (15628.4, 7676.3), (15629., 7662.5), (15610.1, 7661.7)),
    'w357036046': ((15403.8, 7758.6), (15460.4, 7760.3), (15461.3, 7727.9), (15404.7, 7726.2)),
}
# Houses that only the open height map shows and the photos name. Their outlines are kept here, or a changed neighbour would move them and their boards would be lost.
ROWS.update({
    'h16201_7676': ((16198.7, 7678.8), (16203.8, 7679.), (16203.9, 7672.9), (16198.8, 7672.7)),
    'h14031_7504': ((14023.3, 7507.2), (14036.2, 7509.7), (14038, 7500.3), (14025.2, 7497.8)),
    'h14166_7532': ((14157.2, 7539.4), (14172.4, 7542.3), (14175.7, 7525.2), (14160.5, 7522.2)),
    'h14601_7631': ((14598.2, 7637.1), (14602.7, 7637.2), (14603, 7624.2), (14598.5, 7624.1)),
    'h14643_7631': ((14640.1, 7637.7), (14644.6, 7637.9), (14645, 7624.4), (14640.5, 7624.2)),
    'h14072_7589': ((14063.1, 7590.5), (14080.3, 7593.7), (14081.5, 7587.3), (14064.3, 7584.1)),
    'h14518_7696': ((14512, 7695.7), (14519.3, 7701.7), (14524.1, 7696), (14516.8, 7689.9)),
    'h14875_7713': ((14868.9, 7718.1), (14881.4, 7718.5), (14881.8, 7708), (14869.3, 7707.6)),
    'h15486_7719': ((15481.6, 7722), (15491.1, 7722.2), (15491.2, 7716.7), (15481.7, 7716.5)),
    'h15537_7719': ((15530.6, 7722.4), (15546.1, 7722.6), (15546.2, 7717.1), (15530.7, 7716.9)),
    'h15550_7719': ((15546.6, 7722.7), (15562.1, 7722.9), (15562.2, 7717.4), (15546.7, 7717.2)),
    'h15653_7737': ((15651, 7746.4), (15656.5, 7746.5), (15656.7, 7728), (15651.2, 7727.9)),
    'h15725_7723': ((15721.3, 7726.3), (15728.8, 7726.3), (15728.8, 7718.8), (15721.3, 7718.8)),
    'h15835_7766': ((15827.9, 7787.6), (15840.4, 7788.2), (15842.8, 7743.8), (15830.3, 7743.1)),
    'h16022_7742': ((16016.3, 7745.8), (16027.4, 7746.1), (16027.6, 7739), (16016.5, 7738.7)),
    'h15727_7674': ((15723.4, 7677.8), (15730.9, 7678.1), (15731.1, 7669.6), (15723.7, 7669.3)),
    'h15755_7670': ((15751.9, 7679.2), (15757.4, 7679.4), (15758.1, 7661), (15752.6, 7660.7)),
    'h15863_7666': ((15860, 7673.4), (15866.5, 7673.6), (15866.9, 7657.1), (15860.4, 7656.9)),
    'h16102_7667': ((16094.8, 7672.7), (16111.3, 7676.), (16113.6, 7664.4), (16097.1, 7661.1)),     # 17 m long on the photos, the height map has 11
})
# Manepally goes on to x 15678, over a house that only the height map has; Hotel Vaibhav ends 2 m before the wine shop ('xkanakadurga'), which the map draws as one with it. Mapillary, 14 July 2025: 2473422953033025, 1422561012266216, 2591533191185195.
FORWARD.update({
    'vad41f46b99': ((15648., 7663.5), (15678., 7664.8), (15678.9, 7627.2), (15672.8, 7627.), (15672., 7623.6), (15648.6, 7622.6), (15647.4, 7648.)),
    # A building site behind blue tin; before its western side is a grille gate with two old trees (Mapillary 4203528703304976).
    'w357345056': ((15840.5, 7672.3), (15858.1, 7673.1), (15859.4, 7640.1), (15841.8, 7639.4)),
    'w357345774': ((15892.6, 7674.6), (15914.5, 7675.1), (15915.2, 7643.), (15894., 7642.), (15893., 7658.))})
# Open ground where the height map shows something: the parking yards before Rama Towers and Kotak, the yard of Jos Alukkas, the place behind 'xnewlyborn'.
CLEAR = (((15682., 7666.3), (15713.6, 7667.2), (15713.4, 7679.), (15682., 7678.)), ((15732.6, 7661.5), (15741.6, 7661.8), (15741.3, 7677.5), (15732.3, 7677.2)), ((15998.5, 7645.), (16021., 7645.), (16021., 7660.), (15998.5, 7660.)), ((15833.6, 7656.), (15840.3, 7656.), (15840.3, 7674.), (15833.6, 7674.)))
# Points of temples that fall into a house beside the temple: the rear of the police station, the neighbour of a small temple.
PLAIN = {'v83344f837e': 'office', 'va211876295': 'house'}
GROWN = {'w357310933': (238.2, 264.8, -21., -14.8)}
# Houses drawn by src/landmarks/dilsukhnagar-fronts, and how high they are over the street. Counted: storeys in the photos, at about 3.4 m each.
FRONTS = {
    'w357075819': 14., 'w357076144': 13.5, 'xframe': 17., 'w357076254': 10.4, 'w1571408306': 5.1, 'w357075420': 14.2, 'w776426334': 7.4, 'w1242159963': 8.4, 'w357166536': 11.5, 'w357166483': 17.4,
    'w357166527': 10.5, 'w357310846': 16.6, 'w357166502': 8.4, 'w357166514': 12.6, 'w357166468': 11.2, 'w357166533': 14.6, 'w357166525': 14.3, 'w357310833': 7.8, 'w357310933': 8.2, 'w357310974': 12.,
    'w357310900': 21., 'xjoyalukkas': 11., 'w357310836': 13.9, 'w357310944': 13.3, 'w357321645': 11.1, 'w357321288': 13.4, 'w357321243': 11.4, 'w357321339': 13.8,
    'v130a4d74fb': 19., 'w1096242656': 16.6, 'w357768488': 16., 'w357768603': 12.4, 'w776428760': 13., 'w776428761': 13.4, 'w776428762': 11.2, 've19a1988cd': 17.8, 'w776448512': 13.6, 'w776448514': 15.,
    'w357035822': 8.4, 'w357035925': 14.6, 'xlingala': 11.4, 'w357035969': 10.2, 'w357752783': 12.6, 'w357036135': 13.8, 'w1124104276': 12.2, 'w356551520': 14., 'w357036046': 22.7,
    'w357048670': 15.6, 'w356547368': 21.,
}
# The petrol station by the lake road that the map draws as a plot: no house is put under its roof.
FUEL = ((15794., 9344.), (15823., 9352.), (15819., 9366.), (15790., 9360.))
# The electricity substation, way 1467558696 (src/landmarks/dilsukhnagar-fronts/switchyard.ts).
SWITCHYARD = ((14081.3, 8179.7), (14121.2, 8168.8), (14126.2, 8193.7), (14116.2, 8197.7), (14120.4, 8212.), (14117.7, 8215.7), (14120.5, 8223.8), (14104.5, 8228.2), (14091.2, 8227.2))
# No house: the pavilion beside Raymond's Tomb, an outline from satellite pictures; drawn by the same folder.
PAVILION = {'vb444d2e202'}
# No house either: the TV Tower at Moosarambagh, an open lattice (dilsukhnagar-fronts/tower.ts). Number, middle, radius of its fenced plot.
TOWER = ('w629998450', 13816.9, 7577., 22.)
# The wall that is drawn as the front, where it is not the one nearest to the highway that looks at it: two corners of the outline, left to right for who looks at it.
EDGE = {}
# >>> lanes (houses the photos of the lanes show: new rows of shops, and outlines from the height map kept as they are)
ROWS.update({
    'xchinabazaar': ((15829.6, 7427.6), (15831.0, 7420.7), (15828.2, 7420.1), (15826.8, 7427.0)),
    'xgaddi1': ((14663.5, 7969.1), (14671.9, 7985.1), (14667.8, 7987.2), (14659.4, 7971.3)),
    'xgaddi2': ((14672.3, 7985.1), (14680.1, 7999.7), (14677.8, 8000.9), (14670.0, 7986.3)),
    'xgaddi3': ((14707.4, 8022.7), (14716.6, 8041.0), (14721.2, 8039.1), (14711.9, 8020.4)),
    'xgaddi4': ((14716.7, 8041.2), (14721.6, 8061.4), (14726.6, 8060.7), (14721.3, 8039.3)),
    'h15442_8025': ((15436.0, 8028.5), (15449.3, 8026.5), (15448.5, 8021.0), (15435.2, 8023.1)),
    'h15217_8179': ((15211.0, 8183.1), (15221.0, 8184.7), (15222.6, 8174.8), (15212.6, 8173.1)),
    'h15174_8146': ((15171.4, 8150.4), (15177.8, 8149.0), (15176.4, 8142.6), (15170.0, 8144.0)),
    'h15152_8040': ((15147.9, 8042.9), (15156.0, 8043.0), (15156.1, 8037.9), (15148.0, 8037.8)),
    'h15151_8026': ((15148.8, 8036.1), (15153.3, 8036.1), (15153.5, 8015.6), (15149.0, 8015.6)),
    'h15163_7955': ((15160.5, 7963.2), (15165.6, 7963.2), (15165.6, 7947.1), (15160.5, 7947.1)),
    'h15167_7939': ((15159.5, 7946.2), (15174.6, 7946.2), (15174.6, 7932.1), (15159.5, 7932.1)),
    'h15125_7873': ((15121.6, 7878.0), (15126.6, 7878.9), (15128.4, 7868.9), (15123.4, 7868.1)),
    'h15106_7865': ((15100.6, 7869.0), (15110.0, 7870.4), (15111.5, 7861.0), (15102.1, 7859.6)),
    'h15098_7862': ((15095.3, 7864.1), (15100.7, 7864.9), (15101.4, 7860.5), (15096.0, 7859.6)),
    'h15098_7853': ((15093.1, 7858.7), (15100.5, 7859.8), (15102.5, 7847.5), (15095.1, 7846.3)),
    'h15082_7737': ((15076.0, 7740.0), (15087.3, 7742.1), (15088.7, 7734.7), (15077.3, 7732.6)),
    'h15705_7788': ((15695.1, 7795.3), (15714.6, 7795.3), (15714.6, 7780.8), (15695.1, 7780.8)),
    'h15684_7891': ((15682.0, 7898.5), (15686.5, 7898.1), (15685.3, 7883.7), (15680.8, 7884.0)),
    'h14681_8015': ((14677.3, 8020.5), (14683.4, 8021.5), (14685.3, 8009.5), (14679.3, 8008.6)),
    'h14707_8068': ((14704.5, 8075.5), (14708.6, 8075.5), (14708.6, 8061.4), (14704.5, 8061.4)),
    'h14798_8348': ((14778.8, 8353.5), (14817.1, 8350.1), (14816.4, 8341.6), (14778.0, 8345.1)),
    'h14827_8348': ((14821.2, 8353.5), (14833.2, 8352.5), (14832.3, 8342.4), (14820.3, 8343.5)),
    'h15038_8357': ((15027.4, 8361.2), (15047.9, 8361.1), (15047.9, 8353.6), (15027.4, 8353.7)),
    'h15397_8360': ((15388.3, 8366.6), (15405.4, 8367.8), (15406.4, 8352.7), (15389.4, 8351.5)),
    'h15547_8882': ((15539.5, 8885.5), (15552.9, 8887.1), (15553.9, 8878.6), (15540.5, 8877.1)),
    'h15546_8845': ((15540.6, 8851.7), (15550.1, 8851.9), (15550.4, 8838.9), (15540.9, 8838.7)),
    'h15546_8832': ((15541.0, 8838.2), (15550.5, 8838.4), (15550.8, 8825.4), (15541.3, 8825.2)),
    'h15151_9473': ((15145.5, 9480.0), (15156.6, 9479.6), (15156.2, 9465.5), (15145.1, 9465.9)),
    'h15127_9499': ((15119.5, 9503.3), (15134.0, 9502.8), (15133.8, 9495.4), (15119.3, 9495.8)),
    'h15139_9640': ((15136.1, 9645.7), (15142.2, 9645.5), (15141.7, 9634.4), (15135.7, 9634.6)),
    'h15138_9660': ((15132.2, 9668.9), (15143.7, 9668.4), (15143.1, 9652.0), (15131.6, 9652.4)),
    'h15951_8046': ((15942.7, 8047.5), (15957.2, 8051.8), (15959.2, 8044.9), (15944.7, 8040.7)),
    'h14738_8329': ((14735.3, 8333.2), (14740.4, 8332.7), (14739.7, 8325.6), (14734.6, 8326.1)),
    'h14694_7987': ((14690.5, 7991), (14695.5, 7992), (14697.2, 7983.1), (14692.2, 7982.1)),
    'h14745_8140': ((14737.4, 8146.8), (14752.9, 8145.9), (14752.2, 8133.5), (14736.7, 8134.3)),
    'h15548_8759': ((15543.6, 8765.2), (15550.6, 8766.1), (15552.3, 8753.2), (15545.3, 8752.2)),
    'h15524_8821': ((15518.5, 8825.1), (15528.9, 8826.5), (15530.2, 8817.1), (15519.8, 8815.6)),
    'h15114_9411': ((15103.4, 9415.1), (15124.9, 9414.3), (15124.6, 9406.8), (15103.1, 9407.6)),
})
# <<< lanes
