import { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  // Initial State matching the backend expectations
  const [formData, setFormData] = useState({
    Age: 40,
    Sex: 'M',
    ChestPainType: 'ATA',
    RestingBP: 120,
    Cholesterol: 200,
    FastingBS: 0,
    RestingECG: 'Normal',
    MaxHR: 150,
    ExerciseAngina: 'N',
    Oldpeak: 1.0,
    ST_Slope: 'Up'
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' || name === 'Oldpeak' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // Use relative path for deployment (Vercel proxies /api to backend)
      // For local dev, Vite proxy can handle this or we can keep absolute for now if configured
      // But for "push to deploy", relative is best.
      const response = await axios.post('/api/predict', formData);
      setResult(response.data);
    } catch (err) {
      console.error(err);
      setError("Failed to get prediction. Ensure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <img src="https://cdn-icons-png.flaticon.com/512/2503/2503509.png" alt="Heart Icon" className="logo" />
          <h2>About</h2>
        </div>
        <div className="about-section">
          <p>This application uses a Machine Learning model (KNN) to predict the risk of heart disease based on various health parameters.</p>
          <p><strong>Accuracy:</strong> ~87%</p>
          <p><strong>Developed by:</strong> Ankit</p>
        </div>
        <div className="divider"></div>
        <div className="instructions">
          <h3>Instructions</h3>
          <ol>
            <li>Fill in all patient details.</li>
            <li>Click "Predict Risk".</li>
            <li>Review the AI assessment.</li>
          </ol>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="header">
          <h1>❤️ Heart Stroke Prediction</h1>
          <p className="subtitle">AI-Powered Risk Assessment Tool</p>
        </header>

        <div className="form-container">
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              {/* Personal Info Column */}
              <div className="form-section">
                <h3>Personal Info</h3>

                <div className="form-group">
                  <label>Age</label>
                  <input type="number" name="Age" className="form-control" value={formData.Age} onChange={handleChange} min="18" max="100" />
                </div>

                <div className="form-group">
                  <label>Sex</label>
                  <select name="Sex" className="form-control" value={formData.Sex} onChange={handleChange}>
                    <option value="M">Male</option>
                    <option value="F">Female</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Resting Blood Pressure (mm Hg)</label>
                  <input type="number" name="RestingBP" className="form-control" value={formData.RestingBP} onChange={handleChange} min="80" max="200" />
                </div>

                <div className="form-group">
                  <label>Cholesterol (mg/dL)</label>
                  <input type="number" name="Cholesterol" className="form-control" value={formData.Cholesterol} onChange={handleChange} min="100" max="600" />
                </div>

                <div className="form-group">
                  <label>Fasting Blood Sugar ({">"} 120 mg/dL)</label>
                  <select name="FastingBS" className="form-control" value={formData.FastingBS} onChange={handleChange}>
                    <option value={0}>No</option>
                    <option value={1}>Yes</option>
                  </select>
                </div>
              </div>

              {/* Medical History Column */}
              <div className="form-section">
                <h3>Medical History</h3>

                <div className="form-group">
                  <label>Chest Pain Type</label>
                  <select name="ChestPainType" className="form-control" value={formData.ChestPainType} onChange={handleChange}>
                    <option value="ATA">Atypical Angina (ATA)</option>
                    <option value="NAP">Non-Anginal Pain (NAP)</option>
                    <option value="TA">Typical Angina (TA)</option>
                    <option value="ASY">Asymptomatic (ASY)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Resting ECG</label>
                  <select name="RestingECG" className="form-control" value={formData.RestingECG} onChange={handleChange}>
                    <option value="Normal">Normal</option>
                    <option value="ST">ST-T Wave Abnormality</option>
                    <option value="LVH">Left Ventricular Hypertrophy</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Max Heart Rate</label>
                  <input type="range" name="MaxHR" className="form-control" value={formData.MaxHR} onChange={handleChange} min="60" max="220" />
                  <div style={{ textAlign: 'right', fontSize: '0.8rem' }}>{formData.MaxHR} bpm</div>
                </div>

                <div className="form-group">
                  <label>Exercise-Induced Angina</label>
                  <select name="ExerciseAngina" className="form-control" value={formData.ExerciseAngina} onChange={handleChange}>
                    <option value="N">No</option>
                    <option value="Y">Yes</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Oldpeak (ST Depression)</label>
                  <input type="number" name="Oldpeak" className="form-control" value={formData.Oldpeak} onChange={handleChange} step="0.1" min="0" max="6.0" />
                </div>

                <div className="form-group">
                  <label>ST Slope</label>
                  <select name="ST_Slope" className="form-control" value={formData.ST_Slope} onChange={handleChange}>
                    <option value="Up">Up</option>
                    <option value="Flat">Flat</option>
                    <option value="Down">Down</option>
                  </select>
                </div>
              </div>
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? "Analyzing..." : "Predict Heart Disease Risk"}
            </button>
          </form>

          {error && <div className="result-area high-risk" style={{ marginTop: '1rem', color: 'red' }}>{error}</div>}

          {result && (
            <div className={`result-area ${result.risk === 'High' ? 'high-risk' : 'low-risk'}`}>
              <h2>{result.risk === 'High' ? "⚠️ High Risk Detected" : "✅ Low Risk Detected"}</h2>
              <p>
                {result.risk === 'High'
                  ? "The model predicts a high probability of heart disease. Please consult a cardiologist immediately."
                  : "The model predicts a low probability of heart disease. Keep maintaining a healthy lifestyle!"}
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
