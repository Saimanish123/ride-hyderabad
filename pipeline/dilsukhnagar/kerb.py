"""What stands on the footpath of the highway, read off street photos (Mapillary, ph4ni, 14 July 2025, CC BY-SA 4.0; looked at, nothing copied in). South side: ph4ni, 7 February 2026, x worked out from the edges of the houses behind, +-3 m. Used by streets.py.

NORTH, SOUTH: (kind, x east in metres of the game, metres from the kerb). The photos' positions, 4 to 7 m apart, were moved by the 13 to 16 m by which the houses behind say that the phone lagged.
Along: +-2 m. guess: the distance from the kerb, +-0.7 m; the copperpods: the leaves and yellow flowers look like it."""

# A tree every 4 m on average between Moosarambagh junction and Legend Rinda Capital, their crowns closed over the footpath.
TREES_NORTH = (14029., 14041., 14048., 14053.5, 14058., 14062., 14067., 14071., 14081., 14085., 14089., 14094., 14098., 14102., 14106., 14111., 14116., 14120., 14125., 14130.5, 14136., 14140.5, 14146., 14150., 14155., 14159., 14173., 14178., 14186.,
               14194., 14204., 14212.5, 14219., 14238., 14247., 14251., 14255., 14259., 14263., 14268., 14273., 14277., 14282., 14287., 14291., 14296., 14300., 14304., 14308.,
               14335., 14336.5, 14342., 14350.5, 14355.5, 14376., 14388.6, 14410., 14415., 14419.4, 14423.6, 14428.3, 14446., 14451.5, 14457., 14463., 14478., 14480.5, 14487., 14491.,
               14543.6, 14549., 14553., 14564., 14573., 14579.5, 14585., 14588., 14606., 14638.7, 14644., 14648., 14692., 14715., 14719., 14725.5, 14729., 14734., 14768., 14787.)
