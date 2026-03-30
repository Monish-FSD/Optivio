package com.optivio.service;

import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.Map;

@Service
public class WhatIfService {

    public Map<String, Object> simulateScenario(double priceChange, double discount, double marketingBoost) {
        // Base metrics
        double baseRevenue = 1250000;
        int baseOrders = 5000;

        // Mathematical Simulation Logic
        // Price increase hurts orders, but discount helps orders. Marketing boosts orders.
        double priceImpact = (priceChange / 100) * -0.5; // Elasticity mock
        double discountImpact = (discount / 100) * 1.2;
        double marketingImpact = (marketingBoost / 100) * 0.8;

        double totalImpactPercent = 1.0 + priceImpact + discountImpact + marketingImpact;

        int simulatedOrders = (int) (baseOrders * totalImpactPercent);
        
        // Revenue = Orders * (Avg Price * (1 + priceChange/100) * (1 - discount/100))
        double avgPrice = 250.0;
        double newPrice = avgPrice * (1.0 + (priceChange / 100.0)) * (1.0 - (discount / 100.0));
        
        double simulatedRevenue = simulatedOrders * newPrice;

        Map<String, Object> result = new HashMap<>();
        result.put("simulatedRevenue", simulatedRevenue);
        result.put("simulatedOrders", simulatedOrders);
        result.put("revenueDifference", simulatedRevenue - baseRevenue);
        result.put("recommendation", simulatedRevenue > baseRevenue ? "✅ Highly Recommended Scenario" : "⚠️ High Risk Scenario");

        return result;
    }
}
