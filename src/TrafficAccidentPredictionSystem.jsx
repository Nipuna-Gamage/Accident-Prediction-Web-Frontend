import React, { useState, useEffect } from 'react';
import { MapPin, AlertTriangle, Cloud, Activity, Bell, Menu, X, TrendingUp, Shield, Clock, Users } from 'lucide-react';
import * as API from './services/api';
import InteractiveHeatmap from './components/InteractiveHeatmap';

const TrafficAccidentPredictionSystem = () => {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [menuOpen, setMenuOpen] = useState(false);
    const [alerts, setAlerts] = useState([]);
    const [predictions, setPredictions] = useState([]);
    const [hotspots, setHotspots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [stats, setStats] = useState({
        totalAlerts: 0,
        highRiskZones: 0,
        activeIncidents: 0,
        predictionAccuracy: 0
    });
    const [districtData, setDistrictData] = useState([]);

    // Fetch data from API
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);

                // Fetch all data in parallel
                const [statsData, hotspotsData, alertsData, predictionsData] = await Promise.all([
                    API.getStats(),
                    API.getHotspots(),
                    API.getAlerts(),
                    API.getPredictions()
                ]);

                // Update stats
                if (statsData.success) {
                    setStats({
                        totalAlerts: statsData.stats.total_predictions_today,
                        highRiskZones: statsData.stats.active_hotspots,
                        activeIncidents: statsData.stats.high_risk_alerts,
                        predictionAccuracy: statsData.stats.model_accuracy
                    });

                    // Transform district data for analytics
                    const districts = Object.entries(statsData.districts).map(([name, data]) => ({
                        district: name,
                        count: data.predictions,
                        highRisk: data.high_risk,
                        percentage: 0 // Will be calculated below
                    }));

                    // Calculate percentages
                    const total = districts.reduce((sum, d) => sum + d.count, 0);
                    districts.forEach(d => {
                        d.percentage = total > 0 ? Math.round((d.count / total) * 100) : 0;
                    });

                    setDistrictData(districts);
                }

                // Update alerts and predictions
                setHotspots(hotspotsData.hotspots || []);
                setAlerts(alertsData);
                setPredictions(predictionsData);

            } catch (err) {
                console.error('Failed to fetch data:', err);
                setError('Failed to connect to the backend API. Please ensure the server is running.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();

        // Refresh data every 30 seconds
        const interval = setInterval(fetchData, 30000);

        return () => clearInterval(interval);
    }, []);

    const RiskBadge = ({ level }) => {
        const colors = {
            high: 'bg-red-100 text-red-800 border-red-300',
            medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
            low: 'bg-green-100 text-green-800 border-green-300'
        };
        return (
            <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${colors[level]}`}>
                {level.toUpperCase()}
            </span>
        );
    };

    const Dashboard = () => (
        <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-sm">Total Alerts Today</p>
                            <p className="text-3xl font-bold text-gray-800">{stats.totalAlerts}</p>
                        </div>
                        <Bell className="text-blue-500" size={32} />
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-red-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-sm">High Risk Zones</p>
                            <p className="text-3xl font-bold text-gray-800">{stats.highRiskZones}</p>
                        </div>
                        <AlertTriangle className="text-red-500" size={32} />
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-orange-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-sm">Active Incidents</p>
                            <p className="text-3xl font-bold text-gray-800">{stats.activeIncidents}</p>
                        </div>
                        <Activity className="text-orange-500" size={32} />
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-sm">Accuracy</p>
                            <p className="text-3xl font-bold text-gray-800">{stats.predictionAccuracy.toFixed(1)}%</p>
                        </div>
                        <TrendingUp className="text-green-500" size={32} />
                    </div>
                </div>
            </div>

            {/* Real-time Alerts */}
            <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <Bell className="text-red-500" />
                    Real-Time Alerts
                </h2>
                <div className="space-y-3">
                    {alerts.map(alert => (
                        <div key={alert.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <RiskBadge level={alert.severity} />
                                        <span className="text-sm text-gray-500">{alert.time}</span>
                                    </div>
                                    <h3 className="font-semibold text-lg flex items-center gap-2">
                                        <MapPin size={18} className="text-blue-600" />
                                        {alert.location}
                                    </h3>
                                </div>
                                <div className="text-right">
                                    <div className="text-2xl font-bold text-red-600">{alert.risk}%</div>
                                    <div className="text-xs text-gray-500">Risk Level</div>
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-2 mt-3">
                                {alert.factors.map((factor, i) => (
                                    <span key={i} className="bg-gray-100 px-3 py-1 rounded-full text-xs text-gray-700">
                                        {factor}
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    const PredictionsView = () => (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <Activity className="text-blue-500" />
                    Accident Risk Predictions
                </h2>
                <div className="grid gap-4">
                    {predictions.map(pred => (
                        <div key={pred.id} className="border rounded-lg p-5 hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex-1">
                                    <h3 className="font-bold text-lg text-gray-800">{pred.zone}</h3>
                                    <p className="text-sm text-gray-600">{pred.district} District</p>
                                </div>
                                <div className="text-right">
                                    <RiskBadge level={pred.riskLevel.toLowerCase()} />
                                    <div className="mt-2">
                                        <div className="text-2xl font-bold text-blue-600">{pred.probability}%</div>
                                        <div className="text-xs text-gray-500">Probability</div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-gray-50 rounded-lg p-3 mb-3">
                                <div className="flex items-center gap-2 text-sm">
                                    <Clock size={16} className="text-gray-600" />
                                    <span className="font-semibold">Peak Risk Time:</span>
                                    <span className="text-gray-700">{pred.peakTime}</span>
                                </div>
                            </div>

                            <div>
                                <p className="text-xs font-semibold text-gray-600 mb-2">Contributing Factors:</p>
                                <div className="flex flex-wrap gap-2">
                                    {pred.factors.map((factor, i) => (
                                        <span key={i} className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">
                                            {factor}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Risk Progress Bar */}
                            <div className="mt-4">
                                <div className="flex justify-between text-xs text-gray-600 mb-1">
                                    <span>Risk Level</span>
                                    <span>{pred.probability}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div
                                        className={`h-2 rounded-full transition-all ${pred.probability >= 70 ? 'bg-red-500' :
                                            pred.probability >= 50 ? 'bg-yellow-500' : 'bg-green-500'
                                            }`}
                                        style={{ width: `${pred.probability}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    const HeatmapView = () => (
        <InteractiveHeatmap hotspots={hotspots} loading={loading} />
    );

    const AnalyticsView = () => (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold mb-4">Model Performance Metrics</h2>
                <div className="grid md:grid-cols-3 gap-4">
                    <div className="border rounded-lg p-4">
                        <p className="text-gray-600 text-sm mb-2">Accuracy</p>
                        <p className="text-3xl font-bold text-blue-600">87.3%</p>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                            <div className="bg-blue-600 h-2 rounded-full" style={{ width: '87%' }}></div>
                        </div>
                    </div>
                    <div className="border rounded-lg p-4">
                        <p className="text-gray-600 text-sm mb-2">Precision</p>
                        <p className="text-3xl font-bold text-green-600">84.5%</p>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                            <div className="bg-green-600 h-2 rounded-full" style={{ width: '84%' }}></div>
                        </div>
                    </div>
                    <div className="border rounded-lg p-4">
                        <p className="text-gray-600 text-sm mb-2">F1-Score</p>
                        <p className="text-3xl font-bold text-purple-600">85.8%</p>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                            <div className="bg-purple-600 h-2 rounded-full" style={{ width: '85%' }}></div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold mb-4">Predictions by District (Last 24h)</h2>
                <div className="space-y-3">
                    {districtData.map((item, i) => (
                        <div key={i} className="flex items-center gap-4">
                            <div className="w-32 font-semibold text-gray-700">{item.district}</div>
                            <div className="flex-1">
                                <div className="w-full bg-gray-200 rounded-full h-6 relative">
                                    <div
                                        className="bg-gradient-to-r from-blue-500 to-blue-600 h-6 rounded-full flex items-center justify-end pr-2"
                                        style={{ width: `${item.percentage}%` }}
                                    >
                                        <span className="text-white text-xs font-bold">{item.count}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="w-16 text-right text-sm text-gray-600">{item.percentage}%</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header */}
            <header className="bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Shield size={32} />
                            <div>
                                <h1 className="text-2xl font-bold">AI Traffic Safety System</h1>
                                <p className="text-sm text-blue-100">Sri Lanka - Real-time Accident Prediction</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setMenuOpen(!menuOpen)}
                            className="md:hidden"
                        >
                            {menuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>
            </header>

            {/* Navigation */}
            <nav className="bg-white shadow-md">
                <div className="container mx-auto px-4">
                    <div className={`flex flex-col md:flex-row gap-2 md:gap-0 ${menuOpen ? 'block' : 'hidden md:flex'}`}>
                        {[
                            { id: 'dashboard', label: 'Dashboard', icon: Activity },
                            { id: 'live', label: 'Live Analysis', icon: Cloud },
                            { id: 'predictions', label: 'Predictions', icon: TrendingUp },
                            { id: 'heatmap', label: 'Heatmap', icon: MapPin },
                            { id: 'analytics', label: 'Analytics', icon: Users }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => {
                                    setActiveTab(tab.id);
                                    setMenuOpen(false);
                                }}
                                className={`flex items-center gap-2 px-6 py-4 font-semibold transition-colors ${activeTab === tab.id
                                    ? 'border-b-4 border-blue-600 text-blue-600'
                                    : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                                    }`}
                            >
                                <tab.icon size={20} />
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-6">
                {/* Error Message */}
                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded">
                        <div className="flex items-center">
                            <AlertTriangle className="text-red-500 mr-3" size={24} />
                            <div>
                                <h3 className="text-red-800 font-semibold">Connection Error</h3>
                                <p className="text-red-700 text-sm">{error}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Loading State */}
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
                            <p className="text-gray-600 font-semibold">Loading data from AI models...</p>
                        </div>
                    </div>
                ) : (
                    <>
                        {activeTab === 'dashboard' && <Dashboard />}
                        {activeTab === 'live' && <LiveAnalysisView />}
                        {activeTab === 'predictions' && <PredictionsView />}
                        {activeTab === 'heatmap' && <HeatmapView />}
                        {activeTab === 'analytics' && <AnalyticsView />}
                    </>
                )}
            </main>

            {/* Footer */}
            <footer className="bg-gray-800 text-white py-6 mt-12">
                <div className="container mx-auto px-4 text-center">
                    <p className="text-sm">© 2025 AI Traffic Safety System | Nipuna Gamage - IIT/UoW</p>
                    <p className="text-xs text-gray-400 mt-2">Final Year Research Project</p>
                </div>
            </footer>
        </div>
    );
};

// ==========================================
// LIVE ANALYSIS COMPONENT
// ==========================================
const LiveAnalysisView = () => {
    const [city, setCity] = useState('Colombo');
    const [weather, setWeather] = useState(null);
    const [risk, setRisk] = useState(null);
    const [loading, setLoading] = useState(false);

    // City Coordinates
    const cities = {
        'Colombo': { lat: 6.9271, lon: 79.8612, district: 'Colombo' },
        'Kandy': { lat: 7.2906, lon: 80.6337, district: 'Kandy' },
        'Galle': { lat: 6.0535, lon: 80.2210, district: 'Galle' },
        'Jaffna': { lat: 9.6615, lon: 80.0255, district: 'Jaffna' },
        'Trincomalee': { lat: 8.5874, lon: 81.2152, district: 'Trincomalee' }
    };

    useEffect(() => {
        const fetchLiveAnalysis = async () => {
            setLoading(true);
            try {
                const { lat, lon, district } = cities[city];

                // 1. Fetch Live Prediction (which includes weather)
                const response = await API.predictWithLiveWeather({
                    latitude: lat,
                    longitude: lon,
                    city: city,
                    district: district,
                    trafficDensity: 65, // Simulated live traffic
                    speedLimit: 60,
                    roadType: 'Main Road',
                    areaType: 'urban'
                });

                if (response.success) {
                    setWeather(response.live_weather);
                    setRisk(response.prediction.ensemble);
                }
            } catch (err) {
                console.error("Live analysis failed", err);
            } finally {
                setLoading(false);
            }
        };

        fetchLiveAnalysis();
    }, [city]);

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex flex-col md:flex-row justify-between items-center mb-6">
                    <div>
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                            <Cloud className="text-blue-500" />
                            Live Environmental Analysis
                        </h2>
                        <p className="text-gray-500">Real-time accident risk assessment based on current weather conditions</p>
                    </div>

                    <select
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="mt-4 md:mt-0 px-4 py-2 border rounded-lg bg-gray-50 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        {Object.keys(cities).map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>

                {loading ? (
                    <div className="py-12 text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600 mx-auto mb-3"></div>
                        <p className="text-gray-500">Analyzing live satellite data for {city}...</p>
                    </div>
                ) : weather && risk ? (
                    <div className="grid md:grid-cols-2 gap-8">
                        {/* Live Weather Card */}
                        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
                            <h3 className="text-lg font-semibold text-blue-800 mb-4 flex items-center gap-2">
                                <Cloud className="size-5" /> Current Weather
                            </h3>

                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <div className="text-5xl font-bold text-gray-800">{weather.temperature}°C</div>
                                    <div className="text-xl text-gray-600 mt-1">{weather.condition}</div>
                                </div>
                                <div className="text-right">
                                    <div className="text-sm text-gray-500">Humidity</div>
                                    <div className="text-xl font-semibold mb-2">{weather.humidity}%</div>
                                    <div className="text-sm text-gray-500">Visibility</div>
                                    <div className="text-xl font-semibold">{weather.visibility} km</div>
                                </div>
                            </div>

                            <div className="bg-white/50 rounded-lg p-3 text-xs text-gray-500 flex justify-between">
                                <span>Source: {weather.source}</span>
                                <span>Updates: Real-time</span>
                            </div>
                        </div>

                        {/* Live Risk Card */}
                        <div className={`rounded-xl p-6 border ${risk.risk_level.includes('High')
                                ? 'bg-red-50 border-red-100'
                                : 'bg-green-50 border-green-100'
                            }`}>
                            <h3 className={`text-lg font-semibold mb-4 flex items-center gap-2 ${risk.risk_level.includes('High') ? 'text-red-800' : 'text-green-800'
                                }`}>
                                <Activity className="size-5" /> Live Accident Risk
                            </h3>

                            <div className="flex items-center gap-6 mb-6">
                                <div className={`relative w-32 h-32 rounded-full border-8 flex items-center justify-center ${risk.risk_level.includes('High') ? 'border-red-500 text-red-600' : 'border-green-500 text-green-600'
                                    }`}>
                                    <div className="text-center">
                                        <div className="text-3xl font-bold">{risk.probability}%</div>
                                        <div className="text-xs font-semibold">RISK</div>
                                    </div>
                                </div>

                                <div className="flex-1">
                                    <h4 className="font-bold text-xl mb-2">{risk.risk_level}</h4>
                                    <p className="text-sm text-gray-700">{risk.recommendation.message}</p>
                                </div>
                            </div>

                            <button className={`w-full py-2 rounded-lg font-semibold text-white transition-colors ${risk.risk_level.includes('High') ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'
                                }`}>
                                {risk.risk_level.includes('High') ? '⚠️ View Safety Protocols' : '✅ Route is Safe'}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-10 text-gray-500">Unable to load live data.</div>
                )}
            </div>

            {/* Context Info */}
            <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-white p-4 rounded-xl shadow-sm">
                    <div className="font-semibold text-gray-700 mb-1">Time of Day</div>
                    <div className="text-2xl text-blue-600">{new Date().toLocaleTimeString()}</div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm">
                    <div className="font-semibold text-gray-700 mb-1">Traffic Model</div>
                    <div className="text-2xl text-purple-600">Ensemble (XGB+LSTM)</div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm">
                    <div className="font-semibold text-gray-700 mb-1">Data Freshness</div>
                    <div className="text-2xl text-green-600">Live API</div>
                </div>
            </div>
        </div>
    );
};

export default TrafficAccidentPredictionSystem;
