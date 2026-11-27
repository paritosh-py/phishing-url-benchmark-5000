async function loadDemo() {
  const load = async file => {
    const response = await fetch(file);
    if (!response.ok) throw Error(file);
    return response.json();
  };
  const [model, data] = await Promise.all([load('model.json'), load('benchmark.json')]);
  function predict(event) {
    event?.preventDefault();
    const values = data.rows[document.querySelector('#row').valueAsNumber - 1];
    const probability = score(model, values);
    document.querySelector('#result').textContent = probability >= 0.46 ? 'Phishing' : 'Legitimate';
    document.querySelector('#stats').textContent = 'Phishing score ' + probability.toFixed(4) + ' · Decision threshold 0.46 · Recorded label: ' + (values[38] ? 'Phishing' : 'Legitimate');
    const list = document.querySelector('#features');
    list.replaceChildren();
    data.features.forEach((feature, index) => {
      const term = document.createElement('dt'), description = document.createElement('dd');
      term.textContent = feature; description.textContent = values[index];
      list.append(term, description);
    });
  }
  document.querySelector('#form').addEventListener('submit', predict);
  document.querySelector('#row').addEventListener('input', () => {
    document.querySelector('#result').textContent = 'Ready to predict';
    document.querySelector('#stats').textContent = '';
    document.querySelector('#features').replaceChildren();
  });
  document.querySelector('#run').disabled = false;
  predict();
}
loadDemo().catch(() => { document.querySelector('#result').textContent = 'Could not load the model. Refresh to try again.'; });
