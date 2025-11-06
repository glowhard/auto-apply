/**
 * builds a map from an array of objects based on a specified field's value
 * @param {Array} arr - array of objects
 * @param {string} fieldName - object key to use as map key
 * @returns {Object} - map with field values as keys
 */
const buildMapByFieldValue = (arr, fieldName) => {
  return arr.reduce((map, item) => {
    if (item[fieldName] !== undefined) {
      map[item[fieldName]] = item;
    }
    return map;
  }, {});
};

/**
 * builds a map of lists from an array of objects based on a specified field's value
 * @param {Array} arr - array of objects
 * @param {string} fieldName - object key to use as map key
 * @returns {Object} - map with arrays as values
 */
const buildListMapByFieldValue = (arr, fieldName) => {
  return arr.reduce((map, item) => {
    if (item[fieldName] !== undefined) {
      if (!map[item[fieldName]]) {
        map[item[fieldName]] = [];
      }
      map[item[fieldName]].push(item);
    }
    return map;
  }, {});
};

/**
 * gets unique field values from an array of objects
 * @param {Array} arr - array of objects
 * @param {string} fieldName - field name to extract unique values from
 * @returns {Array} - array of unique field values
 */
const getUniqueFieldValues = (arr, fieldName) => {
  return [...new Set(arr.map((item) => item[fieldName]).filter(Boolean))];
};

/**
 * chunks an array into smaller arrays of a specified size
 * @param {Array} array - array to chunk
 * @param {number} size - chunk size
 * @returns {Array[]} - array of chunks
 */
const chunkArray = (array, size) => {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
};

/**
 * counts occurrences of items in an array and updates a map
 * @param {Array} items - array of items to count
 * @param {Map} map - map to store counts
 * @param {Function} keyExtractor - function to extract key from item
 * @param {Function} [incrementBy=() => 1] - function to determine increment value
 */
const countOccurrences = (items, map, keyExtractor, incrementBy = () => 1) => {
  items.forEach((item) => {
    const key = keyExtractor(item);
    map.set(key, (map.get(key) || 0) + incrementBy(item));
  });
};

/**
 * shuffles an array using Fisher-Yates algorithm
 * @param {Array} array - array to shuffle
 * @returns {Array} - shuffled array
 */
const shuffleArray = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

/**
 * groups array items by a specified key
 * @param {Array} array - array to group
 * @param {Function} keyExtractor - function to extract key from item
 * @returns {Object} - grouped items
 */
const groupBy = (array, keyExtractor) => {
  return array.reduce((groups, item) => {
    const key = keyExtractor(item);
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(item);
    return groups;
  }, {});
};

/**
 * removes duplicate items from an array based on a key
 * @param {Array} array - array to deduplicate
 * @param {Function} keyExtractor - function to extract key from item
 * @returns {Array} - deduplicated array
 */
const deduplicateByKey = (array, keyExtractor) => {
  const seen = new Set();
  return array.filter((item) => {
    const key = keyExtractor(item);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
};

module.exports = {
  buildMapByFieldValue,
  buildListMapByFieldValue,
  getUniqueFieldValues,
  chunkArray,
  countOccurrences,
  shuffleArray,
  groupBy,
  deduplicateByKey,
};
