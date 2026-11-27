
from pathlib import Path
import joblib
import pandas as pd
import streamlit as st

model, features, threshold = joblib.load(Path(__file__).with_name("model.joblib"))
st.title("Phishing benchmark demo")
upload = st.file_uploader("Upload the numeric benchmark CSV", type="csv")
if upload:
    data = pd.read_csv(upload)
    if set(features).issubset(data.columns):
        row = st.number_input("Row", min_value=1, max_value=len(data), value=1) if len(data) else None
        if row is not None:
            pred = model.predict_proba(data.iloc[[row - 1]][features])[0, 1] >= threshold
            st.write("Phishing" if pred else "Legitimate")
    else:
        st.error("The CSV must contain the benchmark features.")
