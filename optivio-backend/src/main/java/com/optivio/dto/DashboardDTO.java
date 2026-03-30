package com.optivio.dto;

import java.util.List;
import java.util.Map;

public class DashboardDTO {
    private double totalRevenue;
    private double totalProfit;
    private int totalOrders;
    private double salesGrowthPercent;
    
    private List<Map<String, Object>> topProducts;
    private List<Map<String, Object>> regionSales;
    private List<Map<String, Object>> monthlySalesTrend;

    public DashboardDTO() {}

    public DashboardDTO(double totalRevenue, double totalProfit, int totalOrders, double salesGrowthPercent, 
                        List<Map<String, Object>> topProducts, List<Map<String, Object>> regionSales, 
                        List<Map<String, Object>> monthlySalesTrend) {
        this.totalRevenue = totalRevenue;
        this.totalProfit = totalProfit;
        this.totalOrders = totalOrders;
        this.salesGrowthPercent = salesGrowthPercent;
        this.topProducts = topProducts;
        this.regionSales = regionSales;
        this.monthlySalesTrend = monthlySalesTrend;
    }

    public double getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(double totalRevenue) { this.totalRevenue = totalRevenue; }

    public double getTotalProfit() { return totalProfit; }
    public void setTotalProfit(double totalProfit) { this.totalProfit = totalProfit; }

    public int getTotalOrders() { return totalOrders; }
    public void setTotalOrders(int totalOrders) { this.totalOrders = totalOrders; }

    public double getSalesGrowthPercent() { return salesGrowthPercent; }
    public void setSalesGrowthPercent(double salesGrowthPercent) { this.salesGrowthPercent = salesGrowthPercent; }

    public List<Map<String, Object>> getTopProducts() { return topProducts; }
    public void setTopProducts(List<Map<String, Object>> topProducts) { this.topProducts = topProducts; }

    public List<Map<String, Object>> getRegionSales() { return regionSales; }
    public void setRegionSales(List<Map<String, Object>> regionSales) { this.regionSales = regionSales; }

    public List<Map<String, Object>> getMonthlySalesTrend() { return monthlySalesTrend; }
    public void setMonthlySalesTrend(List<Map<String, Object>> monthlySalesTrend) { this.monthlySalesTrend = monthlySalesTrend; }
}
