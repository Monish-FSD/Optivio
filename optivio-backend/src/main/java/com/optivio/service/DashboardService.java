package com.optivio.service;

import com.optivio.dto.DashboardDTO;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardService {

    public DashboardDTO getSmartDashboardData() {
        // 🔥 This will be replaced with actual DB repository calls
        // Simulated Optivio Database Aggregations

        List<Map<String, Object>> topProducts = new ArrayList<>();
        topProducts.add(Map.of("name", "Enterprise Software License", "revenue", 125000));
        topProducts.add(Map.of("name", "Cloud Hosting Q3", "revenue", 85000));

        List<Map<String, Object>> regionSales = new ArrayList<>();
        regionSales.add(Map.of("region", "North America", "value", 45));
        regionSales.add(Map.of("region", "Europe", "value", 30));
        regionSales.add(Map.of("region", "Asia Pacific", "value", 25));

        List<Map<String, Object>> monthlySalesTrend = new ArrayList<>();
        monthlySalesTrend.add(Map.of("month", "Jan", "revenue", 65000, "profit", 15000));
        monthlySalesTrend.add(Map.of("month", "Feb", "revenue", 59000, "profit", 12000));
        monthlySalesTrend.add(Map.of("month", "Mar", "revenue", 80000, "profit", 25000));
        monthlySalesTrend.add(Map.of("month", "Apr", "revenue", 81000, "profit", 27000));
        monthlySalesTrend.add(Map.of("month", "May", "revenue", 95000, "profit", 35000));
        monthlySalesTrend.add(Map.of("month", "Jun", "revenue", 125000, "profit", 45000));

        return new DashboardDTO(
                1254300.50, // Total Revenue
                450200.00,  // Total Profit
                1450,       // Orders
                12.5,       // Sales Growth %
                topProducts,
                regionSales,
                monthlySalesTrend
        );
    }
}
