"""
AiMedScan — Model Training Script
Run this ONCE before starting app.py:
    python train_model.py
"""

import pandas as pd
import numpy as np
import pickle
import json
import os
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

# ── Paths ─────────────────────────────────────────────────────────────────────
BASE_DIR   = os.path.dirname(os.path.abspath(__file__))
DATA_PATH  = os.path.join(BASE_DIR, "medical_symptom_dataset.csv")
MODEL_DIR  = os.path.join(BASE_DIR, "models")
os.makedirs(MODEL_DIR, exist_ok=True)

print("=" * 60)
print("  AiMedScan — Model Training")
print("=" * 60)

# ── Load dataset ──────────────────────────────────────────────────────────────
print(f"\n[1/6] Loading dataset from {DATA_PATH} ...")
df = pd.read_csv(DATA_PATH)
print(f"      Rows: {len(df):,}  |  Columns: {len(df.columns)}")

# ── Split features & label ────────────────────────────────────────────────────
print("\n[2/6] Preparing features ...")
TARGET    = "disease"
FEATURES  = [c for c in df.columns if c != TARGET]
SYMPTOMS  = [c for c in FEATURES if c not in ("symptom_count", "age_child", "age_adult", "age_elderly", "duration")]

X = df[FEATURES].values
y = df[TARGET].values

print(f"      Feature columns : {len(FEATURES)}")
print(f"      Symptom columns : {len(SYMPTOMS)}")
print(f"      Unique diseases : {len(set(y))}")

# ── Encode labels ─────────────────────────────────────────────────────────────
print("\n[3/6] Encoding disease labels ...")
disease_encoder = LabelEncoder()
y_enc = disease_encoder.fit_transform(y)
print(f"      Classes: {list(disease_encoder.classes_[:5])} ...")

# ── Scale features ─────────────────────────────────────────────────────────────
print("\n[4/6] Scaling features ...")
scaler  = StandardScaler()
X_scaled = scaler.fit_transform(X)

# ── Train / test split ────────────────────────────────────────────────────────
X_train, X_test, y_train, y_test = train_test_split(
    X_scaled, y_enc, test_size=0.2, random_state=42, stratify=y_enc
)

# ── Train model ───────────────────────────────────────────────────────────────
print("\n[5/6] Training RandomForest (400 trees) — please wait ...")
model = RandomForestClassifier(
    n_estimators=400,
    max_depth=None,
    min_samples_split=2,
    min_samples_leaf=1,
    random_state=42,
    n_jobs=-1,
    class_weight="balanced",
)
model.fit(X_train, y_train)

y_pred   = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)
print(f"      ✅ Accuracy: {accuracy * 100:.2f}%")

# ── Build disease metadata ─────────────────────────────────────────────────────
print("\n[6/6] Saving model files ...")

