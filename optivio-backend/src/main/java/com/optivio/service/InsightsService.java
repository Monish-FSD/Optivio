package com.optivio.service;

import com.optivio.dto.InsightDTO;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;

@Service
public class InsightsService {

    public List<InsightDTO> generateInsights() {
        return Arrays.asList(
            new InsightDTO("Sales for Enterprise Segment are up by 15% this quarter.", "POSITIVE"),
            new InsightDTO("Inventory levels for 'Widget X' are critically low.", "NEGATIVE"),
            new InsightDTO("Customer retention rate stabilized at 89%.", "NEUTRAL")
        );
    }
}
