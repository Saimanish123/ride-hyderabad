# The train of Hyderabad Metro

Modelled in `src/traffic/train.ts`. Grades as in `metro-stations.md`: **M** published or measured, **C** counted on a photograph, **E** estimated by scale from a photograph, **G** guess.
Scale on the photographs: the car is 2.9 m wide. Places on the nose are good to about 4 cm, places along the car to about 15 cm.

## Facts
| What | Value | Grade, source |
|---|---|---|
| Set | 3 cars: cab car, middle car, cab car (DMC-TC-DMC) | M, ltmetro.in, page on the rolling stock |
| Length, width | cars 22 m long, 2,900 mm wide, 330 passengers a car | M, railwaygazette.com, order for the trains (38778) |
| Length over couplers | 22.6 m; the game leaves 0.6 m between two cars | E, one secondary page |
| Height | 3.85 m over the rail to the top of the roof's skirt | E, a secondary page says 3.8 m |
| Doors | 4 a side and car, two leaves each, hung outside the wall, slide apart | M for the kind (ltmetro.in), C for the number |
| Doors, places | middles 5.16 m apart | E |
| Wider than the body | round cameras that look back at both sides of the cab, 3.0 m over the rail; an orange lamp over every door | C for what, E for the size |
| Windows | 3 large ones between the doors, a narrow one at the ends | C |
| Skin | bare steel or aluminium with vinyl on it | M, ltmetro.in |
| Roof | two air conditioners over the saloon, a smaller one over the cab; two pantographs on the middle car | M for the air conditioners, C for their places |
| Bogies | without bolster, air springs, at most 17 t an axle | M, ltmetro.in |
| Colours | light blue edge of the roof that runs down round the nose; red, green and blue line from the first door to the nose; black windscreen | C |
| Lamps | amber text over the windscreen and in one window a side; number of the set in red on the nose | C |

## Guesses
Length of the bogies and what lies between them (14.8 m, 2.3 m, wheels 0.86 m), which box hangs where below the floor, lengths of the pantograph's arms, the wire at 5.0 m, who stands and sits inside, what the end of the middle car looks like behind the gangway.

## Left out
Advertising on the trains, the operator's round badge and every other logo (rule on brands in CLAUDE.md).

## Photographs looked at (not shipped, nothing copied from them)
| File on Wikimedia Commons | Author | Licence | Used for |
|---|---|---|---|
| Hyderabad Metro Train Arriving at Tarnaka Metro Station in Hyderabad, Telangana, India.jpg | Mohammad Anees Qamar | CC BY 4.0 | nose, lamps, number |
| Hyderabad Metro train at Tarnaka Metro Station, Telangana, India.jpg | Mohammad Anees Qamar | CC BY 4.0 | side, doors |
| Metro train arriving at Secunderabad West metro station.jpg | Ravi Dwivedi | CC BY-SA 4.0 | nose |
| Hyderabad Metro Blue Line 14042019.jpg | Nikhil B | CC BY 3.0 | side, doors, windows |
| Hyderabad Metro at Uppal 01, 02, 03.jpg | Adityamadhav83 | CC BY-SA 4.0 | roof, bogies, boxes below the floor |
| Hyderabad Metro Train Trail run.jpg | Ajaybanbi | CC BY-SA 4.0 | roof from above |
| Hyderabad Metro Train Coach.jpg, Inside Hyderabad metro coach.jpg | Adbh266, రహ్మానుద్దీన్ | CC BY-SA 4.0 | inside |

## In the game
`metro-cab` and `metro-mid` in three levels, cars with one side open for the platform, their eight leaves, and the lettering, all in the library of `src/traffic`. Two bogies on the line hold each car (`src/traffic/index.ts`).
Trains at rest in the depot: `src/areas/miyapur/stabled.ts`. Sizes and the cost of the levels are checked by `tests/traffic-train.test.ts`.
