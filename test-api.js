// Quick test script to verify API connection
import * as API from './services/api.js';

async function testAPI() {
    console.log('🧪 Testing API Connection...\n');

    try {
        // Test 1: Health Check
        console.log('1️⃣ Testing Health Endpoint...');
        const health = await API.checkHealth();
        console.log('✅ Health:', health);

        // Test 2: Stats
        console.log('\n2️⃣ Testing Stats Endpoint...');
        const stats = await API.getStats();
        console.log('✅ Stats:', stats.stats);

        // Test 3: Hotspots
        console.log('\n3️⃣ Testing Hotspots Endpoint...');
        const hotspots = await API.getHotspots();
        console.log(`✅ Hotspots: Found ${hotspots.count} hotspots`);

        // Test 4: Alerts
        console.log('\n4️⃣ Testing Alerts (transformed)...');
        const alerts = await API.getAlerts();
        console.log(`✅ Alerts: ${alerts.length} alerts generated`);

        // Test 5: Predictions
        console.log('\n5️⃣ Testing Predictions (transformed)...');
        const predictions = await API.getPredictions();
        console.log(`✅ Predictions: ${predictions.length} predictions generated`);

        console.log('\n🎉 All API tests passed!');
    } catch (error) {
        console.error('❌ API Test Failed:', error.message);
    }
}

testAPI();
