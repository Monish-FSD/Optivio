package com.optivio.service;

import com.optivio.entity.*;
import com.optivio.repository.*;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.util.*;

@Service
public class ShopService {

    private final ShopProductRepository productRepo;
    private final OrderRepository orderRepo;
    private final UserRepository userRepo;

    @Value("${razorpay.key-id}")
    private String razorpayKeyId;

    @Value("${razorpay.key-secret}")
    private String razorpayKeySecret;

    public ShopService(ShopProductRepository productRepo,
                       OrderRepository orderRepo,
                       UserRepository userRepo) {
        this.productRepo = productRepo;
        this.orderRepo   = orderRepo;
        this.userRepo    = userRepo;
    }

    // ─── Products ────────────────────────────────────────────────────────────

    public List<ShopProduct> getAllProducts() {
        return productRepo.findAll();
    }

    /** Bulk upsert products from CSV import (called by Settings/Import) */
    @Transactional
    public List<ShopProduct> syncProducts(List<Map<String, Object>> rows) {
        List<ShopProduct> saved = new ArrayList<>();
        for (Map<String, Object> row : rows) {
            String name = (String) row.getOrDefault("name", row.get("product"));
            if (name == null || name.isBlank()) continue;

            ShopProduct p = productRepo.findByNameIgnoreCase(name)
                    .orElse(new ShopProduct());
            p.setName(name);

            if (row.get("sku") != null) p.setSku(row.get("sku").toString());
            if (row.get("category") != null) p.setCategory(row.get("category").toString());
            if (row.get("price") != null) p.setPrice(toDouble(row.get("price")));
            if (row.get("stock") != null) p.setStockQty(toInt(row.get("stock")));
            if (p.getStockQty() == null) p.setStockQty(0);
            if (row.get("threshold") != null) p.setThreshold(toInt(row.get("threshold")));
            if (p.getThreshold() == null) p.setThreshold(10);
            if (row.get("description") != null) p.setDescription(row.get("description").toString());
            if (row.get("imageUrl") != null) p.setImageUrl(row.get("imageUrl").toString());
            if (p.getPrice() == null) p.setPrice(0.0);

            saved.add(productRepo.save(p));
        }
        return saved;
    }

    @Transactional
    public void clearAllProducts() {
        // Foreign key constraint: OrderItem relies on ShopProduct.
        // Therefore, we must clear orders before clearing products to prevent a ConstraintViolationException.
        orderRepo.deleteAll();
        productRepo.deleteAll();
    }

    // ─── Razorpay Order Creation ──────────────────────────────────────────────

    /** Creates a Razorpay order (amount in paise) and a local PENDING order */
    @Transactional
    public Map<String, Object> createRazorpayOrder(String userEmail, List<Map<String, Object>> cartItems) throws RazorpayException {
        User user = userRepo.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found: " + userEmail));

        // Validate cart & compute total
        double total = 0;
        List<OrderItem> orderItems = new ArrayList<>();
        Order order = new Order();
        order.setUser(user);
        order.setStatus("PENDING");

        for (Map<String, Object> ci : cartItems) {
            Long productId = toLong(ci.get("productId"));
            int qty = toInt(ci.get("quantity"));
            ShopProduct product = productRepo.findById(productId)
                    .orElseThrow(() -> new RuntimeException("Product not found: " + productId));

            if (product.getStockQty() < qty)
                throw new RuntimeException("Insufficient stock for: " + product.getName());

            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setProduct(product);
            item.setQuantity(qty);
            item.setPriceAtPurchase(product.getPrice());
            orderItems.add(item);
            total += product.getPrice() * qty;
        }

        order.setTotalAmount(total);
        order.setItems(orderItems);
        Order savedOrder = orderRepo.save(order);

        // Create Razorpay order
        RazorpayClient client = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
        JSONObject options = new JSONObject();
        options.put("amount", (int) (total * 100)); // paise
        options.put("currency", "INR");
        options.put("receipt", "order_" + savedOrder.getId());

        com.razorpay.Order rzpOrder = client.orders.create(options);
        savedOrder.setRazorpayOrderId(rzpOrder.get("id"));
        orderRepo.save(savedOrder);

        Map<String, Object> result = new HashMap<>();
        result.put("razorpayOrderId", rzpOrder.get("id").toString());
        result.put("orderId", savedOrder.getId());
        result.put("amount", (int) (total * 100));
        result.put("currency", "INR");
        result.put("keyId", razorpayKeyId);
        result.put("customerName", user.getName());
        result.put("customerEmail", user.getEmail());
        return result;
    }

    // ─── Payment Verification & Stock Deduction ───────────────────────────────

