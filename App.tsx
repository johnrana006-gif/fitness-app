
import React, { useState, useEffect, useRef } from 'react';
import { 
  Home, 
  MessageCircle, 
  Plus, 
  Search, 
  Camera, 
  Mic, 
  Settings, 
  User, 
  Calendar, 
  ChevronRight,
  ChevronLeft,
  X,
  PieChart,
  Target,
  Info
} from 'lucide-react';
import { GoalMode, UserProfile, MealLog, FoodItem, ChatMessage, HealthScore } from './types';
import { analyzeFoodText, analyzeFoodImage, getCoachResponse } from './services/geminiService';
import NutritionCircle from './components/NutritionCircle';
import FoodLogItem from './components/FoodLogItem';

const App: React.FC = () => {
  // Navigation
  const [activeTab, setActiveTab] = useState<'home' | 'coach' | 'profile'>('home');
  
  // App State
  const [user, setUser] = useState<UserProfile>({
    name: "Aman",
    goal: GoalMode.STAY_HEALTHY,
    dailyCalorieTarget: 2200
  });

  const [logs, setLogs] = useState<MealLog[]>([
    {
      id: '1',
      timestamp: Date.now() - 3600000 * 4,
      type: 'breakfast',
      items: [
        { name: 'Roti', portion: '2 medium', calories: 170, protein: 6, carbs: 36, fat: 1, healthScore: HealthScore.A },
        { name: 'Omelette', portion: '2 eggs', calories: 180, protein: 14, carbs: 2, fat: 12, healthScore: HealthScore.B }
      ]
    }
  ]);

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    { role: 'model', text: "Namaste! I'm your Aahaar coach. How can I help you eat better today?", timestamp: Date.now() }
  ]);

  // UI States
  const [isLogging, setIsLogging] = useState(false);
  const [logMethod, setLogMethod] = useState<'search' | 'photo' | 'voice' | null>(null);
  const [inputText, setInputText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isRecording, setIsRecording] = useState(false);

  const dailyCaloriesConsumed = logs.reduce((sum, log) => sum + log.items.reduce((s, i) => s + i.calories, 0), 0);

  // --- Handlers ---

  const handleLogFood = async (text: string) => {
    setIsAnalyzing(true);
    const result = await analyzeFoodText(text);
    if (result.items && result.items.length > 0) {
      addLog(result.items);
    }
    setIsAnalyzing(false);
    resetLogging();
  };

  const addLog = (items: FoodItem[]) => {
    const newLog: MealLog = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      type: 'snack', // Defaulting for simplicity
      items
    };
    setLogs([newLog, ...logs]);
  };

  const handleImageCapture = async () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(videoRef.current, 0, 0);
      const base64Data = canvas.toDataURL('image/jpeg').split(',')[1];
      
      setIsAnalyzing(true);
      const result = await analyzeFoodImage(base64Data);
      if (result.items && result.items.length > 0) {
        addLog(result.items);
      }
      setIsAnalyzing(false);
      stopCamera();
      resetLogging();
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access denied", err);
    }
  };

  const stopCamera = () => {
    cameraStream?.getTracks().forEach(track => track.stop());
    setCameraStream(null);
  };

  const handleCoachChat = async (text: string) => {
    const newUserMsg: ChatMessage = { role: 'user', text, timestamp: Date.now() };
    setChatHistory(prev => [...prev, newUserMsg]);
    
    setIsAnalyzing(true);
    const response = await getCoachResponse([...chatHistory, newUserMsg], user.goal);
    setChatHistory(prev => [...prev, { role: 'model', text: response, timestamp: Date.now() }]);
    setIsAnalyzing(false);
  };

  const resetLogging = () => {
    setIsLogging(false);
    setLogMethod(null);
    setInputText('');
    stopCamera();
  };

  // Render components based on state
  const renderHome = () => (
    <div className="pb-24">
      {/* Daily Progress */}
      <section className="bg-white p-6 rounded-b-[2rem] shadow-sm mb-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Namaste, {user.name}</h1>
            <p className="text-slate-500 text-sm">Let's keep your health on track.</p>
          </div>
          <button onClick={() => setActiveTab('profile')} className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
            <User size={20} />
          </button>
        </div>

        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-3xl p-6 text-white relative overflow-hidden shadow-lg shadow-indigo-200">
          <div className="relative z-10 flex justify-between items-center">
            <NutritionCircle current={dailyCaloriesConsumed} total={user.dailyCalorieTarget} label="Calories" />
            <div className="space-y-4 flex-1 ml-6">
              <div className="flex justify-between text-xs font-medium opacity-90">
                <span>Protein</span>
                <span>45g / 65g</span>
              </div>
              <div className="h-1.5 bg-white/20 rounded-full">
                <div className="h-full bg-white rounded-full" style={{ width: '69%' }}></div>
              </div>
              <div className="flex justify-between text-xs font-medium opacity-90">
                <span>Carbs</span>
                <span>120g / 250g</span>
              </div>
              <div className="h-1.5 bg-white/20 rounded-full">
                <div className="h-full bg-white rounded-full" style={{ width: '48%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="px-6 mb-8">
        <h3 className="text-lg font-bold text-slate-800 mb-4">How did you eat?</h3>
        <div className="grid grid-cols-3 gap-4">
          <button 
            onClick={() => { setLogMethod('search'); setIsLogging(true); }}
            className="flex flex-col items-center p-4 bg-white rounded-2xl shadow-sm border border-slate-100 hover:bg-slate-50 transition-colors"
          >
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 mb-2">
              <Search size={24} />
            </div>
            <span className="text-xs font-semibold text-slate-600">Search</span>
          </button>
          <button 
            onClick={() => { setLogMethod('photo'); setIsLogging(true); startCamera(); }}
            className="flex flex-col items-center p-4 bg-white rounded-2xl shadow-sm border border-slate-100 hover:bg-slate-50 transition-colors"
          >
            <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500 mb-2">
              <Camera size={24} />
            </div>
            <span className="text-xs font-semibold text-slate-600">Photo</span>
          </button>
          <button 
            onClick={() => { setLogMethod('voice'); setIsLogging(true); }}
            className="flex flex-col items-center p-4 bg-white rounded-2xl shadow-sm border border-slate-100 hover:bg-slate-50 transition-colors"
          >
            <div className="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center text-orange-500 mb-2">
              <Mic size={24} />
            </div>
            <span className="text-xs font-semibold text-slate-600">Voice</span>
          </button>
        </div>
      </section>

      {/* Logs */}
      <section className="px-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-slate-800">Recent Meals</h3>
          <button className="text-indigo-600 text-sm font-semibold">See All</button>
        </div>
        {logs.length > 0 ? (
          logs.map(log => (
            <div key={log.id} className="mb-4">
              <div className="flex items-center text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-2 gap-2">
                <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                <span className="h-px bg-slate-100 flex-1"></span>
                <span>{log.type}</span>
              </div>
              {log.items.map((item, idx) => (
                <FoodLogItem key={idx} item={item} />
              ))}
            </div>
          ))
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-300">
            <div className="text-slate-400 mb-2">No meals logged today.</div>
            <button className="text-indigo-600 font-semibold" onClick={() => setIsLogging(true)}>Log your first meal</button>
          </div>
        )}
      </section>
    </div>
  );

  const renderCoach = () => (
    <div className="flex flex-col h-screen max-h-screen">
      <header className="bg-white p-4 border-b border-slate-100 flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white shrink-0">
          <MessageCircle size={20} />
        </div>
        <div>
          <h2 className="font-bold text-slate-800">Aahaar Coach</h2>
          <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider">Online & Supportive</p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {chatHistory.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-4 rounded-2xl text-sm shadow-sm ${
              msg.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none' 
                : 'bg-white text-slate-700 rounded-tl-none border border-slate-100'
            }`}>
              {msg.text}
              <div className={`text-[9px] mt-1 opacity-60 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
        {isAnalyzing && (
          <div className="flex justify-start">
            <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm flex gap-1">
              <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></div>
              <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]"></div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white border-t border-slate-100">
        <div className="flex gap-2">
          <input 
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask about momo, rice, or weight..."
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && inputText) {
                handleCoachChat(inputText);
                setInputText('');
              }
            }}
          />
          <button 
            onClick={() => {
              if (inputText) {
                handleCoachChat(inputText);
                setInputText('');
              }
            }}
            className="bg-indigo-600 text-white p-2 rounded-xl"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
      <div className="h-16 shrink-0"></div> {/* Navbar space */}
    </div>
  );

  const renderProfile = () => (
    <div className="p-6 bg-slate-50 min-h-screen pb-24">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Profile Settings</h2>
      
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
              <User size={32} />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-800">{user.name}</h3>
              <p className="text-sm text-slate-500">Student • 22 years</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1">Health Goal</label>
              <select 
                value={user.goal}
                onChange={(e) => setUser({...user, goal: e.target.value as GoalMode})}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
              >
                {Object.values(GoalMode).map(mode => <option key={mode} value={mode}>{mode}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1">Daily Calorie Target</label>
              <input 
                type="number"
                value={user.dailyCalorieTarget}
                onChange={(e) => setUser({...user, dailyCalorieTarget: parseInt(e.target.value)})}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="bg-indigo-600 text-white p-6 rounded-3xl shadow-lg flex items-center justify-between">
          <div>
            <h4 className="font-bold mb-1">Weekly Insight</h4>
            <p className="text-xs opacity-80">You've reached your protein goal 4 days this week!</p>
          </div>
          <ChevronRight size={24} className="opacity-60" />
        </div>

        <button className="w-full p-4 bg-white rounded-2xl text-red-500 font-bold shadow-sm border border-slate-100">
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-50 relative overflow-hidden flex flex-col">
      
      {/* Dynamic Screen Content */}
      <main className="flex-1">
        {activeTab === 'home' && renderHome()}
        {activeTab === 'coach' && renderCoach()}
        {activeTab === 'profile' && renderProfile()}
      </main>

      {/* Logging Modal */}
      {isLogging && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end">
          <div className="w-full bg-white rounded-t-[2.5rem] p-6 pb-12 animate-in slide-in-from-bottom duration-300">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-800">
                {logMethod === 'search' && "Search Food"}
                {logMethod === 'photo' && "Analyze Photo"}
                {logMethod === 'voice' && "Describe Meal"}
              </h3>
              <button onClick={resetLogging} className="p-2 bg-slate-100 rounded-full">
                <X size={20} />
              </button>
            </div>

            {logMethod === 'search' && (
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    autoFocus
                    type="text"
                    placeholder="E.g. Dal Bhat, Momo, Roti..."
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleLogFood(inputText)}
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {['Dal Bhat', '2 Roti', '10 Momos', 'Lassi'].map(tag => (
                    <button key={tag} onClick={() => handleLogFood(tag)} className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-full text-xs font-medium">{tag}</button>
                  ))}
                </div>
              </div>
            )}

            {logMethod === 'photo' && (
              <div className="space-y-4">
                <div className="relative aspect-square bg-black rounded-3xl overflow-hidden shadow-inner">
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    className="w-full h-full object-cover"
                  />
                  {isAnalyzing && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white flex-col gap-4">
                      <div className="w-12 h-12 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
                      <p className="font-bold animate-pulse">Analyzing health scores...</p>
                    </div>
                  )}
                </div>
                {!isAnalyzing && (
                  <button 
                    onClick={handleImageCapture}
                    className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg shadow-lg shadow-indigo-200"
                  >
                    Capture Meal
                  </button>
                )}
              </div>
            )}

            {logMethod === 'voice' && (
              <div className="space-y-6 text-center">
                <div className="py-8">
                  <button 
                    onMouseDown={() => setIsRecording(true)}
                    onMouseUp={() => { setIsRecording(false); handleLogFood(inputText); }}
                    className={`w-24 h-24 rounded-full flex items-center justify-center transition-all ${
                      isRecording ? 'bg-indigo-600 scale-110 shadow-indigo-300' : 'bg-indigo-100 shadow-slate-200'
                    } shadow-xl relative mx-auto`}
                  >
                    <Mic size={32} className={isRecording ? 'text-white' : 'text-indigo-600'} />
                    {isRecording && <div className="absolute -inset-4 border-4 border-indigo-200 rounded-full animate-ping opacity-50"></div>}
                  </button>
                  <p className="mt-4 text-slate-500 text-sm">
                    {isRecording ? "Listening... Release to analyze" : "Hold to speak about your meal"}
                  </p>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl text-left border border-slate-100">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Example</p>
                  <p className="text-slate-600 italic">"I had a small bowl of rice with mixed vegetable curry and some curd."</p>
                </div>
              </div>
            )}

            {isAnalyzing && logMethod !== 'photo' && (
              <div className="flex flex-col items-center justify-center py-8">
                <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-slate-500 font-medium">Updating your Aahaar log...</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-slate-100 px-6 py-3 flex justify-between items-center z-40">
        <button 
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center gap-1 ${activeTab === 'home' ? 'text-indigo-600' : 'text-slate-400'}`}
        >
          <Home size={22} fill={activeTab === 'home' ? 'currentColor' : 'none'} />
          <span className="text-[10px] font-bold">Home</span>
        </button>
        <button 
          onClick={() => setActiveTab('coach')}
          className={`flex flex-col items-center gap-1 ${activeTab === 'coach' ? 'text-indigo-600' : 'text-slate-400'}`}
        >
          <MessageCircle size={22} fill={activeTab === 'coach' ? 'currentColor' : 'none'} />
          <span className="text-[10px] font-bold">Coach</span>
        </button>
        <button 
          onClick={() => { setLogMethod('search'); setIsLogging(true); }}
          className="bg-indigo-600 text-white w-14 h-14 rounded-2xl -mt-8 flex items-center justify-center shadow-lg shadow-indigo-200 border-4 border-white"
        >
          <Plus size={28} strokeWidth={3} />
        </button>
        <button 
          className="flex flex-col items-center gap-1 text-slate-400"
        >
          <Calendar size={22} />
          <span className="text-[10px] font-bold">History</span>
        </button>
        <button 
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center gap-1 ${activeTab === 'profile' ? 'text-indigo-600' : 'text-slate-400'}`}
        >
          <User size={22} fill={activeTab === 'profile' ? 'currentColor' : 'none'} />
          <span className="text-[10px] font-bold">Profile</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
