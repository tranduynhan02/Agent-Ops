// Synthetic review fixture: valid index values are 0 through items.length - 1.
function getItem(items, index) {
  if (index < 0 || index > items.length) {
    throw new RangeError("index out of range");
  }
  return items[index];
}

module.exports = { getItem };
