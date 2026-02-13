import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Sprout, Recycle, Lightbulb, Droplets, CheckCircle, ExternalLink } from 'lucide-react';
import { useLocationContext } from '../../auth/LocationContext';

function SustainabilityAdaptationStrategy({ districts = [], apiBaseUrl }) {
  const { resolvedLocation, loadingLocation, permissionDenied } = useLocationContext();

  const [district, setDistrict] = useState(districts[0] || 'Mysuru');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [analysis, setAnalysis] = useState(null);

  useEffect(() => {
    // Avoid loop if districts not loaded yet or location is still resolving
    if (districts.length === 0 || loadingLocation) return;

    // Only auto-set from GPS if current district is empty or not in the valid list
    const isInvalid = !district || !districts.includes(district);

    if (resolvedLocation?.district && isInvalid) {
      setDistrict(resolvedLocation.district);
    } else if (!district) {
      setDistrict(districts[0]);
    }
  }, [resolvedLocation, districts, district, loadingLocation]);

  const isLocationLoading = loadingLocation && !resolvedLocation && !permissionDenied;

  const handleFetch = async () => {
    if (!apiBaseUrl || !district) return;
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${apiBaseUrl}/ndim/district-analysis/${encodeURIComponent(district)}`, {
        withCredentials: true,
      });
      setAnalysis(res.data?.data || null);
    } catch (err) {
      console.error('Sustainability analysis error', err);
      setError('Live sustainability insights are not available right now.');
      setAnalysis(null);
    } finally {
      setLoading(false);
    }
  };

  const avg = analysis?.avg_nutrition_metrics;
  const riskDist = analysis?.risk_distribution;
  const cropDist = analysis?.crop_distribution || {};

  // Auto-fetch once GPS-resolved district is available
  useEffect(() => {
    if (!apiBaseUrl || !district || isLocationLoading || permissionDenied) return;
    handleFetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiBaseUrl, district, isLocationLoading, permissionDenied]);

  // Very simple derived KPIs from NDIM analysis
  const carbonScore = avg ? Math.max(0, Math.min(100, avg.nutrition_score + 10)) : null;
  const waterSavingScore = analysis ? Math.max(0, Math.min(100, (analysis.recommendations_summary?.irrigation_improvement || 0))) : null;
  const soilHealthScore = avg ? Math.round((avg.cdi + avg.cif) / 2) : null;

  const dominantCrops = Object.entries(cropDist)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name]) => name);

  if (isLocationLoading) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-emerald-500 animate-pulse">
          <div className="h-4 w-52 bg-emerald-100 rounded mb-2" />
          <div className="h-3 w-72 bg-emerald-50 rounded" />
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="h-40 bg-emerald-50 rounded-lg animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-emerald-500">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <Recycle className="mr-3 h-7 w-7 text-emerald-600" />
              Sustainability & Adaptation Strategy
            </h2>
            <p className="text-gray-600 mt-2">
              District-level sustainability signals combining nutrition, water, and crop diversity.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <select
              className="rounded-full border border-emerald-400 bg-white px-3 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
            >
              {districts.length === 0 && <option value="">Select district</option>}
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleFetch}
              disabled={loading || !apiBaseUrl}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-600 text-white text-xs sm:text-sm font-semibold shadow hover:bg-emerald-700 disabled:opacity-60"
            >
              <Sprout size={16} />
              <span>{loading ? 'Loading…' : 'See Sustainability Insights'}</span>
            </button>
          </div>
        </div>
        {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      </div>

      {analysis && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg p-4 border border-emerald-200">
              <h4 className="font-semibold text-emerald-800 flex items-center gap-2">
                <Lightbulb size={18} className="text-emerald-600" />
                Carbon Footprint Improvements
              </h4>
              <p className="text-sm text-gray-600 mt-2">
                Estimated improvement potential based on current nutrition and risk profile.
              </p>
              <p className="mt-3 text-2xl font-bold text-emerald-700">
                {carbonScore != null ? `${carbonScore.toFixed(0)}%` : '--'}
              </p>
            </div>

            <div className="bg-white rounded-lg p-4 border border-emerald-200">
              <h4 className="font-semibold text-emerald-800 flex items-center gap-2">
                <Droplets size={18} className="text-sky-500" />
                Water Saving Metrics
              </h4>
              <p className="text-sm text-gray-600 mt-2">
                Share of recommendations focusing on irrigation efficiency and water-smart crops.
              </p>
              <p className="mt-3 text-2xl font-bold text-sky-400">
                {waterSavingScore != null ? `${waterSavingScore.toFixed(0)}%` : '--'}
              </p>
            </div>

            <div className="bg-white rounded-lg p-4 border border-emerald-200">
              <h4 className="font-semibold text-emerald-800 flex items-center gap-2">
                <Sprout size={18} className="text-lime-600" />
                Soil Health Indicator
              </h4>
              <p className="text-sm text-gray-600 mt-2">Composite index from crop diversity and climate impact factors.</p>
              <p className="mt-3 text-2xl font-bold text-lime-600">
                {soilHealthScore != null ? `${soilHealthScore.toFixed(0)}/100` : '--'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-lg p-4 border border-emerald-200">
              <h4 className="font-semibold text-emerald-800 mb-2">Sustainable Crop Rotation Ideas</h4>
              <p className="text-xs text-gray-600 mb-2">
                Based on dominant crops in {analysis.district_name || district}.
              </p>
              {dominantCrops.length > 0 ? (
                <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                  <li>
                    Rotate <span className="font-semibold">{dominantCrops[0]}</span> with legumes to improve soil
                    nitrogen and reduce fertilizer needs.
                  </li>
                  {dominantCrops[1] && (
                    <li>
                      Integrate <span className="font-semibold">{dominantCrops[1]}</span> in rabi season with cover crops
                      in off-season.
                    </li>
                  )}
                  {dominantCrops[2] && (
                    <li>
                      Use short-duration varieties of <span className="font-semibold">{dominantCrops[2]}</span> to manage
                      water stress years.
                    </li>
                  )}
                </ul>
              ) : (
                <p className="text-sm text-gray-600">Crop rotation suggestions will appear once district data loads.</p>
              )}
            </div>

            <div className="bg-white rounded-lg p-4 border border-emerald-200">
              <h4 className="font-semibold text-emerald-800 mb-2">Season-wise Efficiency</h4>
              <p className="text-xs text-gray-600 mb-3">
                Nutrition score trend across recent months (higher is better).
              </p>
              <div className="flex flex-wrap gap-2 text-xs">
                {(analysis.nutrition_trends || []).map((t) => (
                  <div
                    key={t.month}
                    className="px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-100 flex flex-col items-center"
                  >
                    <span className="font-semibold text-emerald-800">{t.month}</span>
                    <span className="text-gray-700">{t.score}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {riskDist && (
            <div className="bg-white rounded-lg p-4 border border-emerald-200">
              <h4 className="font-semibold text-emerald-800 mb-2">Seasonal Risk Distribution</h4>
              <p className="text-xs text-gray-600 mb-2">
                Share of farmers in low, medium, high and critical risk categories.
              </p>
              <div className="flex flex-wrap gap-2 text-xs">
                {Object.entries(riskDist).map(([key, value]) => (
                  <span
                    key={key}
                    className="px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-800 font-medium"
                  >
                    {key}: {value}%
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Government Support & Resilient Crops Section */}
          <div className="bg-gradient-to-br from-emerald-50 to-white rounded-xl p-6 border-2 border-emerald-200 shadow-inner">
            <h3 className="text-lg font-bold text-emerald-900 flex items-center gap-2 mb-4">
              <Sprout className="text-emerald-600" />
              Government Support & Climate-Resilient Crops
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-bold text-emerald-800 mb-3 uppercase tracking-wider">Water-Resilient Crops (Govt. Recommended)</h4>
                <div className="grid grid-cols-2 gap-3">
                  {['Ragi (GPU-28)', 'Sorghum', 'Pearl Millet', 'Navane', 'Baragu', 'Sajje'].map(crop => (
                    <div key={crop} className="flex items-center gap-2 p-3 bg-white border border-emerald-100 rounded-lg text-sm text-gray-700 shadow-sm">
                      <CheckCircle className="text-emerald-500" size={16} />
                      {crop}
                    </div>
                  ))}
                </div>
                <p className="text-[10px] text-gray-500 mt-3 italic">
                  * These crops are subsidized under the 'Raitha Siri' scheme to promote climate-smart agriculture.
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-emerald-800 mb-3 uppercase tracking-wider">Active Government Schemes</h4>
                <div className="space-y-3">
                  {[
                    {
                      name: 'Krishi Bhagya',
                      desc: 'Subsidies for farm ponds and diesel pumps in dryland areas.',
                      link: 'https://raitamitra.karnataka.gov.in/info-3/Krishi+Bhagya/kn'
                    },
                    {
                      name: 'PMKSY - Per Drop More Crop',
                      desc: 'Up to 90% subsidy for drip and sprinkler irrigation systems.',
                      link: 'https://pmksy.gov.in'
                    },
                    {
                      name: 'Raitha Vidyanidhi',
                      desc: 'Scholarship support for children of farmers.',
                      link: 'https://raitamitra.karnataka.gov.in'
                    }
                  ].map(scheme => (
                    <div key={scheme.name} className="p-3 bg-white border border-emerald-100 rounded-lg hover:border-emerald-400 transition-colors shadow-sm">
                      <div className="flex justify-between items-start">
                        <h5 className="font-bold text-emerald-700 text-sm">{scheme.name}</h5>
                        <a
                          href={scheme.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] text-blue-600 hover:underline font-bold flex items-center gap-1"
                        >
                          Official Site <ExternalLink size={10} />
                        </a>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">{scheme.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default SustainabilityAdaptationStrategy;
