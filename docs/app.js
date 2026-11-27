async function loadDemo() {
  const load = async file => {
    const response = await fetch(file);
    if (!response.ok) throw Error(file);
    return response.json();
  };
  const [model, data] = await Promise.all([load('model.json'), load('benchmark.json')]);
  const suffixResponse = await fetch('suffix-list.txt');
  if (!suffixResponse.ok) throw Error('suffix list');
  const publicList = (await suffixResponse.text()).split('// ===BEGIN PRIVATE DOMAINS===')[0];
  const rules = new Set();
  for (const line of publicList.split(/\r?\n/)) {
    const rule = line.trim();
    if (!rule || rule.startsWith('//')) continue;
    const prefix = rule.match(/^(?:!|\*\.)/)?.[0] || '';
    rules.add(prefix + new URL('http://' + rule.slice(prefix.length)).hostname);
  }
  const address = document.querySelector('#address');
  const verdict = document.querySelector('#verdict');
  const explanation = document.querySelector('#explanation');
  address.addEventListener('input', () => { verdict.textContent = ''; explanation.textContent = ''; });
  document.querySelector('#url-form').addEventListener('submit', event => {
    event.preventDefault();
    try {
      const probability = score(model, extractURL(address.value, rules));
      verdict.textContent = probability >= 0.46 ? 'Likely phishing' : 'Likely legitimate';
      explanation.textContent = 'Phishing score ' + probability.toFixed(4) + ' · Decision threshold 0.46';
    } catch (error) {
      verdict.textContent = 'Check the address';
      explanation.textContent = error.message;
    }
  });
  document.querySelector('#check').disabled = false;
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
loadDemo().catch(() => { document.querySelector('#verdict').textContent = document.querySelector('#result').textContent = 'Could not load the model. Refresh to try again.'; });

