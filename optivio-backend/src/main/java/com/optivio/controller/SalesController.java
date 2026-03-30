package com.optivio.controller;

import com.optivio.entity.Sales;
import com.optivio.service.SalesService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sales")
public class SalesController {

    private final SalesService salesService;

    public SalesController(SalesService salesService) {
        this.salesService = salesService;
    }

    @GetMapping
    public ResponseEntity<List<Sales>> getSales() {
        return ResponseEntity.ok(salesService.getAllSales());
    }

    @PostMapping
    public ResponseEntity<Sales> addSale(@RequestBody Sales sale) {
        return ResponseEntity.ok(salesService.recordSale(sale));
    }
}