DISEASE_META = {
    "Common Cold":           {"severity":"mild",     "explanation":"A viral infection affecting the upper respiratory tract. Usually self-limiting.", "precautions":["Rest","Stay warm","Drink fluids","Avoid contact with others"], "recommendations":["OTC pain relief","Decongestants","Honey & lemon tea"]},
    "Influenza":             {"severity":"moderate", "explanation":"A contagious respiratory illness caused by influenza viruses.", "precautions":["Rest at home","Stay hydrated","Avoid contact with vulnerable people"], "recommendations":["Antiviral medication if prescribed","Paracetamol for fever","Plenty of fluids"]},
    "COVID-19":              {"severity":"moderate", "explanation":"Viral infection caused by SARS-CoV-2. Follow official health guidelines.", "precautions":["Isolate immediately","Wear a mask","Monitor oxygen levels","Seek care if breathless"], "recommendations":["Test and report","Rest","Antiviral if prescribed","Monitor symptoms"]},
    "Pneumonia":             {"severity":"severe",   "explanation":"Infection inflaming the lungs' air sacs. Requires professional evaluation.", "precautions":["Seek medical care promptly","Rest","Complete antibiotic course"], "recommendations":["Antibiotics as prescribed","Oxygen if needed","Physiotherapy"]},
    "Bronchitis":            {"severity":"moderate", "explanation":"Inflammation of the airways, usually caused by viral infection.", "precautions":["Rest","Avoid smoke","Stay hydrated"], "recommendations":["Bronchodilator inhaler","Cough syrup","Steam inhalation"]},
    "Asthma":                {"severity":"moderate", "explanation":"Chronic condition affecting the airways causing breathing difficulty.", "precautions":["Identify and avoid triggers","Carry reliever inhaler","Monitor peak flow"], "recommendations":["Reliever inhaler (Salbutamol)","Preventer inhaler as prescribed","Avoid cold air"]},
    "Tuberculosis":          {"severity":"severe",   "explanation":"Bacterial infection primarily affecting the lungs. Requires long-term treatment.", "precautions":["Seek immediate medical care","Complete full treatment course","Isolate if infectious"], "recommendations":["DOTS therapy as prescribed","Nutritious diet","Regular follow-up"]},
    "Dengue Fever":          {"severity":"severe",   "explanation":"Mosquito-borne viral infection. Monitor platelet levels.", "precautions":["Seek medical care","Rest","Monitor for warning signs of severe dengue"], "recommendations":["Hydration","Paracetamol only (NO ibuprofen/aspirin)","Hospitalisation if platelets drop"]},
    "Malaria":               {"severity":"severe",   "explanation":"Parasitic infection transmitted by mosquitoes. Requires prompt treatment.", "precautions":["Seek medical care immediately","Complete full antimalarial course"], "recommendations":["Antimalarial drugs as prescribed","Paracetamol for fever","Rest and hydration"]},
    "Typhoid":               {"severity":"moderate", "explanation":"Bacterial infection caused by Salmonella Typhi via contaminated food/water.", "precautions":["Complete antibiotic course","Practice strict food hygiene","Rest"], "recommendations":["Antibiotics as prescribed","Soft nutritious diet","Oral rehydration salts"]},
    "Hepatitis A":           {"severity":"moderate", "explanation":"Viral liver infection spread through contaminated food and water.", "precautions":["Rest","Avoid alcohol","Practice good hand hygiene"], "recommendations":["Supportive care","High-calorie diet","Avoid hepatotoxic drugs"]},
    "Hepatitis B":           {"severity":"severe",   "explanation":"Viral liver infection spread through blood and body fluids.", "precautions":["Seek specialist care","Avoid alcohol","Do not share needles/personal items"], "recommendations":["Antiviral medication as prescribed","Regular liver monitoring","Vaccination of contacts"]},
    "Gastroenteritis":       {"severity":"mild",     "explanation":"Inflammation of stomach and intestines, often called stomach flu.", "precautions":["Stay hydrated","Rest","Avoid dairy and fatty foods"], "recommendations":["ORS (oral rehydration salts)","BRAT diet","Probiotics"]},
    "Irritable Bowel Syndrome": {"severity":"mild",  "explanation":"Chronic GI condition causing abdominal pain and altered bowel habits.", "precautions":["Identify trigger foods","Manage stress","Eat regular meals"], "recommendations":["High-fibre diet","Antispasmodics","Stress management"]},
    "Appendicitis":          {"severity":"severe",   "explanation":"Inflammation of the appendix requiring urgent medical attention.", "precautions":["Seek emergency care immediately — do not delay"], "recommendations":["Surgical intervention (appendectomy)","Antibiotics"]},
    "Urinary Tract Infection":{"severity":"mild",    "explanation":"Bacterial infection of the urinary tract.", "precautions":["Complete antibiotic course","Stay hydrated","Urinate frequently"], "recommendations":["Antibiotics as prescribed","Plenty of water","Cranberry juice"]},
    "Kidney Stones":         {"severity":"moderate", "explanation":"Hard deposits in the kidneys causing severe pain.", "precautions":["Stay very well hydrated","Seek care for severe pain"], "recommendations":["Pain relief","High fluid intake","Dietary changes","Medical intervention if stone large"]},
    "Diabetes Type 2":       {"severity":"moderate", "explanation":"Chronic metabolic disorder with elevated blood sugar levels.", "precautions":["Monitor blood sugar regularly","Follow dietary advice","Take medication as prescribed"], "recommendations":["Metformin or insulin as prescribed","Low sugar diet","Regular exercise","Foot care"]},
    "Hypertension":          {"severity":"moderate", "explanation":"Persistently high blood pressure increasing cardiovascular risk.", "precautions":["Monitor BP regularly","Reduce salt intake","Avoid stress"], "recommendations":["Antihypertensive medication","Low-sodium diet","Regular exercise","Limit alcohol"]},
    "Heart Disease":         {"severity":"severe",   "explanation":"Conditions affecting heart function including coronary artery disease.", "precautions":["Seek specialist care","Take medication as prescribed","Avoid smoking"], "recommendations":["Cardioprotective medication","Cardiac rehabilitation","Heart-healthy diet"]},
    "Migraine":              {"severity":"moderate", "explanation":"Neurological condition causing intense recurrent headaches.", "precautions":["Identify and avoid triggers","Rest in dark quiet room"], "recommendations":["Triptans or analgesics","Cold/warm compress","Preventive medication if frequent"]},
    "Anxiety Disorder":      {"severity":"mild",     "explanation":"Persistent excessive worry interfering with daily activities.", "precautions":["Seek mental health support","Practice relaxation techniques","Limit caffeine"], "recommendations":["CBT therapy","Breathing exercises","Medication if recommended by doctor"]},
    "Depression":            {"severity":"moderate", "explanation":"Mood disorder causing persistent sadness and loss of interest.", "precautions":["Seek mental health support","Maintain routine","Stay connected with support network"], "recommendations":["CBT therapy","Antidepressants if prescribed","Regular exercise","Social support"]},
    "Hypothyroidism":        {"severity":"mild",     "explanation":"Underactive thyroid gland leading to slowed metabolism.", "precautions":["Take thyroid medication consistently","Regular TSH monitoring"], "recommendations":["Levothyroxine as prescribed","Avoid high-fibre foods near medication","Regular blood tests"]},
    "Hyperthyroidism":       {"severity":"moderate", "explanation":"Overactive thyroid gland speeding up metabolism.", "precautions":["Seek specialist care","Avoid high iodine foods","Reduce stress"], "recommendations":["Antithyroid drugs or radioiodine","Beta-blockers for symptoms","Regular monitoring"]},
    "Anaemia":               {"severity":"mild",     "explanation":"Low red blood cell count or haemoglobin causing fatigue.", "precautions":["Identify and treat underlying cause","Iron-rich diet"], "recommendations":["Iron or B12 supplements as indicated","Iron-rich foods (red meat, leafy greens)","Vitamin C to improve absorption"]},
    "Chickenpox":            {"severity":"mild",     "explanation":"Highly contagious viral infection causing itchy blisters.", "precautions":["Isolate until all blisters crust over","Avoid scratching"], "recommendations":["Calamine lotion","Antihistamines for itch","Paracetamol for fever","Antiviral if severe"]},
    "Measles":               {"severity":"moderate", "explanation":"Highly contagious viral disease preventable by vaccination.", "precautions":["Isolate","Seek medical care","Vaccinate contacts"], "recommendations":["Supportive care","Vitamin A supplements","Medical monitoring"]},
    "Eczema":                {"severity":"mild",     "explanation":"Chronic inflammatory skin condition causing itchy, inflamed skin.", "precautions":["Avoid known triggers","Moisturise regularly","Avoid harsh soaps"], "recommendations":["Emollients/moisturisers","Topical corticosteroids","Antihistamines for itch"]},
    "Psoriasis":             {"severity":"mild",     "explanation":"Autoimmune skin condition causing rapid skin cell buildup.", "precautions":["Avoid triggers (stress, infection)","Moisturise regularly"], "recommendations":["Topical corticosteroids","Phototherapy","Biological agents if severe"]},
    "Arthritis":             {"severity":"moderate", "explanation":"Inflammation of one or more joints causing pain and stiffness.", "precautions":["Protect joints","Stay active within limits","Maintain healthy weight"], "recommendations":["NSAIDs or DMARDs as prescribed","Physiotherapy","Joint protection techniques"]},
    "Osteoporosis":          {"severity":"moderate", "explanation":"Weakening of bones increasing fracture risk.", "precautions":["Fall prevention","Adequate calcium and vitamin D","Avoid smoking"], "recommendations":["Calcium and Vitamin D supplements","Bisphosphonates if prescribed","Weight-bearing exercise"]},
    "GERD":                  {"severity":"mild",     "explanation":"Gastroesophageal reflux disease — stomach acid flows back into the oesophagus.", "precautions":["Avoid lying down after meals","Raise head of bed","Avoid trigger foods"], "recommendations":["PPIs (omeprazole)","Antacids","Avoid spicy, fatty, acidic foods"]},
    "Peptic Ulcer":          {"severity":"moderate", "explanation":"Sores in the stomach lining or small intestine.", "precautions":["Avoid NSAIDs and alcohol","Complete H.pylori treatment","Eat regular small meals"], "recommendations":["PPIs","H.pylori eradication therapy","Avoid irritants"]},
    "Chronic Kidney Disease":{"severity":"severe",   "explanation":"Progressive loss of kidney function over time.", "precautions":["Strict BP and blood sugar control","Avoid nephrotoxic drugs","Regular kidney function monitoring"], "recommendations":["Specialist nephrology care","Low-protein diet","Dialysis if advanced"]},
    "Sleep Apnoea":          {"severity":"moderate", "explanation":"Breathing repeatedly stops during sleep.", "precautions":["Sleep on side","Avoid alcohol at night","Maintain healthy weight"], "recommendations":["CPAP therapy","Weight loss","ENT assessment"]},
    "Insomnia":              {"severity":"mild",     "explanation":"Persistent difficulty falling or staying asleep.", "precautions":["Maintain consistent sleep schedule","Avoid screens before bed","Limit caffeine"], "recommendations":["CBT for insomnia (CBT-I)","Sleep hygiene measures","Short-term medication if needed"]},
    "Sinusitis":             {"severity":"mild",     "explanation":"Inflammation of the sinuses often following cold or allergy.", "precautions":["Stay hydrated","Avoid allergens","Use humidifier"], "recommendations":["Saline nasal rinse","Decongestants","Antibiotics only if bacterial"]},
    "Tonsillitis":           {"severity":"mild",     "explanation":"Inflammation of the tonsils usually caused by viral or bacterial infection.", "precautions":["Rest","Stay hydrated","Complete antibiotic course if bacterial"], "recommendations":["Paracetamol/ibuprofen","Warm salt water gargle","Antibiotics if streptococcal"]},
    "Conjunctivitis":        {"severity":"mild",     "explanation":"Inflammation of the conjunctiva (pink eye).", "precautions":["Avoid touching eyes","Wash hands frequently","Do not share towels"], "recommendations":["Antibiotic eye drops if bacterial","Antihistamine drops if allergic","Saline rinse"]},
    "Vertigo":               {"severity":"mild",     "explanation":"Sensation of spinning usually due to inner ear issues.", "precautions":["Move slowly","Avoid heights","Sleep with head elevated"], "recommendations":["Epley manoeuvre for BPPV","Anti-vertigo medication","ENT assessment"]},
}

