function score(model, features) {
  let margin = Math.log(model.base / (1 - model.base));
  for (const tree of model.trees) {
    let node = 0;
    while (tree.left[node] >= 0) {
      const feature = Math.fround(features[tree.feature[node]]);
      node = feature < tree.cut[node] ? tree.left[node] : tree.right[node];
    }
    margin += tree.cut[node];
  }
  return 1 / (1 + Math.exp(-margin));
}
if (typeof module !== 'undefined') module.exports = score;
