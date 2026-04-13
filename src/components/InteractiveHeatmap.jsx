import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin } from 'lucide-react';

/**
 * Component to auto-fit map bounds to markers
 */
function MapBounds({ hotspots }) {
    const map = useMap();

    useEffect(() => {
        if (hotspots && hotspots.length > 0) {
            const bounds = hotspots.map(h => [h.latitude, h.longitude]);
            map.fitBounds(bounds, { padding: [50, 50] });
        }
    }, [hotspots, map]);

    return null;
}

/**
 * Interactive Heatmap Component
 * Displays accident hotspots on a map with color-coded risk levels
 */
export default function InteractiveHeatmap({ hotspots, loading }) {
    const [mapCenter] = useState([7.8731, 80.7718]); // Center of Sri Lanka

    /**
     * Get marker color based on risk probability
     */
    const getMarkerColor = (risk) => {
        if (risk >= 70) return '#ef4444'; // Red for high risk
        if (risk >= 50) return '#f59e0b'; // Orange for medium risk
        return '#22c55e'; // Green for low risk
    };

    /**
     * Get marker size based on traffic density (0-100)
     */
    const getMarkerSize = (trafficDensity) => {
        // Default to 15 if traffic_density is not available
        const density = trafficDensity || 50;
        return Math.min(10 + (density / 5), 30); // Size between 10-30
    };

    if (loading) {
        return (
            <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <MapPin className="text-red-500" />
                    Risk Heatmap
                </h2>
                <div className="bg-gradient-to-br from-green-100 via-yellow-100 to-red-100 rounded-lg h-96 flex items-center justify-center">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600 mx-auto mb-3"></div>
                        <p className="text-gray-600 font-semibold">Loading map data...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!hotspots || hotspots.length === 0) {
        return (
            <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <MapPin className="text-red-500" />
                    Risk Heatmap
                </h2>
                <div className="bg-gradient-to-br from-green-100 via-yellow-100 to-red-100 rounded-lg h-96 flex items-center justify-center">
                    <div className="text-center">
                        <MapPin size={48} className="text-gray-400 mx-auto mb-3" />
                        <p className="text-gray-600 font-semibold">No hotspot data available</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <MapPin className="text-red-500" />
                Risk Heatmap - {hotspots.length} Active Hotspots
            </h2>

            {/* Map Container */}
            <div className="rounded-lg overflow-hidden border-2 border-gray-200 shadow-lg" style={{ height: '500px' }}>
                <MapContainer
                    center={mapCenter}
                    zoom={8}
                    style={{ height: '100%', width: '100%' }}
                    scrollWheelZoom={true}
                >
                    {/* Base Map Layer */}
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    {/* Auto-fit bounds */}
                    <MapBounds hotspots={hotspots} />

                    {/* Hotspot Markers */}
                    {hotspots.map((hotspot, index) => (
                        <CircleMarker
                            key={index}
                            center={[hotspot.latitude, hotspot.longitude]}
                            radius={getMarkerSize(hotspot.traffic_density)}
                            fillColor={getMarkerColor(hotspot.risk_probability)}
                            color="#fff"
                            weight={2}
                            opacity={1}
                            fillOpacity={0.7}
                        >
                            <Popup>
                                <div className="p-2 min-w-[220px]">
                                    <h3 className="font-bold text-lg mb-2">{hotspot.city}</h3>
                                    <p className="text-sm text-gray-600 mb-2">{hotspot.district} District</p>

                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm font-semibold">Risk Level:</span>
                                            <span
                                                className="px-2 py-1 rounded text-xs font-bold text-white"
                                                style={{ backgroundColor: getMarkerColor(hotspot.risk_probability) }}
                                            >
                                                {hotspot.risk_probability.toFixed(1)}%
                                            </span>
                                        </div>

                                        {hotspot.risk_level && (
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm font-semibold">Status:</span>
                                                <span className="text-sm">{hotspot.risk_level}</span>
                                            </div>
                                        )}

                                        {hotspot.weather && (
                                            <>
                                                <div className="border-t pt-2 mt-2">
                                                    <p className="text-xs font-semibold text-gray-700 mb-1">Live Weather:</p>
                                                    <div className="text-xs space-y-1">
                                                        <div className="flex justify-between">
                                                            <span>Condition:</span>
                                                            <span className="font-medium">{hotspot.weather.condition}</span>
                                                        </div>
                                                        <div className="flex justify-between">
                                                            <span>Temperature:</span>
                                                            <span className="font-medium">{hotspot.weather.temperature}°C</span>
                                                        </div>
                                                        <div className="flex justify-between">
                                                            <span>Visibility:</span>
                                                            <span className="font-medium">{hotspot.weather.visibility} km</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </>
                                        )}

                                        {hotspot.traffic_density && (
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm font-semibold">Traffic:</span>
                                                <span className="text-sm">{hotspot.traffic_density}%</span>
                                            </div>
                                        )}

                                        <div className="text-xs text-gray-500 mt-2">
                                            📍 {hotspot.latitude.toFixed(4)}, {hotspot.longitude.toFixed(4)}
                                        </div>
                                    </div>
                                </div>
                            </Popup>
                        </CircleMarker>
                    ))}
                </MapContainer>
            </div>

            {/* Legend */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-6 bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                    <span className="text-sm font-medium">High Risk (70%+)</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-orange-500 rounded-full"></div>
                    <span className="text-sm font-medium">Medium Risk (50-70%)</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                    <span className="text-sm font-medium">Low Risk (&lt;50%)</span>
                </div>
                <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-gray-600" />
                    <span className="text-sm text-gray-600">Marker size = Traffic density</span>
                </div>
            </div>

            {/* Hotspot Summary */}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                {hotspots.slice(0, 3).map((hotspot, index) => (
                    <div
                        key={index}
                        className="border rounded-lg p-3 hover:shadow-md transition-shadow"
                        style={{ borderLeftWidth: '4px', borderLeftColor: getMarkerColor(hotspot.risk_probability) }}
                    >
                        <h4 className="font-bold text-sm">{hotspot.city}</h4>
                        <p className="text-xs text-gray-600">{hotspot.district}</p>
                        <div className="mt-2 space-y-1">
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-500">Traffic Density:</span>
                                <span className="text-xs font-medium">{hotspot.traffic_density || 'N/A'}%</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-500">Risk:</span>
                                <span className="text-sm font-bold" style={{ color: getMarkerColor(hotspot.risk_probability) }}>
                                    {hotspot.risk_probability.toFixed(1)}%
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
