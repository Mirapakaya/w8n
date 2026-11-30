// In-memory master lookup hash map for simplicity.
// In a real production environment, this would be backed by Redis or a dedicated indexing channel.
const indexMap = new Map();

export const setIndex = (key, value) => {
  indexMap.set(key, { ...value, timestamp: Date.now() });
};

export const getIndex = (key) => {
  return indexMap.get(key);
};

export const deleteIndex = (key) => {
  indexMap.delete(key);
};

export const getAllIndexes = () => {
  return Array.from(indexMap.entries());
};
