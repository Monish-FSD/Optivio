package com.optivio.repository;

import com.optivio.entity.ShopProduct;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ShopProductRepository extends JpaRepository<ShopProduct, Long> {
    Optional<ShopProduct> findBySku(String sku);
    Optional<ShopProduct> findByNameIgnoreCase(String name);
}
