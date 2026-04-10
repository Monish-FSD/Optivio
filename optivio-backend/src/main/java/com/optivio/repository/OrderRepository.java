package com.optivio.repository;

import com.optivio.entity.Order;
import com.optivio.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserOrderByCreatedAtDesc(User user);
    List<Order> findByStatusOrderByCreatedAtDesc(String status);

    @Query("SELECT o.user.id, o.user.name, o.user.email, SUM(o.totalAmount), COUNT(o) " +
           "FROM Order o WHERE o.status IN ('PAID', 'DELIVERED') " +
           "GROUP BY o.user.id, o.user.name, o.user.email")
    List<Object[]> findCustomerSpendSummary();
}