# Fill in any missing disease from the dataset
for disease in disease_encoder.classes_:
    if disease not in DISEASE_META:
        DISEASE_META[disease] = {
            "severity":        "mild",
            "explanation":     f"{disease}: Consult a healthcare professional for accurate diagnosis.",
            "precautions":     ["Consult a doctor", "Rest", "Stay hydrated"],
            "recommendations": ["Professional medical evaluation recommended"],
        }

# ── Save all files ─────────────────────────────────────────────────────────────
with open(os.path.join(MODEL_DIR, "model.pkl"), "wb") as f:
    pickle.dump(model, f)
print("      ✅ model.pkl saved")

with open(os.path.join(MODEL_DIR, "scaler.pkl"), "wb") as f:
    pickle.dump(scaler, f)
print("      ✅ scaler.pkl saved")

with open(os.path.join(MODEL_DIR, "symptom_encoder.pkl"), "wb") as f:
    pickle.dump(SYMPTOMS, f)
print("      ✅ symptom_encoder.pkl saved")

with open(os.path.join(MODEL_DIR, "disease_encoder.pkl"), "wb") as f:
    pickle.dump(disease_encoder, f)
print("      ✅ disease_encoder.pkl saved")

with open(os.path.join(MODEL_DIR, "disease_metadata.json"), "w") as f:
    json.dump(DISEASE_META, f, indent=2)
print("      ✅ disease_metadata.json saved")

print(f"\n{'=' * 60}")
print(f"  Training complete!  Accuracy: {accuracy * 100:.2f}%")
print(f"  Diseases: {len(disease_encoder.classes_)}  |  Symptoms: {len(SYMPTOMS)}")
print(f"  All files saved to: {MODEL_DIR}")
print(f"  Now run: python app.py")
print(f"{'=' * 60}\n")
