package com.optivio.dto;

import java.util.List;
import java.util.Map;

public class PredictionResponse {
    private String modelName;
    private double accuracy;
    private List<Map<String, Object>> forecastData;
    private String recommendation;

    public PredictionResponse() {}

    public PredictionResponse(String modelName, double accuracy, List<Map<String, Object>> forecastData, String recommendation) {
        this.modelName = modelName;
        this.accuracy = accuracy;
        this.forecastData = forecastData;
        this.recommendation = recommendation;
    }

    public String getModelName() { return modelName; }
    public void setModelName(String modelName) { this.modelName = modelName; }

    public double getAccuracy() { return accuracy; }
    public void setAccuracy(double accuracy) { this.accuracy = accuracy; }

    public List<Map<String, Object>> getForecastData() { return forecastData; }
    public void setForecastData(List<Map<String, Object>> forecastData) { this.forecastData = forecastData; }

    public String getRecommendation() { return recommendation; }
    public void setRecommendation(String recommendation) { this.recommendation = recommendation; }
}
