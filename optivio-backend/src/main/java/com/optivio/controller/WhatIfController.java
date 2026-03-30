package com.optivio.controller;

import com.optivio.service.WhatIfService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/whatif")
public class WhatIfController {

    private final WhatIfService whatIfService;

    public WhatIfController(WhatIfService whatIfService) {
        this.whatIfService = whatIfService;
    }

    @GetMapping("/simulate")
    public ResponseEntity<Map<String, Object>> simulate(
            @RequestParam(defaultValue = "0") double priceChange,
            @RequestParam(defaultValue = "0") double discount,
            @RequestParam(defaultValue = "0") double marketingBoost) {
            
        Map<String, Object> simulationData = whatIfService.simulateScenario(priceChange, discount, marketingBoost);
        return ResponseEntity.ok(simulationData);
    }
}
