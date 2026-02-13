
import apiClient from './apiClient';

export const resolveLocation = async (lat, lng) => {
    try {
        const response = await apiClient.post('/v1/water/resolve-location', { lat, lng });
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const getWaterIntelligence = async (data) => {
    try {
        const response = await apiClient.post('/v1/water/intelligence', data);
        return response.data;
    } catch (error) {
        throw error;
    }
};
