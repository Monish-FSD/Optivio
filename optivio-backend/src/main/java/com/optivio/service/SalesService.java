package com.optivio.service;

import com.optivio.entity.Sales;
import com.optivio.repository.SalesRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SalesService {

    private final SalesRepository salesRepository;

    public SalesService(SalesRepository salesRepository) {
        this.salesRepository = salesRepository;
    }

    public List<Sales> getAllSales() {
        return salesRepository.findAll();
    }

    public Sales recordSale(Sales sale) {
        return salesRepository.save(sale);
    }
}
