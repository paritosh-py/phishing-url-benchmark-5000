# Phishing URL benchmark

Input: Phishing_URL_Dataset_5000.zip in My Drive. Model seed: 42. Split seed: 2026.
The Colab notebook loads the 5,000-row sample, runs grouped training folds and evaluates the holdout.
This revised grouped holdout uses previously studied benchmark rows.
The demo runs with streamlit run app.py and accepts a benchmark feature CSV.
The balanced dataset and its scores do not represent deployment prevalence.

## Verified benchmark run

Training rows: 4,015. Held-out rows: 985. XGBoost decision threshold: 0.46.

- Test accuracy: 82.34%
- Balanced accuracy: 82.33%
- Macro F1: 82.33%
- Phishing precision: 82.17%
- Phishing recall: 82.17%
- ROC AUC: 0.8859

These results come from rerunning the notebook code with the dataset archive included here. The held-out split uses previously studied benchmark rows.

Upload the included input ZIP to the root of My Drive and run the included Colab notebook from top to bottom. For the Streamlit demo, install the packages in requirements.txt before launching the app.

## Live demo and verification

[Open the interactive benchmark demo](https://paritosh-py.github.io/phishing-url-benchmark-5000/). Paste an HTTP(S) address and select Check URL. The browser extracts 38 lexical features locally without fetching the destination. International hostnames require Punycode and non-ASCII paths require percent encoding. The expandable benchmark section also accepts any of the 985 revised holdout records. The browser evaluates the saved XGBoost trees locally on the 38 numeric inputs. The recorded label is displayed separately. Raw URL entry is also available in the Colab notebook.

To regenerate the browser assets from this submission, use Node.js and run `node export-model.cjs` followed by `node verify.cjs` in the repository root. Verification checks all 985 rows against the published confusion counts (410 true negatives, 87 false positives, 87 false negatives, 401 true positives). The browser inputs are complete numeric benchmark records.

Use the inner dataset archive for the notebook. The top-level CSV records the revised split. The submitted aggregate tables and plots describe this internal benchmark. The source feeds and original labeling procedure are undocumented in this package.

