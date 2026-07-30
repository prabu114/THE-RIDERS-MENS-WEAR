package com.elitewear.pos.controller;

import com.elitewear.pos.dto.SaleRequest;
import com.elitewear.pos.entity.Customer;
import com.elitewear.pos.entity.Product;
import com.elitewear.pos.entity.Sale;
import com.elitewear.pos.entity.SaleItem;
import com.elitewear.pos.entity.Return;
import com.elitewear.pos.entity.ReturnItem;
import com.elitewear.pos.repository.CustomerRepository;
import com.elitewear.pos.repository.ProductRepository;
import com.elitewear.pos.repository.SaleRepository;
import com.elitewear.pos.repository.ReturnRepository;
import com.elitewear.pos.repository.ReturnItemRepository;
import com.elitewear.pos.service.DocumentExportService;
import com.elitewear.pos.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Random;

@RestController
@RequestMapping("/api/sales")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class SaleController {

    private final SaleRepository saleRepository;
    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;
    private final ReturnRepository returnRepository;
    private final ReturnItemRepository returnItemRepository;
    private final DocumentExportService exportService;
    private final NotificationService notificationService;

    @GetMapping
    public List<Sale> getAllSales() {
        return saleRepository.findAll();
    }

    @GetMapping("/hold")
    public List<Sale> getHoldSales() {
        return saleRepository.findByHoldStatus(true);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Sale> getSaleById(@PathVariable Integer id) {
        return saleRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Transactional
    public ResponseEntity<?> createSale(@RequestBody SaleRequest request) {
        // 1. Generate unique invoice number if not provided
        String saleNumber = request.getSaleNumber();
        if (saleNumber == null || saleNumber.trim().isEmpty()) {
            // Requirement invoice sequence starts with INV-000001
            long count = saleRepository.count() + 1;
            saleNumber = String.format("INV-%06d", count);
        }

        // 2. Fetch Customer
        Customer customer = null;
        if (request.getCustomerId() != null) {
            customer = customerRepository.findById(request.getCustomerId()).orElse(null);
        }

        // 3. Check Wallet balance if Wallet checkout
        if ("WALLET".equals(request.getPaymentMethod()) && customer != null) {
            if (customer.getWalletBalance().compareTo(request.getTotalAmount()) < 0) {
                return ResponseEntity.badRequest().body("Insufficient wallet balance. Available: ₹" + customer.getWalletBalance());
            }
            customer.setWalletBalance(customer.getWalletBalance().subtract(request.getTotalAmount()));
            customerRepository.save(customer);
        }

        // 4. Build Sale entity
        Sale sale = Sale.builder()
                .customer(customer)
                .cashierId(request.getCashierId() != null ? request.getCashierId() : 1)
                .saleNumber(saleNumber)
                .subtotal(request.getSubtotal())
                .discountAmount(request.getDiscountAmount())
                .couponCode(request.getCouponCode())
                .gstAmount(request.getGstAmount())
                .totalAmount(request.getTotalAmount())
                .paidAmount(request.getPaidAmount())
                .paymentStatus(request.getPaymentStatus())
                .paymentMethod(request.getPaymentMethod())
                .splitPayments(request.getSplitPayments())
                .holdStatus(request.getHoldStatus() != null ? request.getHoldStatus() : false)
                .cartNotes(request.getCartNotes())
                .build();

        List<SaleItem> saleItems = new ArrayList<>();
        if (request.getItems() != null) {
            for (SaleRequest.ItemRequest itemReq : request.getItems()) {
                Product product = productRepository.findById(itemReq.getProductId())
                        .orElseThrow(() -> new IllegalArgumentException("Product not found: " + itemReq.getProductId()));

                // Validate and update stock (only if not on hold)
                if (!sale.getHoldStatus()) {
                    if (product.getStock() < itemReq.getQuantity()) {
                        return ResponseEntity.badRequest().body("Insufficient stock for product: " + product.getName() + " (Available: " + product.getStock() + ")");
                    }
                    product.setStock(product.getStock() - itemReq.getQuantity());
                    productRepository.save(product);
                }

                SaleItem saleItem = SaleItem.builder()
                        .sale(sale)
                        .product(product)
                        .quantity(itemReq.getQuantity())
                        .unitPrice(itemReq.getUnitPrice())
                        .mrp(itemReq.getMrp())
                        .discountPercentage(itemReq.getDiscountPercentage())
                        .gstPercentage(itemReq.getGstPercentage())
                        .subtotal(itemReq.getSubtotal())
                        .build();

                saleItems.add(saleItem);
            }
        }
        sale.setItems(saleItems);

        // 5. Update outstanding customer balances for partial or unpaid sales
        if (customer != null && !sale.getHoldStatus()) {
            BigDecimal unpaidAmount = sale.getTotalAmount().subtract(sale.getPaidAmount());
            if (unpaidAmount.compareTo(BigDecimal.ZERO) > 0) {
                customer.setOutstandingBalance(customer.getOutstandingBalance().add(unpaidAmount));
            }

            // Accrue 1 loyalty point per ₹100 spent
            int pointsEarned = sale.getTotalAmount().divide(BigDecimal.valueOf(100), BigDecimal.ROUND_DOWN).intValue();
            customer.setLoyaltyPoints(customer.getLoyaltyPoints() + pointsEarned);
            customerRepository.save(customer);
        }

        Sale savedSale = saleRepository.save(sale);

        // Async notifications
        notificationService.notifyCustomer(savedSale);
        notificationService.notifyShopOwner(savedSale);

        return ResponseEntity.ok(savedSale);
    }

    @PutMapping("/{id}/resume")
    @Transactional
    public ResponseEntity<?> resumeSale(@PathVariable Integer id, @RequestBody SaleRequest request) {
        return saleRepository.findById(id)
                .map(sale -> {
                    saleRepository.delete(sale);
                    return createSale(request);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> cancelSale(@PathVariable Integer id) {
        return saleRepository.findById(id)
                .map(sale -> {
                    saleRepository.delete(sale);
                    return ResponseEntity.ok().build();
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // -------------------------------------------------------------------------
    // PDF INVOICE DOWNLOAD
    // -------------------------------------------------------------------------
    @GetMapping("/{id}/invoice/pdf")
    public ResponseEntity<byte[]> getInvoicePdf(@PathVariable Integer id) {
        return saleRepository.findById(id)
                .map(sale -> {
                    try {
                        byte[] pdfBytes = exportService.generateInvoicePdf(sale);
                        HttpHeaders headers = new HttpHeaders();
                        headers.setContentType(MediaType.APPLICATION_PDF);
                        headers.setContentDispositionFormData("attachment", "invoice-" + sale.getSaleNumber() + ".pdf");
                        return ResponseEntity.ok().headers(headers).body(pdfBytes);
                    } catch (Exception e) {
                        return ResponseEntity.internalServerError().<byte[]>build();
                    }
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // -------------------------------------------------------------------------
    // RETURNS & REFUNDS
    // -------------------------------------------------------------------------
    @GetMapping("/returns")
    public List<Return> getAllReturns() {
        return returnRepository.findAll();
    }

    @PostMapping("/{id}/return")
    @Transactional
    public ResponseEntity<?> processReturn(@PathVariable Integer id, @RequestBody Map<String, Object> body) {
        return saleRepository.findById(id)
                .map(sale -> {
                    try {
                        List<Map<String, Object>> itemsList = (List<Map<String, Object>>) body.get("items");
                        String reason = (String) body.get("reason");
                        BigDecimal refundAmt = BigDecimal.valueOf(Double.parseDouble(body.get("refundAmount").toString()));

                        // Create Return record
                        Return ret = Return.builder()
                                .saleId(sale.getId())
                                .customerId(sale.getCustomer() != null ? sale.getCustomer().getId() : null)
                                .totalRefundAmount(refundAmt)
                                .reason(reason)
                                .status("COMPLETED")
                                .build();

                        Return savedReturn = returnRepository.save(ret);

                        // Process items
                        for (Map<String, Object> itemMap : itemsList) {
                            Integer productId = (Integer) itemMap.get("productId");
                            Integer quantity = (Integer) itemMap.get("quantity");
                            BigDecimal lineRefund = BigDecimal.valueOf(Double.parseDouble(itemMap.get("refundAmount").toString()));

                            // Return item mapping
                            ReturnItem retItem = ReturnItem.builder()
                                    .returnId(savedReturn.getId())
                                    .productId(productId)
                                    .quantity(quantity)
                                    .refundAmount(lineRefund)
                                    .build();
                            returnItemRepository.save(retItem);

                            // Put quantity back into stock
                            productRepository.findById(productId).ifPresent(prod -> {
                                prod.setStock(prod.getStock() + quantity);
                                productRepository.save(prod);
                            });
                        }

                        // Update loyalty / wallet if needed
                        if (sale.getCustomer() != null) {
                            Customer customer = sale.getCustomer();
                            // Optional: return refund amount as wallet balance or deduct points
                            customer.setWalletBalance(customer.getWalletBalance().add(refundAmt));
                            int pointsToDeduct = refundAmt.divide(BigDecimal.valueOf(100), BigDecimal.ROUND_DOWN).intValue();
                            customer.setLoyaltyPoints(Math.max(0, customer.getLoyaltyPoints() - pointsToDeduct));
                            customerRepository.save(customer);
                        }

                        // Update Sale status to REFUNDED or PARTIALLY_REFUNDED
                        sale.setPaymentStatus("REFUNDED");
                        saleRepository.save(sale);

                        return ResponseEntity.ok(savedReturn);
                    } catch (Exception e) {
                        return ResponseEntity.badRequest().body("Error processing return: " + e.getMessage());
                    }
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
