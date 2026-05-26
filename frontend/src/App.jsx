import React, { useState, useEffect } from 'react';
import { 
  Brain, 
  ClipboardCheck, 
  HelpCircle, 
  Activity, 
  Clock, 
  ChevronRight, 
  ChevronLeft, 
  Send, 
  RefreshCw, 
  User, 
  Mail, 
  Sparkles, 
  Info,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import './App.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Questionnaire Constants
const INTERNET_QUESTIONS = [
  "How often do you stay online longer than you intended?",
  "How often do you neglect household chores to spend more time online?",
  "How long do you spend time online with your partner?",
  "How often do you form new relationships with fellow online users?",
  "How often do others complain about the amount of time you spend online?",
  "How long do you spend time online with your partner?",
  "How often do you check your email before something else that you need to do?",
  "How often does your productivity suffer because of the Internet?",
  "How often do you become secretive when anyone asks you what you do online?",
  "How often do you block out disturbing thoughts about your life with soothing thoughts of the Internet?",
  "How often do you find yourself anticipating when you will go online again?",
  "How often do you fear that life without the Internet would be boring, empty, and joyless?",
  "How often do you snap, yell, or act annoyed if someone bothers you while you are online?",
  "How often do you lose sleep due to being online?",
  "How often do you feel preoccupied with the Internet when offline, or fantasize about being online?",
  "How often do you find yourself saying \"just a few more minutes\" when online?",
  "How often do you try to cut down the amount of time you spend online and fail?",
  "How often do you try to hide how long you've been online?",
  "How often do you choose to spend more time online over going out with others?",
  "How often do you feel depressed, moody or nervous when you are offline?"
];

const DEPRESSION_QUESTIONS = [
  "How often do you feel down, depressed or hopeless?",
  "How often do you feel troubled with sleep?",
  "How frequently do you feel fatigued?",
  "How frequently do you have a poor appetite or overeat?",
  "How frequently do you feel like a failure?",
  "How often do you struggle with concentrating in class or at work?",
  "How often do you feel sleepy while working?",
  "How often do you think you'd be better off dead?"
];

const ANXIETY_QUESTIONS = [
  "How often do you feel nervous, anxious or on edge?",
  "How often do you feel like you can't stop worrying?",
  "How often do you feel like you're worrying too much?",
  "How often do you have trouble relaxing?",
  "How often do you find it hard to sit still?",
  "How often do you get easily annoyed?",
  "How often do you get afraid that something awful might happen?"
];

function App() {
  const [currentTab, setCurrentTab] = useState('home');
  const [backendStatus, setBackendStatus] = useState({ healthy: false, loading: true });

  // Quick Predictor State
  const [quickPrediction, setQuickPrediction] = useState({
    target: 'anxiety',
    internet: 'Normal',
    depression: 'Normal',
    anxiety: 'Normal',
    result: null,
    loading: false,
    error: null
  });

  // In-Depth Assessment Form Wizard State
  const [wizardStep, setWizardStep] = useState(0); // 0: User Info, 1: Internet, 2: Depression, 3: Anxiety
  const [personalInfo, setPersonalInfo] = useState({ name: '', email: '', gender: 'Select' });
  const [internetAnswers, setInternetAnswers] = useState(Array(20).fill(0));
  const [depressionAnswers, setDepressionAnswers] = useState(Array(8).fill(0));
  const [anxietyAnswers, setAnxietyAnswers] = useState(Array(7).fill(0));
  
  // Results State
  const [assessmentResult, setAssessmentResult] = useState(null);
  const [submittingAssessment, setSubmittingAssessment] = useState(false);
  const [apiHistory, setApiHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Check backend server connection on startup
  useEffect(() => {
    fetch(`${API_BASE}/api/status`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'healthy') {
          setBackendStatus({ healthy: true, loading: false });
        } else {
          setBackendStatus({ healthy: false, loading: false });
        }
      })
      .catch(() => {
        setBackendStatus({ healthy: false, loading: false });
      });
  }, []);

  // Fetch assessment history
  const fetchHistory = () => {
    setHistoryLoading(true);
    fetch(`${API_BASE}/api/assessments`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setApiHistory(data);
        }
        setHistoryLoading(false);
      })
      .catch(() => {
        setHistoryLoading(false);
      });
  };

  useEffect(() => {
    if (currentTab === 'history') {
      fetchHistory();
    }
  }, [currentTab]);

  // Score Interpretation helpers
  const getInternetStatus = (score) => {
    if (score <= 30) return { label: 'Normal', color: 'var(--color-normal)' };
    if (score <= 49) return { label: 'Mild', color: 'var(--color-mild)' };
    if (score <= 79) return { label: 'Moderate', color: 'var(--color-moderate)' };
    return { label: 'Severe', color: 'var(--color-severe)' };
  };

  const getDepressionStatus = (score) => {
    if (score <= 6) return { label: 'Normal', color: 'var(--color-normal)' };
    if (score <= 13) return { label: 'Mild', color: 'var(--color-mild)' };
    if (score <= 19) return { label: 'Moderate', color: 'var(--color-moderate)' };
    return { label: 'Severe', color: 'var(--color-severe)' };
  };

  const getAnxietyStatus = (score) => {
    if (score <= 7) return { label: 'Normal', color: 'var(--color-normal)' };
    if (score <= 10) return { label: 'Mild', color: 'var(--color-mild)' };
    if (score <= 14) return { label: 'Moderate', color: 'var(--color-moderate)' };
    return { label: 'Severe', color: 'var(--color-severe)' };
  };

  const getPredictColor = (level) => {
    if (level === 'Normal') return 'var(--color-normal)';
    if (level === 'Mild') return 'var(--color-mild)';
    if (level === 'Moderate') return 'var(--color-moderate)';
    return 'var(--color-severe)';
  };

  // Run Quick ML Model Prediction
  const handleQuickPredict = (e) => {
    e.preventDefault();
    setQuickPrediction(prev => ({ ...prev, loading: true, error: null, result: null }));
    
    const isAnxiety = quickPrediction.target === 'anxiety';
    const endpoint = isAnxiety ? '/api/predict/anxiety' : '/api/predict/depression';
    const payload = isAnxiety ? {
      internet_level: quickPrediction.internet,
      depression_level: quickPrediction.depression
    } : {
      internet_level: quickPrediction.internet,
      anxiety_level: quickPrediction.anxiety
    };

    fetch(`${API_BASE}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(async (res) => {
        const data = await res.json();
        if (res.ok) {
          setQuickPrediction(prev => ({ ...prev, result: data.prediction, loading: false }));
        } else {
          throw new Error(data.error || 'Server prediction error');
        }
      })
      .catch(err => {
        // Safe demo fallback prediction logic if backend is offline
        console.warn('API error, executing frontend fallback mock prediction:', err.message);
        setTimeout(() => {
          // A simple deterministic mock algorithm based on levels
          const lvlMap = { 'Normal': 0, 'Mild': 1, 'Moderate': 2, 'Severe': 3 };
          const p1 = lvlMap[quickPrediction.internet];
          const p2 = lvlMap[isAnxiety ? quickPrediction.depression : quickPrediction.anxiety];
          const avg = Math.round((p1 + p2) / 2);
          const mockResult = ['Normal', 'Mild', 'Moderate', 'Severe'][avg];
          setQuickPrediction(prev => ({ 
            ...prev, 
            result: mockResult, 
            loading: false,
            error: "Backend offline. Displaying local simulation result." 
          }));
        }, 600);
      });
  };

  // Handle Wizard questionnaire answer selection
  const handleAnswerSelect = (type, index, value) => {
    if (type === 'internet') {
      const newAnswers = [...internetAnswers];
      newAnswers[index] = value;
      setInternetAnswers(newAnswers);
    } else if (type === 'depression') {
      const newAnswers = [...depressionAnswers];
      newAnswers[index] = value;
      setDepressionAnswers(newAnswers);
    } else if (type === 'anxiety') {
      const newAnswers = [...anxietyAnswers];
      newAnswers[index] = value;
      setAnxietyAnswers(newAnswers);
    }
  };

  // Submit Wizard Form
  const handleWizardSubmit = (e) => {
    e.preventDefault();
    
    // Check validation of user info
    if (!personalInfo.name || !personalInfo.email || personalInfo.gender === 'Select') {
      setWizardStep(0);
      alert('Please fill out your personal information first.');
      return;
    }

    setSubmittingAssessment(true);

    const internetTotal = internetAnswers.reduce((a, b) => a + b, 0);
    const depressionTotal = depressionAnswers.reduce((a, b) => a + b, 0);
    const anxietyTotal = anxietyAnswers.reduce((a, b) => a + b, 0);

    const payload = {
      name: personalInfo.name,
      email: personalInfo.email,
      gender: personalInfo.gender,
      internet_score: internetTotal,
      depression_score: depressionTotal,
      anxiety_score: anxietyTotal
    };

    fetch(`${API_BASE}/api/submit-assessment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(async (res) => {
        const data = await res.json();
        if (res.ok) {
          setAssessmentResult(data.assessment);
          setCurrentTab('results');
        } else {
          throw new Error(data.error || 'Server error saving assessment');
        }
      })
      .catch((err) => {
        console.warn('API error submitting assessment, creating local representation:', err.message);
        // Fallback: Show result locally even if DB couldn't be contacted
        const mockResult = {
          name: personalInfo.name,
          email: personalInfo.email,
          gender: personalInfo.gender,
          internet_score: internetTotal,
          depression_score: depressionTotal,
          anxiety_score: anxietyTotal,
          created_at: new Date().toISOString(),
          fallback: true
        };
        setAssessmentResult(mockResult);
        setCurrentTab('results');
      })
      .finally(() => {
        setSubmittingAssessment(false);
      });
  };

  // Reset wizard questionnaire
  const resetAssessment = () => {
    setWizardStep(0);
    setPersonalInfo({ name: '', email: '', gender: 'Select' });
    setInternetAnswers(Array(20).fill(0));
    setDepressionAnswers(Array(8).fill(0));
    setAnxietyAnswers(Array(7).fill(0));
    setAssessmentResult(null);
    setCurrentTab('assessment');
  };

  return (
    <div>
      {/* Dynamic Header / Navbar */}
      <header className="navbar">
        <button onClick={() => setCurrentTab('home')} className="nav-logo" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <Brain size={32} color="var(--color-primary)" />
          <span>DepressedMe</span>
        </button>
        <nav>
          <ul className="nav-links">
            <li>
              <button 
                onClick={() => setCurrentTab('home')} 
                className={`nav-link ${currentTab === 'home' ? 'active' : ''}`}
              >
                Home
              </button>
            </li>
            <li>
              <button 
                onClick={() => setCurrentTab('predict')} 
                className={`nav-link ${currentTab === 'predict' ? 'active' : ''}`}
              >
                Quick Predictor
              </button>
            </li>
            <li>
              <button 
                onClick={() => {
                  if (assessmentResult) {
                    setCurrentTab('results');
                  } else {
                    resetAssessment();
                  }
                }} 
                className={`nav-link ${['assessment', 'results'].includes(currentTab) ? 'active' : ''}`}
              >
                Assessment
              </button>
            </li>
            <li>
              <button 
                onClick={() => setCurrentTab('history')} 
                className={`nav-link ${currentTab === 'history' ? 'active' : ''}`}
              >
                History Dashboard
              </button>
            </li>
          </ul>
        </nav>
      </header>

      {/* Main Container */}
      <main className="app-container">
        
        {/* Connection status warning */}
        {!backendStatus.healthy && !backendStatus.loading && (
          <div className="glass-panel" style={{ padding: '16px 24px', marginBottom: '30px', display: 'flex', gap: '16px', alignItems: 'center', borderColor: 'var(--color-mild)', background: 'rgba(245, 158, 11, 0.05)' }}>
            <AlertTriangle color="var(--color-mild)" size={24} />
            <div>
              <h4 style={{ color: 'var(--color-mild)' }}>Local API Server Disconnected</h4>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                The Flask backend server is not running. The website will continue to run in interactive mock simulation mode. Launch backend to enable database logging and actual ML predictions.
              </p>
            </div>
          </div>
        )}

        {/* TAB: Home Page */}
        {currentTab === 'home' && (
          <div className="animate-fade-in">
            <div className="hero-section">
              <div>
                <h1 className="hero-title">Assess the Digital Mind.</h1>
                <p className="hero-subtitle">
                  We leverage customized predictive intelligence models to help analyze how tech habits, screen dependencies, and online actions interact with clinical anxiety and depression patterns.
                </p>
                <div className="hero-actions">
                  <button onClick={() => setCurrentTab('predict')} className="btn-primary">
                    <span>Quick Assessment</span>
                    <ChevronRight size={18} />
                  </button>
                  <button onClick={resetAssessment} className="btn-secondary">
                    <ClipboardCheck size={18} />
                    <span>In-depth Audit</span>
                  </button>
                </div>
              </div>
              <div className="brain-graphic-container">
                <div className="brain-glow"></div>
                <Activity size={200} className="brain-graphic" />
              </div>
            </div>

            <div className="features-grid">
              <div className="glass-panel feature-card">
                <div className="feature-icon-wrapper">
                  <Sparkles size={24} />
                </div>
                <h3>Predictive ML Core</h3>
                <p>Loads local machine learning classifiers (AnxietyModel and DepressionModel) to predict your mental states based on tech footprint ratings.</p>
              </div>

              <div className="glass-panel feature-card">
                <div className="feature-icon-wrapper">
                  <ClipboardCheck size={24} />
                </div>
                <h3>Standardized Tests</h3>
                <p>Uses standardized clinical diagnostics (20 items for Internet Addiction, 8 for Depression, 7 for Anxiety) to compile accurate scores.</p>
              </div>

              <div className="glass-panel feature-card">
                <div className="feature-icon-wrapper">
                  <Clock size={24} />
                </div>
                <h3>Privacy Minded</h3>
                <p>Assessments are tracked inside your own secure SQLite database sandbox, ensuring fully private reporting and historical analytics.</p>
              </div>
            </div>
          </div>
        )}

        {/* TAB: Quick Predictor */}
        {currentTab === 'predict' && (
          <div className="predictor-layout">
            <div className="glass-panel" style={{ padding: '40px' }}>
              <h2 style={{ marginBottom: '10px' }}>Quick ML Predictor</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '30px', fontSize: '0.95rem' }}>
                Fill out the values below to evaluate your predicted mental wellness state using trained classification models.
              </p>

              <form onSubmit={handleQuickPredict}>
                <div className="form-group">
                  <label>Predictive Model Selection</label>
                  <div className="predictor-tabs">
                    <button 
                      type="button"
                      className={`predictor-tab-btn ${quickPrediction.target === 'anxiety' ? 'active' : ''}`}
                      onClick={() => setQuickPrediction(prev => ({ ...prev, target: 'anxiety', result: null, error: null }))}
                    >
                      Anxiety Model
                    </button>
                    <button 
                      type="button"
                      className={`predictor-tab-btn ${quickPrediction.target === 'depression' ? 'active' : ''}`}
                      onClick={() => setQuickPrediction(prev => ({ ...prev, target: 'depression', result: null, error: null }))}
                    >
                      Depression Model
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label>How would you rate your Internet Addiction?</label>
                  <select 
                    className="select-custom" 
                    value={quickPrediction.internet}
                    onChange={(e) => setQuickPrediction(prev => ({ ...prev, internet: e.target.value }))}
                  >
                    <option>Normal</option>
                    <option>Mild</option>
                    <option>Moderate</option>
                    <option>Severe</option>
                  </select>
                </div>

                {quickPrediction.target === 'anxiety' ? (
                  <div className="form-group">
                    <label>How would you rate your Depression level?</label>
                    <select 
                      className="select-custom"
                      value={quickPrediction.depression}
                      onChange={(e) => setQuickPrediction(prev => ({ ...prev, depression: e.target.value }))}
                    >
                      <option>Normal</option>
                      <option>Mild</option>
                      <option>Moderate</option>
                      <option>Severe</option>
                    </select>
                  </div>
                ) : (
                  <div className="form-group">
                    <label>How would you rate your Anxiety level?</label>
                    <select 
                      className="select-custom"
                      value={quickPrediction.anxiety}
                      onChange={(e) => setQuickPrediction(prev => ({ ...prev, anxiety: e.target.value }))}
                    >
                      <option>Normal</option>
                      <option>Mild</option>
                      <option>Moderate</option>
                      <option>Severe</option>
                    </select>
                  </div>
                )}

                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={quickPrediction.loading}>
                  {quickPrediction.loading ? (
                    <RefreshCw className="spinner" style={{ width: '20px', height: '20px' }} />
                  ) : (
                    <span>Execute Prediction</span>
                  )}
                </button>
              </form>
            </div>

            {/* Prediction Result panel */}
            <div className="glass-panel result-card">
              {quickPrediction.result ? (
                <div className="animate-fade-in">
                  <Activity size={50} color={getPredictColor(quickPrediction.result)} style={{ marginBottom: '20px' }} />
                  <h3>Predicted {quickPrediction.target === 'anxiety' ? 'Anxiety' : 'Depression'} Level</h3>
                  <div 
                    className="result-badge" 
                    style={{ 
                      backgroundColor: `${getPredictColor(quickPrediction.result)}20`, 
                      color: getPredictColor(quickPrediction.result),
                      border: `1px solid ${getPredictColor(quickPrediction.result)}`
                    }}
                  >
                    {quickPrediction.result}
                  </div>
                  <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', margin: '0 auto', fontSize: '0.95rem', lineHeight: '1.6' }}>
                    Based on input ratings, the machine learning classifier model predicts that your symptoms align with a <strong>{quickPrediction.result}</strong> pattern of severity.
                  </p>
                  
                  {quickPrediction.error && (
                    <div style={{ marginTop: '30px', fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', gap: '6px', alignItems: 'center', justifyContent: 'center' }}>
                      <Info size={14} />
                      <span>{quickPrediction.error}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ color: 'var(--text-muted)' }}>
                  <HelpCircle size={64} style={{ opacity: 0.3, marginBottom: '20px' }} />
                  <p>Submit parameters on the left to activate predictions</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: In-Depth Assessment Form Wizard */}
        {currentTab === 'assessment' && (
          <div className="wizard-container">
            <div className="glass-panel" style={{ padding: '40px' }}>
              
              {/* Stepper Header */}
              <div className="wizard-header">
                <span className="wizard-step-title">
                  Step {wizardStep + 1} of 4: {
                    wizardStep === 0 ? "Personal Details" : 
                    wizardStep === 1 ? "Internet Addiction Scale" :
                    wizardStep === 2 ? "Depression Scale" : "Anxiety Scale"
                  }
                </span>
                
                <div className="wizard-progress-bar">
                  <div 
                    className="wizard-progress-fill" 
                    style={{ width: `${(wizardStep / 3) * 100}%` }}
                  ></div>
                </div>

                {wizardStep > 0 && (
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    Assess the frequency of these behaviors on a 5-point Likert scale, from <strong>0 (Never/Not applicable)</strong> to <strong>5 (Always)</strong>.
                  </p>
                )}
              </div>

              {/* Form Wizard Stage 0: Personal Info */}
              {wizardStep === 0 && (
                <div className="animate-fade-in">
                  <h3 style={{ marginBottom: '20px' }}>Well-being Information</h3>
                  <div className="info-fields-grid">
                    <div className="form-group">
                      <label htmlFor="name">Full Name</label>
                      <div style={{ position: 'relative' }}>
                        <input 
                          type="text" 
                          id="name"
                          className="input-custom" 
                          placeholder="Your name" 
                          value={personalInfo.name}
                          onChange={(e) => setPersonalInfo(prev => ({ ...prev, name: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="email">Email Address</label>
                      <input 
                        type="email" 
                        id="email"
                        className="input-custom" 
                        placeholder="email@example.com" 
                        value={personalInfo.email}
                        onChange={(e) => setPersonalInfo(prev => ({ ...prev, email: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="form-group" style={{ maxWidth: '300px' }}>
                    <label htmlFor="gender">Identify Gender</label>
                    <select 
                      id="gender"
                      className="select-custom"
                      value={personalInfo.gender}
                      onChange={(e) => setPersonalInfo(prev => ({ ...prev, gender: e.target.value }))}
                    >
                      <option>Select</option>
                      <option>Male</option>
                      <option>Female</option>
                      <option>Others</option>
                    </select>
                  </div>
                  
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--glass-border)', marginTop: '30px' }}>
                    <h5 style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px', color: 'var(--color-primary)' }}>
                      <Info size={16} />
                      Important Assessment Notice
                    </h5>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                      This questionnaire covers internet patterns alongside clinical mental status indicators. It is meant to show relationship models and is not a clinical replacement for therapy or official diagnoses.
                    </p>
                  </div>
                </div>
              )}

              {/* Form Wizard Stage 1: Internet Addiction Scale */}
              {wizardStep === 1 && (
                <div className="animate-fade-in">
                  <h3 style={{ marginBottom: '20px' }}>Part 1: Internet Addiction Scale</h3>
                  {INTERNET_QUESTIONS.map((q, idx) => (
                    <div className="glass-panel question-card" key={idx}>
                      <p className="question-text">{idx + 1}. {q}</p>
                      <div className="likert-scale">
                        {[0, 1, 2, 3, 4, 5].map((val) => (
                          <button 
                            key={val}
                            type="button" 
                            className={`likert-btn ${internetAnswers[idx] === val ? 'active' : ''}`}
                            onClick={() => handleAnswerSelect('internet', idx, val)}
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Form Wizard Stage 2: Depression Scale */}
              {wizardStep === 2 && (
                <div className="animate-fade-in">
                  <h3 style={{ marginBottom: '20px' }}>Part 2: Depression Score Indicators</h3>
                  {DEPRESSION_QUESTIONS.map((q, idx) => (
                    <div className="glass-panel question-card" key={idx} style={{ borderLeftColor: 'var(--color-secondary)' }}>
                      <p className="question-text">{idx + 1}. {q}</p>
                      <div className="likert-scale">
                        {[0, 1, 2, 3, 4, 5].map((val) => (
                          <button 
                            key={val}
                            type="button" 
                            className={`likert-btn ${depressionAnswers[idx] === val ? 'active' : ''}`}
                            onClick={() => handleAnswerSelect('depression', idx, val)}
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Form Wizard Stage 3: Anxiety Scale */}
              {wizardStep === 3 && (
                <div className="animate-fade-in">
                  <h3 style={{ marginBottom: '20px' }}>Part 3: Anxiety Score Indicators</h3>
                  {ANXIETY_QUESTIONS.map((q, idx) => (
                    <div className="glass-panel question-card" key={idx} style={{ borderLeftColor: 'var(--color-accent)' }}>
                      <p className="question-text">{idx + 1}. {q}</p>
                      <div className="likert-scale">
                        {[0, 1, 2, 3, 4, 5].map((val) => (
                          <button 
                            key={val}
                            type="button" 
                            className={`likert-btn ${anxietyAnswers[idx] === val ? 'active' : ''}`}
                            onClick={() => handleAnswerSelect('anxiety', idx, val)}
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Wizard Nav buttons */}
              <div className="wizard-footer">
                {wizardStep > 0 ? (
                  <button 
                    type="button" 
                    className="btn-secondary" 
                    onClick={() => setWizardStep(prev => prev - 1)}
                  >
                    <ChevronLeft size={18} />
                    <span>Previous</span>
                  </button>
                ) : (
                  <div></div> // Spacer
                )}

                {wizardStep < 3 ? (
                  <button 
                    type="button" 
                    className="btn-primary" 
                    onClick={() => {
                      if (wizardStep === 0) {
                        if (!personalInfo.name || !personalInfo.email || personalInfo.gender === 'Select') {
                          alert('Please enter your Name, Email, and Gender first.');
                          return;
                        }
                      }
                      setWizardStep(prev => prev + 1);
                      window.scrollTo(0, 0);
                    }}
                  >
                    <span>Continue</span>
                    <ChevronRight size={18} />
                  </button>
                ) : (
                  <button 
                    type="button" 
                    className="btn-primary" 
                    style={{ background: 'linear-gradient(135deg, var(--color-normal), #059669)' }}
                    onClick={handleWizardSubmit}
                    disabled={submittingAssessment}
                  >
                    {submittingAssessment ? (
                      <RefreshCw className="spinner" style={{ width: '20px', height: '20px' }} />
                    ) : (
                      <>
                        <span>Submit Assessment</span>
                        <Send size={18} />
                      </>
                    )}
                  </button>
                )}
              </div>
              
            </div>
          </div>
        )}

        {/* TAB: Assessment Results Dashboard */}
        {currentTab === 'results' && assessmentResult && (
          <div className="results-dashboard animate-fade-in">
            <div className="glass-panel" style={{ padding: '40px', marginBottom: '40px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '30px' }}>
                <div>
                  <h1 style={{ fontSize: '2.2rem', marginBottom: '6px' }}>Hi, {assessmentResult.name}</h1>
                  <p style={{ color: 'var(--text-secondary)' }}>Here is your comprehensive mental health and digital well-being diagnostic profile.</p>
                </div>
                <button onClick={resetAssessment} className="btn-secondary">
                  <RefreshCw size={18} />
                  <span>Start New Assessment</span>
                </button>
              </div>

              {assessmentResult.fallback && (
                <div className="glass-panel" style={{ padding: '12px 18px', marginBottom: '30px', borderColor: 'var(--color-mild)', background: 'rgba(245,158,11,0.05)', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  ⚠️ Result rendered in local standalone mode. Connection to DB failed, but your scores were successfully compiled.
                </div>
              )}

              {/* Score metrics boxes */}
              <div className="results-summary-cards">
                
                {/* Internet Score */}
                <div className={`glass-panel result-metric-card metric-card-${getInternetStatus(assessmentResult.internet_score).label.toLowerCase()}`}>
                  <div className="metric-label">Internet Addiction Score</div>
                  <div className="metric-value-container">
                    <span className="metric-val">{assessmentResult.internet_score}</span>
                    <span className="metric-max">/100</span>
                  </div>
                  <div className="metric-status" style={{ color: getInternetStatus(assessmentResult.internet_score).color }}>
                    {getInternetStatus(assessmentResult.internet_score).label} Condition
                  </div>
                </div>

                {/* Depression Score */}
                <div className={`glass-panel result-metric-card metric-card-${getDepressionStatus(assessmentResult.depression_score).label.toLowerCase()}`}>
                  <div className="metric-label">Depression Severity Score</div>
                  <div className="metric-value-container">
                    <span className="metric-val">{assessmentResult.depression_score}</span>
                    <span className="metric-max">/40</span>
                  </div>
                  <div className="metric-status" style={{ color: getDepressionStatus(assessmentResult.depression_score).color }}>
                    {getDepressionStatus(assessmentResult.depression_score).label} Condition
                  </div>
                </div>

                {/* Anxiety Score */}
                <div className={`glass-panel result-metric-card metric-card-${getAnxietyStatus(assessmentResult.anxiety_score).label.toLowerCase()}`}>
                  <div className="metric-label">Anxiety Severity Score</div>
                  <div className="metric-value-container">
                    <span className="metric-val">{assessmentResult.anxiety_score}</span>
                    <span className="metric-max">/35</span>
                  </div>
                  <div className="metric-status" style={{ color: getAnxietyStatus(assessmentResult.anxiety_score).color }}>
                    {getAnxietyStatus(assessmentResult.anxiety_score).label} Condition
                  </div>
                </div>

              </div>

              {/* Comparison scales chart tables */}
              <div className="info-section">
                <h3 style={{ marginBottom: '20px' }}>Diagnostic Rating Table Reference</h3>
                <div className="interpret-table-wrapper">
                  <table className="interpret-table">
                    <thead>
                      <tr>
                        <th>Condition Scale</th>
                        <th>Depression Score (0-40)</th>
                        <th>Anxiety Score (0-35)</th>
                        <th>Internet Score (0-100)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr style={{ background: 'rgba(16, 185, 129, 0.05)' }}>
                        <td style={{ color: 'var(--color-normal)', fontWeight: 700 }}>Normal</td>
                        <td>0 - 6</td>
                        <td>0 - 7</td>
                        <td>0 - 30</td>
                      </tr>
                      <tr style={{ background: 'rgba(245, 158, 11, 0.05)' }}>
                        <td style={{ color: 'var(--color-mild)', fontWeight: 700 }}>Mild</td>
                        <td>7 - 13</td>
                        <td>8 - 10</td>
                        <td>31 - 49</td>
                      </tr>
                      <tr style={{ background: 'rgba(249, 115, 22, 0.05)' }}>
                        <td style={{ color: 'var(--color-moderate)', fontWeight: 700 }}>Moderate</td>
                        <td>14 - 19</td>
                        <td>11 - 14</td>
                        <td>50 - 79</td>
                      </tr>
                      <tr style={{ background: 'rgba(239, 68, 68, 0.05)' }}>
                        <td style={{ color: 'var(--color-severe)', fontWeight: 700 }}>Severe</td>
                        <td>20 - 40</td>
                        <td>15 - 35</td>
                        <td>80 - 100</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Action advice */}
              <div className="glass-panel" style={{ marginTop: '40px', padding: '30px', borderLeft: '4px solid var(--color-primary)' }}>
                <h4 style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '12px' }}>
                  <Sparkles size={20} color="var(--color-primary)" />
                  Insights & Digital Care Plan
                </h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '15px' }}>
                  Research displays a strong feedback loop between dopamine triggers from internet addiction (high score indicators) and escalating signs of panic, edge feelings (anxiety) and motivation drop (depression). 
                </p>
                <ul style={{ paddingLeft: '20px', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.8' }}>
                  <li>Implement digital sandboxes (blocking devices post 9 PM).</li>
                  <li>Schedule dopamine-free windows of outdoor activities (minimum 40 mins/day).</li>
                  <li>If severe, consult professional counselors to work through habits in comfortable environments.</li>
                </ul>
              </div>

            </div>
          </div>
        )}

        {/* TAB: History Dashboard */}
        {currentTab === 'history' && (
          <div className="history-section animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
              <div>
                <h2>Assessments Log Database</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Review all previous logs saved into the local datastore.</p>
              </div>
              <button onClick={fetchHistory} className="btn-secondary" disabled={historyLoading}>
                <RefreshCw size={16} className={historyLoading ? 'spinner' : ''} />
                <span>Sync Records</span>
              </button>
            </div>

            {historyLoading ? (
              <div style={{ textAlign: 'center', padding: '60px' }}>
                <div className="spinner"></div>
                <p style={{ color: 'var(--text-muted)', marginTop: '20px' }}>Fetching records...</p>
              </div>
            ) : apiHistory.length > 0 ? (
              <div className="history-grid">
                {apiHistory.map((item) => {
                  const dateStr = new Date(item.created_at).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  });
                  return (
                    <div className="glass-panel history-card" key={item.id}>
                      <div className="history-header">
                        <span className="history-name">{item.name} ({item.gender})</span>
                        <span className="history-date">{dateStr}</span>
                      </div>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>{item.email}</p>
                      
                      <div className="history-scores-row">
                        <div className="history-score-item">
                          <span className="history-score-label">Internet</span>
                          <span className="history-score-val" style={{ color: getInternetStatus(item.internet_score).color }}>
                            {item.internet_score}
                          </span>
                        </div>
                        <div className="history-score-item">
                          <span className="history-score-label">Depression</span>
                          <span className="history-score-val" style={{ color: getDepressionStatus(item.depression_score).color }}>
                            {item.depression_score}
                          </span>
                        </div>
                        <div className="history-score-item">
                          <span className="history-score-label">Anxiety</span>
                          <span className="history-score-val" style={{ color: getAnxietyStatus(item.anxiety_score).color }}>
                            {item.anxiety_score}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="glass-panel" style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                <ClipboardCheck size={48} style={{ opacity: 0.3, marginBottom: '20px' }} />
                <p>No logged assessments found in DB.</p>
                <button onClick={resetAssessment} className="btn-primary" style={{ marginTop: '20px' }}>
                  Take Assessment Now
                </button>
              </div>
            )}
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="footer">
        <p>&copy; 2026 DepressedMe. Reworked from Legacy templates to Premium Decoupled Architecture.</p>
      </footer>
    </div>
  );
}

export default App;