# Five shelters in a row with advertisement boards on their roofs, the first one lettered Moosarambagh.
SHELTERS_NORTH = (14167., 14185., 14194.5, 14204.5, 14225.)
# The long shelter east of the lassi shops, glass and grey sheet, stands here as shelters in a row.
SHELTERS_SBI = (14867.5, 14872.5, 14877.5)
NORTH = [
    ('police_booth_hyd', 14032., 1.7),          # Hyderabad Traffic Police, its hoarding on top
    ('transformer_dp', 14044., 2.2),            # two poles with the transformer between them, before the motorcycle showroom
    ('bin_wet', 14050., 2.), ('bin_dry', 14051., 2.), ('bin_brown', 14052., 2.),      # red, blue and green in a frame
    ('bin_wet', 14096.3, 2.), ('bin_dry', 14097.3, 2.), ('bin_brown', 14098.3, 2.),
    ('lamp_single', 14078., 1.), ('lamp_single', 14092., 1.), ('lamp_single', 14134., 1.), ('lamp_single', 14178.5, 1.), ('lamp_single', 14210., 1.),
    ('bin_dry', 14177., 2.2), ('feeder_box', 14215., 2.4), ('coconut_cart', 14240.5, 2.2), ('coconut_cart', 14268.5, 2.2), ('coconut_cart', 14133.5, 2.2),
    ('sign_nopark', 14080., .8), ('stall_shut', 14235., 2.3), ('stall_shut', 14262.5, 2.3),
    # Between SBI Officers Colony Road and SBI Road.
    ('coconut_cart', 14362., 2.2), ('fruit_cart', 14377.5, 2.2), ('coconut_cart', 14345., 2.4), ('lamp_single', 14366.3, 1.), ('lamp_single', 14392.7, 1.), ('feeder_box', 14422., 2.4), ('feeder_box', 14393.5, 2.4),
    ('bin_dry', 14469., 2.), ('bin_wet', 14470., 2.), ('stall_shut', 14460., 2.4), ('lamp_single', 14494., 1.), ('lamp_single', 14533.7, 1.), ('lamp_single', 14555.6, 1.), ('lamp_single', 14569., 1.),
    ('stall_shut', 14694.5, 2.2), ('stall_shut', 14737., 2.4), ('stall_shut', 14739.7, 2.4), ('fruit_cart', 14796., 2.6), ('fruit_cart', 14819., 2.2), ('fruit_cart', 14824.5, 2.2),
    # West of Moosarambagh, both stairs of the station between them.
    ('stall_shut', 13608., 3.), ('stall_shut', 13614., 3.), ('fruit_cart', 13619., 3.), ('stall_shut', 13623., 3.), ('transformer', 13657., 2.5), ('stall_shut', 13719.5, 2.6), ('cabin', 13803., 3.), ('pole_tube', 13821., 1.), ('lamp_single', 13870., .8), ('pole_tube', 13907., .8),
    ('feeder_box', 13930., 1.6), ('pole_tube', 13931.5, 1.),
    # East of Dilsukhnagar station, x +-3 m. The solar mast before Fruit Market Lane stands here as a mast with a camera.
    ('pole_tube', 15648., 1.5), ('pole_tube', 15680., 1.5), ('pole_tube', 15706., 1.5), ('pole_tube', 15727., 1.5), ('pole_tube', 15761., 1.5), ('feeder_box', 15741., 2.), ('pole_tube', 15739.5, 1.5), ('pole_tube', 15742.5, 1.5), ('feeder_box', 15792., 2.),
    ('pole_tube', 15804., 1.5), ('tiffin_cart', 15800.5, 2.4), ('juice_stand', 15811., 2.4), ('fruit_cart', 15814., 2.4), ('barricade', 15820., 2.), ('barricade', 15824., 2.), ('barricade', 15828., 2.), ('pole_tube', 15837., 1.5), ('pole_tube', 15844., 1.5), ('pole_tube', 15850., 1.5),
    ('fruit_cart', 15835., 2.4), ('fruit_cart', 15846., 2.4), ('fruit_cart', 15876., 2.4), ('stall_shut', 15881., 2.6), ('fruit_cart', 15891., 2.4), ('cctv_pole', 15945.5, 1.), ('coconut_cart', 15951., 2.4), ('fruit_cart', 15960., 2.4),
    ('pole_tube', 15995., 1.5), ('pole_tube', 16015., 1.5), ('pole_tube', 16052., 1.5), ('pole_tube', 16078., 1.5), ('pole_tube', 16104., 1.5), ('cctv_pole', 16106., 1.), ('lamp_single', 16131., 1.), ('pole_tube', 16162., 3.), ('stall_shut', 16253.5, 3.), ('stall_shut', 16257., 3.), ('feeder_box', 16272., 2.),
]
# Fruit sellers under umbrellas before the tin fence and on the service road, 14 July 2025: x, metres north of the middle of the service road.
SELLERS = (16126.5, 16130., 16133.5, 16140.5, 16143.5, 16146.5, 16149.5, 16152.5, 16155.5)
SOUTH = [
    # West of Capital, 7 February 2026, x +-5 m.
    ('lamp_single', 13806., 1.), ('lamp_single', 13779., 1.), ('lamp_single', 13757., 1.), ('lamp_single', 13616., 1.), ('feeder_box', 13760.5, 3.), ('feeder_box', 13762., 3.), ('feeder_box', 13763.5, 3.), ('barricade', 13634., 1.2), ('barricade', 13630., 1.2), ('barricade', 13619., 1.2),
    ('transformer', 14882., 2.), ('stall_shut', 14875.5, 2.8), ('feeder_box', 14821., 2.), ('fruit_cart', 14816.5, 2.2), ('fruit_cart', 14813., 2.2), ('sign_parking', 14780.5, .9),
    ('fastfood', 14694.5, 2.4), ('barricade', 14662., 2.), ('pole_tube', 14636., 1.), ('sign_hospital', 14594.5, 1.), ('pole_tube', 14579., 1.5), ('stall_shut', 14534., 3.2), ('pole_tube', 14528., 1.), ('pole_tube', 14451., 1.5),
    ('tyre', 14452.5, 2.2), ('bench', 14433., 2.4), ('stall_shut', 14209.5, 2.6), ('sign_parking', 14178., .9), ('stall_shut', 14146., 2.), ('fastfood', 14003., 4.4), ('lamp_single', 14001.5, 1.6), ('pan_shop', 13923., 2.4),
    # East of Dilsukhnagar station.
    ('feeder_box', 15461., 2.), ('pole_tube', 15484., 1.), ('pole_tube', 15519., 1.), ('pole_tube', 15521.5, 1.), ('pole_tube', 15560., 1.), ('pole_tube', 15572., 1.), ('letter_box', 15550.5, 2.), ('feeder_box', 15549., 2.), ('feeder_box', 15546.8, 2.),
    ('cabin', 15614.8, 2.4), ('pole_tube', 15689., 1.5), ('transformer', 15733., 4.5), ('pole_tube', 15768., 1.5), ('pole_tube', 15771., 1.5), ('pole_tube', 15784.5, 1.5), ('transformer_dp', 15830., 2.2), ('pole_tube', 15849., 1.5),
    ('tea_stall', 15874.5, 2.6), ('fastfood', 15884., 2.8), ('bin_dry', 15888.5, 2.), ('feeder_box', 15911., 2.), ('lamp_single', 15897.5, 1.), ('lamp_single', 15917., 1.), ('lamp_single', 15929., 1.), ('bin_wet', 15952.5, 2.), ('stall_shut', 15964.3, 2.2),
    ('bin_dry', 16008., 1.6), ('tiffin_cart', 16011., 2.4), ('lamp_single', 16015., 1.), ('lamp_single', 16040.5, 1.), ('bin_dry', 16065.3, 1.8), ('bin_wet', 16066.4, 1.8), ('lamp_single', 16069.5, 1.), ('bin_dry', 16081.3, 1.8), ('lamp_single', 16126., 1.),
    ('bollard', 15933.5, 2.2), ('bollard', 15935., 2.2), ('bollard', 15936.5, 2.2), ('bollard', 15949.5, 2.2), ('bollard', 15951., 2.2), ('bollard', 15952.8, 1.), ('pole_tube', 15949., 2.8), ('pole_tube', 16009., 3.6),
]
# The closed glass shelter between J.C. Brothers and KLM, 34 m long, and the shelters lettered Shelter Code further west, 8 to 9 m long each.
SHELTERS_SOUTH = (13788., 13796.5, 14827.5, 14836.5, 14845.5, 14854.5, 14741.7, 14732., 14722.5, 14135., 14126., 14113.5,
                  15625., 15642.5, 15980.7, 16002.5, 16023.3, 16075.5, 16085.8)
