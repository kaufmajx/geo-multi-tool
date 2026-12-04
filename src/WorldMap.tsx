import { useState, useEffect } from "react";
import { MapContainer, TileLayer, GeoJSON } from "react-leaflet";
import type { Feature, Geometry } from "geojson";
import countries from "./data/2022_countries_10m.geojson?url";
import usa_states from "./data/2025_us_state_500k.geojson?url";



const LEVELS = {
  CONTINENT: "continent",
  COUNTRY: "country",
  STATE: "state",
  COUNTY: "county",
  CITY: "city",
} as const;

type Levels = (typeof LEVELS)[keyof typeof LEVELS];

const nextLevelMap: Partial<Record<Levels, Levels>> = {
  [LEVELS.CONTINENT]: LEVELS.COUNTRY,
  [LEVELS.COUNTRY]: LEVELS.STATE,
  [LEVELS.STATE]: LEVELS.COUNTY,
  [LEVELS.COUNTY]: LEVELS.CITY,
};

type CountryProps = {
  ISO_A3: string;
  NAME: string;
  next_level: Levels;
};

type USAStateProps = {
  NAME: string;
  STATEFP: string;
  STUSPS: string;
};

type BreadcrumbEntry = { level: Levels; id: string };

export default function WorldMap() {
  // const [selectedIso, setSelectedIso] = useState<string | null>(null);
  const [data, setData] = useState<GeoJSON.FeatureCollection | null>(null);

  const [currentStack, setCurrentStack] = useState<Array<BreadcrumbEntry>>([
    { level: "country", id: "USA" },
  ]);

  function drillInto(newLevel: Levels | undefined, newId: string) {
    let newStack = undefined
    let newEntry = undefined
    
    if (newLevel == undefined) {
      newEntry = currentStack.pop()
      newEntry = { level: newEntry?.level, id: newId };
      newStack = [...currentStack, newEntry];
    } else {
      newEntry = { level: newLevel, id: newId };
    }
    
    newStack = [...currentStack, newEntry];
    setCurrentStack(newStack);
  }

  function currLevel() {
    return currentStack.slice(-1)[0];
  }

  function goBack() {
    let newStack = currentStack;
    if (currLevel().level != LEVELS.COUNTRY) {
      newStack = currentStack.slice(0, -1);
    }
    setCurrentStack(newStack);
  }

  function nextLevel(): Levels | undefined {
    const level = currLevel();
    const nextLevel = nextLevelMap[level.level as Levels];

    return nextLevel;
  }

  useEffect(() => {
    fetch(countries)
      .then((res) => res.json())
      .then(setData);
  }, []);

  const style = (feature?: Feature<Geometry, CountryProps>) => ({
    fillColor:
      feature?.properties.ISO_A3 === currLevel().id ? "#2b6777" : "#a8dadc",
    weight: 1,
    color: "#457b9d",
    fillOpacity: 0.6,
  });

  const onEachFeature = (
    feature: Feature<Geometry, CountryProps>,
    layer: L.Layer,
  ) => {
    layer.on("click", () => drillInto(nextLevel(), feature.properties.ISO_A3));
  };

  return (
    <MapContainer
      center={[37.4387389, -79.1845201]}
      zoom={4}
      minZoom={2}
      style={{ height: "100vh", width: "100%" }}
      worldCopyJump
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {data && (
        <GeoJSON
          data={data}
          style={style}
          onEachFeature={onEachFeature}
          key={currLevel().id ?? "none"}
        />
      )}
    </MapContainer>
  );
}
