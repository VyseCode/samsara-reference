export interface RouteFixture {
  id: string;
  name: string;
  origin: string;
  destination: string;
  distanceMiles: number;
  durationMinutes: number;
  waypoints: Array<{ latitude: number; longitude: number; label?: string }>;
}

export const routeFixtures: RouteFixture[] = [
  {
    id: "bay-delivery",
    name: "Bay Bridge delivery",
    origin: "SoMa depot, San Francisco",
    destination: "Uptown, Oakland",
    distanceMiles: 12.8,
    durationMinutes: 34,
    waypoints: [
      { latitude: 37.776, longitude: -122.41, label: "SoMa" },
      { latitude: 37.789, longitude: -122.397 },
      { latitude: 37.798, longitude: -122.377, label: "Bay Bridge" },
      { latitude: 37.804, longitude: -122.271, label: "Uptown" },
    ],
  },
  {
    id: "east-bay-loop",
    name: "East Bay service loop",
    origin: "Emeryville service yard",
    destination: "Berkeley North",
    distanceMiles: 8.6,
    durationMinutes: 27,
    waypoints: [
      { latitude: 37.832, longitude: -122.286, label: "Emeryville" },
      { latitude: 37.841, longitude: -122.274 },
      { latitude: 37.855, longitude: -122.27, label: "Berkeley" },
      { latitude: 37.872, longitude: -122.273, label: "Berkeley North" },
    ],
  },
  {
    id: "peninsula-supply",
    name: "Peninsula supply run",
    origin: "Mission depot, San Francisco",
    destination: "San Mateo warehouse",
    distanceMiles: 18.4,
    durationMinutes: 42,
    waypoints: [
      { latitude: 37.76, longitude: -122.415, label: "Mission" },
      { latitude: 37.735, longitude: -122.39 },
      { latitude: 37.66, longitude: -122.38, label: "South SF" },
      { latitude: 37.563, longitude: -122.323, label: "San Mateo" },
    ],
  },
];