SHORT = (14113.5, 15625., 15642.5, 16085.8)      # one bay instead of two
TREES_SOUTH = (13803., 13783., 13775., 13769., 13760., 13755., 13748., 13623., 13608., 14697., 14409., 14405., 14400., 14396., 14195., 14189., 14140., 14119., 14095., 14067., 14061., 14056., 13993.,
               15648., 15862.5, 15868., 15878., 15886.5, 15891., 15914.5, 15920., 15926., 15932.5, 15950., 15961.5, 15968., 15971., 15975., 15989., 15993., 16016.5, 16029.5, 16032., 16035., 16038., 16042., 16067.5, 16082.5)
# Trees in round red planters between highway and service road, and the ones before the stairs of Chaitanyapuri station. North side, same drive: x, metres from the kerb.
TREES_EAST = ((13601., 2.6), (13610., 2.6), (13618., 2.6), (13627., 2.6), (13636., 2.6), (13641., 2.6), (13661., 2.6), (13691., 2.8), (13723., 2.8), (13729., 2.8), (13797., 3.4), (13809., 3.4),
              (15625., 3.), (15631.2, 3.2), (15796., 3.), (15872., 3.), (15943., 3.), (15953., 3.), (15957., 3.), (15975., 3.), (15984., 3.), (16000., 3.), (16008., 3.), (16013., 3.), (16020., 3.), (16035., 3.), (16050., 3.), (16062., 3.), (16073., 3.), (16098., 3.),
              (16140., 3.), (16147., 2.), (16155., 6.), (16168., 7.), (16192., 3.), (16250., 4.), (16315., 6.), (16322., 4.), (16329., 4.), (16334., 4.))
