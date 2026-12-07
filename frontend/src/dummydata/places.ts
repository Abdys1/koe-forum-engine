export const worldMapImage = { url: "/images/icewinddale-map.jpg", alt: "A játékvilág térképe", width: 1500, height: 1060 };

export const places = [
  {
    id: 1,
    kind: "group" as const,
    name: "Szélfok",
    parentId: null,
    position: { x: 0.33, y: 0.566 },
    map: { url: "/images/szelfok-map.jpg", alt: "Szélfok térképe", width: 1058, height: 576 },
  },
  {
    id: 2,
    kind: "group" as const,
    name: "Nor Lothan",
    parentId: null,
    position: { x: 0.469, y: 0.592 },
    map: { url: "/images/norlothan-map.jpg", alt: "Nor Lothan térképe", width: 1058, height: 576 },
  },
  {
    id: 3,
    kind: "location" as const,
    name: "Városkapu",
    parentId: 1,
    position: { x: 0.1, y: 0.36 },
    description:
      "Szélfok északi kapuja, ahol a hágókról leereszkedő karavánok elsőként lépnek a városba. Az őrök minden szekeret átvizsgálnak, a kapu árnyékában pedig prémvadászok és zsoldosok lesik a jövevényeket.",
    imageUrl: "/images/szelfok.jpg",
  },
  {
    id: 4,
    kind: "location" as const,
    name: "Fogadó a Fehér Sirályhoz",
    parentId: 2,
    position: { x: 0.5, y: 0.52 },
    description:
      "A dokkok közelében álló, mindig nyüzsgő épület. Matrózok, kereskedők és kalandorok kedvelt találkozóhelye. Olcsó rum és gőzölgő halételek.",
    imageUrl: "/images/inn.jpg",
  },
  {
    id: 5,
    kind: "location" as const,
    name: "Tendonian erdőség",
    parentId: null,
    position: { x: 0.22, y: 0.79 },
    description:
      "A Világ Gerince lábánál húzódó, hóval borított fenyves. Fái között vadászok és favágók ösvényei kanyarognak, a sűrűjében pedig farkasfalkák és a hegyekből leereszkedő teremtmények tanyáznak.",
    imageUrl: "/images/dummybg6.jpg",
  },
];
