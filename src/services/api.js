/**
 * API Service Layer
 * Handles all communication with the Flask backend
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

/**
 * Generic fetch wrapper with error handling
 */
async function fetchAPI(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
            ...options,
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status} ${response.statusText}`);
        }

        return await response.json();
    } catch (error) {
        console.error(`Failed to fetch ${endpoint}:`, error);
        throw error;
    }
}

/**
 * Check API health status
 */
export async function checkHealth() {
    return fetchAPI('/api/health');
}

/**
 * Get system statistics
 */
export async function getStats() {
    return fetchAPI('/api/stats');
}

/**
 * Get accident hotspots
 */
export async function getHotspots() {
    return fetchAPI('/api/hotspots');
}

/**
 * Make a single prediction
 * @param {Object} data - Prediction input data
 */
export async function makePrediction(data) {
    return fetchAPI('/api/predict', {
        method: 'POST',
        body: JSON.stringify(data),
    });
}

/**
 * Make batch predictions
 * @param {Array} dataArray - Array of prediction inputs
 */
export async function makeBatchPrediction(dataArray) {
    return fetchAPI('/api/predict/batch', {
        method: 'POST',
        body: JSON.stringify({ data: dataArray }),
    });
}

/**
 * Get real-time alerts (derived from hotspots)
 */
export async function getAlerts() {
    const hotspotsData = await getHotspots();

    // Transform hotspots into alerts format
    return hotspotsData.hotspots.map((hotspot, index) => ({
        id: index + 1,
        location: `${hotspot.city}, ${hotspot.district}`,
        severity: hotspot.risk_probability >= 70 ? 'high' :
            hotspot.risk_probability >= 50 ? 'medium' : 'low',
        risk: Math.round(hotspot.risk_probability),
        time: 'Real-time',
        factors: hotspot.weather ? [
            `Weather: ${hotspot.weather.condition}`,
            `Traffic: ${hotspot.traffic_density}%`,
            `Visibility: ${hotspot.weather.visibility}km`
        ] : getFactorsFromRisk(hotspot.risk_probability),
        latitude: hotspot.latitude,
        longitude: hotspot.longitude,
        trafficDensity: hotspot.traffic_density || 50
    }));
}

/**
 * Get predictions by zone (derived from hotspots)
 */
export async function getPredictions() {
    const hotspotsData = await getHotspots();

    return hotspotsData.hotspots.map((hotspot, index) => ({
        id: index + 1,
        zone: hotspot.city,
        district: hotspot.district,
        riskLevel: hotspot.risk_probability >= 70 ? 'High' :
            hotspot.risk_probability >= 50 ? 'Medium' : 'Low',
        probability: Math.round(hotspot.risk_probability),
        peakTime: getPeakTimeFromRisk(hotspot.risk_probability),
        factors: getFactorsFromRisk(hotspot.risk_probability),
        latitude: hotspot.latitude,
        longitude: hotspot.longitude
    }));
}

/**
 * Helper function to determine factors based on risk level
 */
function getFactorsFromRisk(risk) {
    const factors = [];

    if (risk >= 80) {
        factors.push('Critical traffic density', 'High accident history', 'Poor road conditions');
    } else if (risk >= 70) {
        factors.push('Heavy traffic', 'Weather conditions', 'Historical patterns');
    } else if (risk >= 50) {
        factors.push('Moderate traffic', 'Rush hour', 'Road work');
    } else {
        factors.push('Light traffic', 'Good visibility');
    }

    return factors;
}

/**
 * Helper function to determine peak time based on risk level
 */
function getPeakTimeFromRisk(risk) {
    if (risk >= 80) return '17:00 - 19:00';
    if (risk >= 70) return '08:00 - 10:00';
    if (risk >= 50) return '12:00 - 14:00';
    return '14:00 - 16:00';
}

/**
 * Get live weather data
 * @param {Object} params - { lat, lon, city }
 */
export async function getLiveWeather(params = {}) {
    const query = new URLSearchParams(params).toString();
    return fetchAPI(`/api/weather?${query}`);
}

/**
 * Make a prediction using live weather data
 * @param {Object} data - Prediction input data (without weather/temp/etc)
 */
export async function predictWithLiveWeather(data) {
    return fetchAPI('/api/predict/live', {
        method: 'POST',
        body: JSON.stringify(data),
    });
}

export default {
    checkHealth,
    getStats,
    getHotspots,
    makePrediction,
    makeBatchPrediction,
    getAlerts,
    getPredictions,
    getLiveWeather,
    predictWithLiveWeather
};