    @Transactional
    public Map<String, Object> verifyAndConfirmPayment(Long orderId,
                                                        String razorpayPaymentId,
                                                        String razorpayOrderId,
                                                        String razorpaySignature) {
        // 1. Verify HMAC-SHA256 signature
        String payload = razorpayOrderId + "|" + razorpayPaymentId;
        if (!verifySignature(payload, razorpaySignature, razorpayKeySecret)) {
            throw new RuntimeException("Payment signature verification failed");
        }

        // 2. Update order
        Order order = orderRepo.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));
        order.setStatus("PAID");
        order.setRazorpayPaymentId(razorpayPaymentId);
        order.setRazorpaySignature(razorpaySignature);

        // 3. Deduct stock
        for (OrderItem item : order.getItems()) {
            ShopProduct p = item.getProduct();
            int newStock = p.getStockQty() - item.getQuantity();
            p.setStockQty(Math.max(newStock, 0));
            productRepo.save(p);
        }

        orderRepo.save(order);
        return Map.of("success", true, "orderId", orderId, "status", "PAID");
    }

    // ─── Admin: Customer Orders ───────────────────────────────────────────────

    public List<Map<String, Object>> getCustomerSpendSummary() {
        List<Object[]> rows = orderRepo.findCustomerSpendSummary();
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] r : rows) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("userId",      r[0]);
            m.put("name",        r[1]);
            m.put("email",       r[2]);
            m.put("totalSpent",  r[3]);
            m.put("orderCount",  r[4]);
            result.add(m);
        }
        return result;
    }

    public List<Map<String, Object>> getOrdersByUser(Long userId) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        List<Order> orders = orderRepo.findByUserOrderByCreatedAtDesc(user);
        List<Map<String, Object>> result = new ArrayList<>();
        for (Order o : orders) {
            String status = o.getStatus();
            if (status == null || (!status.equals("PAID") && !status.equals("DELIVERED"))) continue;
            Map<String, Object> om = new LinkedHashMap<>();
            om.put("orderId", o.getId());
            om.put("totalAmount", o.getTotalAmount());
            om.put("createdAt", o.getCreatedAt().toString());
            List<Map<String, Object>> items = new ArrayList<>();
            for (OrderItem i : o.getItems()) {
                items.add(Map.of(
                    "product",   i.getProduct().getName(),
                    "quantity",  i.getQuantity(),
                    "price",     i.getPriceAtPurchase()
                ));
            }
            om.put("items", items);
            result.add(om);
        }
        return result;
    }

    public List<Map<String, Object>> getAllOrdersForAdmin() {
        List<Order> orders = orderRepo.findAll();
        // Since we want newest first, sort descending by createdAt
        orders.sort((o1, o2) -> o2.getCreatedAt().compareTo(o1.getCreatedAt()));

        List<Map<String, Object>> result = new ArrayList<>();
        for (Order o : orders) {
            if (!"PAID".equals(o.getStatus())) continue;
            Map<String, Object> om = new LinkedHashMap<>();
            om.put("orderId", o.getId());
            om.put("totalAmount", o.getTotalAmount());
            om.put("createdAt", o.getCreatedAt().toString());
            // Add user info
            if (o.getUser() != null) {
                om.put("customerName", o.getUser().getName());
                om.put("customerEmail", o.getUser().getEmail());
            }

            List<Map<String, Object>> items = new ArrayList<>();
            for (OrderItem i : o.getItems()) {
                items.add(Map.of(
                    "product",   i.getProduct().getName(),
                    "quantity",  i.getQuantity(),
                    "price",     i.getPriceAtPurchase()
                ));
            }
            om.put("items", items);
            om.put("items", items);
            result.add(om);
        }
        return result;
    }

    public List<Map<String, Object>> getAllDeliveredOrdersForAdmin() {
        List<Order> orders = orderRepo.findAll();
        orders.sort((o1, o2) -> o2.getCreatedAt().compareTo(o1.getCreatedAt()));

        List<Map<String, Object>> result = new ArrayList<>();
        for (Order o : orders) {
            if (!"DELIVERED".equals(o.getStatus())) continue;
            Map<String, Object> om = new LinkedHashMap<>();
            om.put("orderId", o.getId());
            om.put("totalAmount", o.getTotalAmount());
            om.put("createdAt", o.getCreatedAt().toString());
            if (o.getUser() != null) {
                om.put("customerName", o.getUser().getName());
                om.put("customerEmail", o.getUser().getEmail());
            }

            List<Map<String, Object>> items = new ArrayList<>();
            for (OrderItem i : o.getItems()) {
                items.add(Map.of(
                    "product",   i.getProduct().getName(),
                    "quantity",  i.getQuantity(),
                    "price",     i.getPriceAtPurchase()
                ));
            }
            om.put("items", items);
            result.add(om);
        }
        return result;
    }

    // ─── My Orders (customer) ─────────────────────────────────────────────────

    public List<Map<String, Object>> getMyOrders(String email) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return getOrdersByUser(user.getId());
    }

    @Transactional
    public void markDelivered(Long orderId) {
        Order o = orderRepo.findById(orderId).orElseThrow(() -> new RuntimeException("Order not found"));
        o.setStatus("DELIVERED");
        orderRepo.save(o);
    }

    // ─── Helpers ─────────────────────────────────────────────────────────────

    private boolean verifySignature(String payload, String signature, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(), "HmacSHA256"));
            byte[] hash = mac.doFinal(payload.getBytes());
            StringBuilder hex = new StringBuilder();
            for (byte b : hash) hex.append(String.format("%02x", b));
            return hex.toString().equals(signature);
        } catch (Exception e) {
            return false;
        }
    }

    private Double toDouble(Object v) {
        if (v == null) return 0.0;
        try { return Double.parseDouble(v.toString()); } catch (Exception e) { return 0.0; }
    }

    private Integer toInt(Object v) {
        if (v == null) return 0;
        try { return (int) Double.parseDouble(v.toString()); } catch (Exception e) { return 0; }
    }

    private Long toLong(Object v) {
        if (v == null) throw new RuntimeException("Null ID");
        try { return Long.parseLong(v.toString()); } catch (Exception e) { throw new RuntimeException("Invalid ID: " + v); }
    }
}
