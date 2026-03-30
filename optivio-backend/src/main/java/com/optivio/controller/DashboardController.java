package com.optivio.controller;

import com.optivio.dto.DashboardDTO;
import com.optivio.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/overview")
    public ResponseEntity<DashboardDTO> getDashboardOverview() {
        DashboardDTO overview = dashboardService.getSmartDashboardData();
        return ResponseEntity.ok(overview);
    }
}
