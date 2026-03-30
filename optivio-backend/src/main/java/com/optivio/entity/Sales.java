package com.optivio.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "sales")
public class Sales {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String productName;
    private Double amount;
    private String region;
    private String date;

    public Sales() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }

    public Double getAmount() { return amount; }
    public void setAmount(Double amount) { this.amount = amount; }

    public String getRegion() { return region; }
    public void setRegion(String region) { this.region = region; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
}
