const PROPERTY_TYPES = {
  warehouse: {
    key: "warehouse",
    prefix: "WH",
    fileName: "warehouses.json",
    label: "Warehouse",
  },
  smallWarehouse: {
    key: "smallWarehouse",
    prefix: "SWH",
    fileName: "s-warehouses.json",
    label: "Small Warehouse",
  },
  pavillion: {
    key: "pavillion",
    prefix: "PA",
    fileName: "pavillions.json",
    label: "Pavillion",
  },
  parkingSpot: {
    key: "parkingSpot",
    prefix: "PS",
    fileName: "parking-spots.json",
    label: "Parking Spot",
  },
};

const PREFIX_TO_TYPE = Object.values(PROPERTY_TYPES).reduce((accumulator, type) => {
  accumulator[type.prefix] = type;
  return accumulator;
}, {});

module.exports = {
  PROPERTY_TYPES,
  PREFIX_TO_TYPE,
};
