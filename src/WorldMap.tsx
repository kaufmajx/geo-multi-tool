import { useState, useEffect } from "react";
import { MapContainer, TileLayer, GeoJSON } from "react-leaflet";
import type { Feature, Geometry } from "geojson";
import countries from "./data/2022_countries_10m.geojson?url";
import usa_states from "./data/2025_us_state_500k.geojson?url";

type CountryProps = {
  ISO_A3: string;
  NAME: string;
};

type USAStateProps = {
  NAME: string;
  STATEFP: string;
  STUSPS: string;
};

export default function WorldMap() {
  const [selectedIso, setSelectedIso] = useState<string | null>(null);
  const [data, setData] = useState<GeoJSON.FeatureCollection | null>(null);

  // useState(() => {
  //   fetch(countries)
  //     .then((res) => res.json())
  //     .then(setData);
  // });

  useEffect(() => {
    fetch(countries)
      .then((res) => res.json())
      .then(setData);
  });

  const style = (feature?: Feature<Geometry, CountryProps>) => ({
    fillColor:
      feature?.properties.ISO_A3 === selectedIso ? "#2b6777" : "#a8dadc",
    weight: 1,
    color: "#457b9d",
    fillOpacity: 0.6,
  });

  const onEachFeature = (
    feature: Feature<Geometry, CountryProps>,
    layer: L.Layer,
  ) => {
    layer.on("click", () => setSelectedIso(feature.properties.ISO_A3));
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
          key={selectedIso ?? "none"}
        />
      )}
    </MapContainer>
  );
}
