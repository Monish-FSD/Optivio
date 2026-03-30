package com.optivio.dto;

public class SalesDTO {
    private String productName;
    private Double amount;
    private String region;
    private String date;

    public SalesDTO() {}

    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }

    public Double getAmount() { return amount; }
    public void setAmount(Double amount) { this.amount = amount; }

    public String getRegion() { return region; }
    public void setRegion(String region) { this.region = region; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
}