# Four shelters in a row before Dadu's and Hotel Vaibhav, blue roofs with advertisement boards on them.
SHELTERS_EAST = (15898.5, 15908., 15924.5, 15940., 13650.)
# Steel railings on the kerb: side, from, to. East of Chaitanyapuri's stairs the photos show an opening at x 16349.
RAILS = (('N', 13665., 13805.), ('N', 16136., 16338.), ('S', 16104., 16338.), ('S', 13612., 13757.))
# Big old trees behind the service road east of Chaitanya Puri Main Road, 14 July 2025 (4203528703304976, 2239321799918895): x, z, size. guess: the kinds, and their places +-3 m.
TREES_BACK = (('neem', 15835.2, 7668., 1.25), ('neem', 15838.6, 7662., 1.2), ('neem', 15980.6, 7674., 1.15), ('neem', 15972., 7668.5, 1.2), ('neem', 16121., 7678.5, 1.3), ('peepal', 16264., 7668., 1.1), ('neem', 16272., 7666., 1.2), ('neem', 16281., 7667., 1.15))
# Hedges behind the railing at the kerb: bougainvillea west of Kalyan, green before Shalini. From, to.
HEDGES = ((13665., 13705., ('tecoma', 'oleander')), (16105., 16118., ('bougpink', 'bougwhite')), (16127., 16165., ('bougpink', 'bougwhite')), (16316., 16338., ('oleander',)))
# Areca palms in the bed before the retaining wall. Seen at the first eleven places; guess: the rest, one every 4 m, where the photos show the bed planted.
PALMS = (14306., 14280., 14271., 14266., 14263., 14256., 14251., 14246., 14301., 14297.5, 14276., 14311., 14315., 14319., 14323., 14327., 14331., 14335., 14339., 14343., 14347., 14351., 14355., 14359., 14363., 14367., 14371., 14375., 14379.)
# The nose of the median of Moosarambagh Road: red posts and barricades between its left half and State Bank of India.
POSTS = [('post_red', 14021.4, z) for z in (7510., 7512.5, 7515.)]
# In the lanes, read off Mapillary photos (docs/research/areas/dilsukhnagar.md, "Lanes"), +-3 m: kind, x, z; they turn to the lane beside them.
LANES = [
    # Vv Nagar Road, 10 November 2018
    ('pole_psc', 15419., 8036.), ('pole_psc', 15366., 8054.), ('pole_psc', 15347., 8050.), ('pole_psc', 15322., 8100.),
    # Konark Theatre Road, 10 November 2018
    ('transformer', 15182., 8128.), ('pole_psc', 15184., 8131.), ('garbage_heap', 15180., 8125.), ('pole_psc', 15158., 8085.), ('feeder_box', 15158., 8087.), ('pole_psc', 15156., 8098.), ('pole_psc', 15167., 8089.), ('pole_psc', 15166., 8060.),
    ('pole_psc', 15163., 8028.), ('pole_psc', 15163., 7983.), ('pole_psc', 15162., 7962.), ('pole_psc', 15148., 8012.), ('pole_psc', 15150., 7955.),
    ('veg_cart', 15164., 8093.), ('banana_table', 15155., 8050.), ('coconut_cart', 15163., 7967.), ('veg_cart', 15160., 7945.), ('veg_cart', 15139., 7897.), ('veg_cart', 15135., 7894.), ('veg_cart', 15131., 7891.),
    ('fruit_cart', 15086., 7735.), ('fruit_cart', 15084., 7728.),
    # Gaddiannaram Main Road, 6 February 2021
    ('transformer', 14607., 7885.), ('sign_school', 14553., 7790.), ('sign_hump', 14712., 8050.), ('sign_hump', 14728., 8240.), ('pylon', 14722., 8175.), ('lamp_mast', 14648., 7910.), ('pan_shop', 14722., 8228.),
    ('bin_wet', 14481., 7727.), ('bin_dry', 14483., 7729.), ('bin_wet', 14485., 7731.), ('feeder_box', 14478., 7723.), ('fruit_cart', 14724., 8168.), ('tiffin_cart', 14725., 8176.), ('veg_cart', 14726., 8183.),
    # Chaitanya Puri Main Road, 11 May 2020
    ('pole_psc', 15832., 7421.), ('pole_psc', 15833., 7397.), ('pole_psc', 15836., 7378.), ('pole_psc', 15842., 7335.), ('pole_psc', 15847., 7303.), ('pole_psc', 15861., 7287.), ('transformer', 15862., 7289.), ('pole_psc', 15864., 7238.),
    ('pole_psc', 15866., 7212.), ('fruit_cart', 15837., 7383.), ('banana_table', 15842., 7340.), ('banana_table', 15847., 7300.), ('tiffin_cart', 15838., 7376.), ('bin_dry', 15843., 7336.),
    ('pole_psc', 16077., 7069.), ('feeder_box', 16075., 7069.), ('pole_psc', 16029., 7063.), ('pole_psc', 15977., 7053.), ('pole_psc', 15990., 7066.), ('pole_psc', 15964., 7062.), ('pole_psc', 15926., 7060.),
    ('bin_dry', 15975., 7054.), ('bin_dry', 15988., 7064.),
    # Madhurapuri, 8 March 2020
    ('pole_psc', 14797., 7871.), ('pole_psc', 14768., 7829.), ('pole_psc', 14734., 7822.),
    # SBI Road, Vv Nagar Road, February and March 2020
    ('pole_psc', 14962., 7400.), ('pole_psc', 14964., 7385.), ('pole_psc', 14965., 7372.), ('veg_cart', 14968., 7428.), ('pole_psc', 15688., 7742.), ('pole_psc', 15688., 7762.), ('pole_psc', 15688., 7793.), ('pole_psc', 15688., 7812.),
    ('pole_psc', 15688., 7838.), ('pole_psc', 15700., 7765.), ('pole_psc', 15700., 7797.), ('pole_psc', 15700., 7815.), ('pole_psc', 15700., 7838.), ('pole_psc', 15682., 7990.), ('feeder_box', 15680., 7989.), ('pole_psc', 15668., 7988.),
    ('pole_psc', 15463., 7768.), ('pole_psc', 15477., 7785.), ('pole_psc', 15477., 7772.),
    # Gaddiannaram to P and T Colony, 6 February 2021
    ('transformer', 14832., 8338.), ('transformer', 14950., 8368.), ('transformer', 15118., 8353.), ('transformer', 15243., 8367.), ('transformer', 15341., 8370.), ('transformer', 15541., 8433.), ('transformer', 15606., 8930.),
    ('tiffin_cart', 15605., 8937.), ('fruit_cart', 15608., 8943.), ('veg_cart', 15613., 8951.), ('mirchi_cart', 15620., 8960.), ('chaat_cart', 15628., 8970.), ('fruit_cart', 15636., 8981.), ('juice_stand', 15204., 8365.),
    # Bhagya Nagar, the loop south of the highway, 2020 and 2021
    ('transformer', 15930., 8073.), ('transformer', 15930., 8077.), ('veg_cart', 15946., 7748.), ('flower_stall', 15947., 7742.), ('pole_psc', 16205., 7848.), ('feeder_box', 16100., 8107.), ('auto_stand', 16220., 7770.), ('fruit_cart', 14380., 7872.),
    # Silk street, the southern colonies, 2020 to 2025
    ('transformer', 15568., 8670.), ('transformer', 16170., 8945.), ('feeder_box', 15140., 9402.), ('transformer', 14462., 6992.),
]
LANE_TREES = [
    ('neem', 15316., 8096., .85), ('neem', 15322., 8121., .7), ('neem', 15449., 8036., .6), ('gulmohar', 15440., 8038., .6), ('neem', 15405., 8048., .9), ('neem', 15383., 8045., .65), ('neem', 15352., 8047., .65), ('neem', 15198., 8139., .7),
    ('neem', 15157., 8058., .7), ('neem', 15157., 8052., .7), ('neem', 15165., 8040., .95), ('neem', 15153., 7996., .75), ('neem', 15151., 7985., .95), ('neem', 15118., 7882., .85), ('neem', 15112., 7882., .85), ('neem', 15086., 7815., 1.15),
    ('neem', 15072., 7746., .7), ('neem', 15072., 7755., .7), ('neem', 15072., 7764., .7), ('neem', 15056., 7738., .7), ('neem', 15056., 7750., .7), ('neem', 15056., 7762., .7),
    ('neem', 14714., 8054., .85), ('neem', 14723., 8162., .9), ('neem', 14724., 8188., .9), ('peepal', 14665., 7925., .95), ('neem', 14712., 7803., 1.), ('neem', 14716., 7798., 1.), ('neem', 14708., 7809., 1.),
    ('neem', 15841., 7354., .6), ('neem', 15841., 7361., .6), ('neem', 15841., 7368., .6), ('neem', 15842., 7337., .6), ('neem', 15870., 7240., .7), ('neem', 16100., 7066., .7), ('neem', 16043., 7064., .65), ('neem', 16032., 7064., .65), ('neem', 16022., 7062., .65), ('neem', 16015., 7062., .65),
    ('neem', 14962., 7412., .9), ('neem', 14972., 7402., 1.), ('neem', 14963., 7392., .9), ('neem', 15699., 7838., 1.15), ('neem', 15699., 7845., 1.15), ('neem', 15687., 7775., .95), ('neem', 15656., 7990., .7),
    ('neem', 15476., 7792., .9), ('neem', 15476., 7788., .9), ('neem', 15476., 7783., .9), ('neem', 15476., 7762., .9), ('neem', 15068., 8370., .9), ('neem', 15076., 8370., .9), ('raintree', 15618., 8945., 1.), ('raintree', 15412., 8930., 1.),
    ('neem', 16170., 7893., .7), ('neem', 16177., 7893., .7), ('neem', 16184., 7893., .7), ('neem', 16190., 7893., .7), ('neem', 16203., 7862., .95), ('neem', 16206., 7855., .95), ('raintree', 15941., 7808., 1.), ('neem', 15952., 7722., .6),
    ('neem', 14760., 7106., 1.25),
    ('raintree', 14461., 6932., .9), ('raintree', 14461., 6943., .9), ('raintree', 14461., 6954., .9), ('raintree', 14461., 6965., .9), ('raintree', 14461., 6975., .9),
]
