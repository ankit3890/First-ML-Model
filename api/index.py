from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import pandas as pd
import numpy as np

# Load resources
try:
    # Load heart.csv to compute original stats for pre-scaling
    # Using absolute paths relative to current file to ensure Vercel finds them
    import os
    base_dir = os.path.dirname(os.path.abspath(__file__))
    
    model = joblib.load(os.path.join(base_dir, "KNN_heart.pkl"))
    scaler = joblib.load(os.path.join(base_dir, "scaler.pkl"))
    expected_columns = joblib.load(os.path.join(base_dir, "columns.pkl"))
    
    # Load heart.csv to compute original stats for pre-scaling
    # This is necessary because the notebook applied a first-pass scaler that wasn't saved.
    df_raw = pd.read_csv(os.path.join(base_dir, "heart.csv"))
    pre_scale_cols = ['RestingBP', 'Cholesterol', 'MaxHR', 'Oldpeak']
    pre_scale_stats = {}
    for col in pre_scale_cols:
        pre_scale_stats[col] = {
            'mean': df_raw[col].mean(),
            'std': df_raw[col].std()
        }
    print("Computed pre-scaling stats from heart.csv")

except Exception as e:
    print(f"Error loading model/data files: {e}")
    expected_columns = []
    pre_scale_stats = {}

app = FastAPI(title="Heart Disease Prediction API", root_path="/api")

# Enable CORS for Frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PatientData(BaseModel):
    Age: int
    Sex: str
    ChestPainType: str
    RestingBP: int
    Cholesterol: int
    FastingBS: int
    RestingECG: str
    MaxHR: int
    ExerciseAngina: str
    Oldpeak: float
    ST_Slope: str

@app.get("/")
def read_root():
    return {"message": "Heart Disease Prediction API is running"}

@app.post("/predict")
def predict(data: PatientData):
    try:
        # 1. Prepare raw input dictionary
        raw_input = {
            'Age': data.Age,
            'RestingBP': data.RestingBP,
            'Cholesterol': data.Cholesterol,
            'FastingBS': data.FastingBS,
            'MaxHR': data.MaxHR,
            'Oldpeak': data.Oldpeak,
        }
        
        # 2. Feature Engineering
        # High_Cholesterol derived feature
        raw_input['High_Cholesterol'] = 1 if data.Cholesterol > 240 else 0
        
        # 3. Pre-Scaling (Manual Standardization for specific columns)
        # These columns were scaled in the notebook before the final model pipeline
        for col in pre_scale_cols:
            if col in raw_input:
                mean = pre_scale_stats[col]['mean']
                std = pre_scale_stats[col]['std']
                # Overwrite with scaled value
                raw_input[col] = (raw_input[col] - mean) / std

        # 4. One-hot encoding logic
        processed_input = raw_input.copy()
        
        # Sex
        processed_input[f'Sex_{data.Sex}'] = 1
        
        # ChestPainType
        processed_input[f'ChestPainType_{data.ChestPainType}'] = 1
        
        # RestingECG
        processed_input[f'RestingECG_{data.RestingECG}'] = 1
        
        # ExerciseAngina
        processed_input[f'ExerciseAngina_{data.ExerciseAngina}'] = 1
        
        # ST_Slope
        processed_input[f'ST_Slope_{data.ST_Slope}'] = 1

        # 5. Create DataFrame
        input_df = pd.DataFrame([processed_input])

        # 6. Align with training columns (fill missing with 0)
        final_df = pd.DataFrame(columns=expected_columns)
        
        # We create a new DF with 0s and then update values
        final_df.loc[0] = 0.0 
        
        for col in input_df.columns:
            if col in final_df.columns:
                final_df.at[0, col] = input_df.at[0, col]
                
        # 7. Scale (Final Pass using artifact scaler)
        scaled_input = scaler.transform(final_df)

        # 8. Predict
        prediction = model.predict(scaled_input)[0]
        
        try:
            probability = model.predict_proba(scaled_input)[0].tolist()
        except:
            probability = None

        return {
            "prediction": int(prediction),
            "risk": "High" if prediction == 1 else "Low",
            "probability": probability
        }

    except Exception as e:
        print(f"Prediction Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
