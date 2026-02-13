import axios from 'axios';

// Assuming backend is on port 5000 based on app.py
const API_BASE_URL = 'http://localhost:5000/api/v1';

export const satelliteService = {
    /**
     * Get District and Taluk info from Lat/Lon
     */
    resolveDistrict: async (lat, lng) => {
        try {
            const response = await axios.post(`${API_BASE_URL}/geo/district`, { lat, lng });
            return response.data;
        } catch (error) {
            console.error("Geo Resolve Error:", error);
            return null;
        }
    },

    /**
     * Fetch NDVI Image Blob
     * @param {number} lat 
     * @param {number} lng 
     * @param {string} startDate YYYY-MM-DD
     * @param {string} endDate YYYY-MM-DD
     * @param {boolean} compareHistory If true, fetches data from 1 year ago relative to dates
     */
    fetchNDVIImage: async (lat, lng, startDate, endDate, compareHistory = false) => {
        try {
            const response = await axios.post(`${API_BASE_URL}/satellite/ndvi`, {
                lat,
                lng,
                start_date: startDate,
                end_date: endDate,
                compare_history: compareHistory
            }, {
                responseType: 'blob' // Important for images
            });

            // Create Object URL for the blob
            return URL.createObjectURL(response.data);
        } catch (error) {
            console.error("NDVI Fetch Error:", error);
            return null;
        }
    }
};
