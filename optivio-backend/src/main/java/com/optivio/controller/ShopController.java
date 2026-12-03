package com.optivio.controller;

import com.optivio.entity.ShopProduct;
import com.optivio.service.ShopService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/shop")
public class ShopController {

    private final ShopService shopService;

    public ShopController(ShopService shopService) {
        this.shopService = shopService;
    }

    // ── Products ─────────────────────────────────────────────────────────────

    /** GET /api/shop/products  — public, all authenticated users */
    @GetMapping("/products")
    public ResponseEntity<List<ShopProduct>> getProducts() {
        return ResponseEntity.ok(shopService.getAllProducts());
    }

    /** POST /api/shop/products/sync  — admin only, syncs CSV data to DB */
    @PostMapping("/products/sync")
    public ResponseEntity<?> syncProducts(@RequestBody List<Map<String, Object>> rows) {
        try {
            List<ShopProduct> saved = shopService.syncProducts(rows);
            return ResponseEntity.ok(Map.of("synced", saved.size(), "products", saved));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /** DELETE /api/shop/products/clear  — admin only, clears all products */
    @DeleteMapping("/products/clear")
    public ResponseEntity<?> clearProducts() {
        try {
            shopService.clearAllProducts();
            return ResponseEntity.ok(Map.of("success", true, "message", "Products cleared successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ── Orders ────────────────────────────────────────────────────────────────

    /** POST /api/shop/order/create  — creates Razorpay order */
    @PostMapping("/order/create")
    public ResponseEntity<?> createOrder(@AuthenticationPrincipal UserDetails userDetails,
                                          @RequestBody List<Map<String, Object>> cartItems) {
        try {
            Map<String, Object> result = shopService.createRazorpayOrder(userDetails.getUsername(), cartItems);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /** POST /api/shop/order/verify  — verifies payment & deducts stock */
    @PostMapping("/order/verify")
    public ResponseEntity<?> verifyPayment(@RequestBody Map<String, Object> payload) {
        try {
            Long orderId = Long.parseLong(payload.get("orderId").toString());
            String paymentId  = (String) payload.get("razorpayPaymentId");
            String ordID      = (String) payload.get("razorpayOrderId");
            String signature  = (String) payload.get("razorpaySignature");
            Map<String, Object> result = shopService.verifyAndConfirmPayment(orderId, paymentId, ordID, signature);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /** GET /api/shop/orders/my  — customer sees their own orders */
    @GetMapping("/orders/my")
    public ResponseEntity<?> myOrders(@AuthenticationPrincipal UserDetails userDetails) {
        try {
            return ResponseEntity.ok(shopService.getMyOrders(userDetails.getUsername()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ── Admin ─────────────────────────────────────────────────────────────────

    /** GET /api/shop/admin/customers  — admin sees all customer spend */
    @GetMapping("/admin/customers")
    public ResponseEntity<?> customerSpend() {
        return ResponseEntity.ok(shopService.getCustomerSpendSummary());
    }

    @GetMapping("/admin/customers/{userId}")
    public ResponseEntity<?> customerOrders(@PathVariable Long userId) {
        try {
            return ResponseEntity.ok(shopService.getOrdersByUser(userId));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/admin/orders/all")
    public ResponseEntity<?> allOrdersAdmin() {
        try {
            return ResponseEntity.ok(shopService.getAllOrdersForAdmin());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/admin/orders/delivered")
    public ResponseEntity<?> allDeliveredOrdersAdmin() {
        try {
            return ResponseEntity.ok(shopService.getAllDeliveredOrdersForAdmin());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/admin/orders/{orderId}/deliver")
    public ResponseEntity<?> markDelivered(@PathVariable Long orderId) {
        try {
            shopService.markDelivered(orderId);
            return ResponseEntity.ok(Map.of("message", "Order delivered successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
