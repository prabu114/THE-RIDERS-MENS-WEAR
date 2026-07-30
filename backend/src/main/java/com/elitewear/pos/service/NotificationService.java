package com.elitewear.pos.service;

import com.elitewear.pos.entity.Sale;
import com.elitewear.pos.entity.SaleItem;
import com.elitewear.pos.repository.SettingRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final SettingRepository settingRepository;

    public void sendWithFallback(String phoneNumber, String message) {
        if (phoneNumber == null || phoneNumber.trim().isEmpty()) {
            log.warn("Phone number is empty. Cannot send notification.");
            return;
        }

        try {
            // Attempt to send via WhatsApp
            log.info("Attempting to send WhatsApp message to: {}", phoneNumber);
            // Simulate WhatsApp API call here
            boolean whatsappSuccess = simulateWhatsAppSend(phoneNumber, message);
            
            if (whatsappSuccess) {
                log.info("Successfully sent WhatsApp message to: {}", phoneNumber);
            } else {
                throw new RuntimeException("WhatsApp API unavailable or failed");
            }
        } catch (Exception e) {
            log.warn("WhatsApp notification failed for {}. Error: {}. Falling back to SMS...", phoneNumber, e.getMessage());
            try {
                // Attempt to send via SMS fallback
                log.info("Attempting to send SMS to: {}", phoneNumber);
                boolean smsSuccess = simulateSmsSend(phoneNumber, message);
                
                if (smsSuccess) {
                    log.info("Successfully sent SMS message to: {}", phoneNumber);
                } else {
                    log.error("SMS fallback failed for {}.", phoneNumber);
                }
            } catch (Exception smsEx) {
                log.error("Both WhatsApp and SMS notifications failed for {}. SMS Error: {}", phoneNumber, smsEx.getMessage());
            }
        }
    }

    private boolean simulateWhatsAppSend(String phoneNumber, String message) {
        // Placeholder for actual WhatsApp integration (e.g. Meta API, Twilio)
        // We simulate a failure randomly for demonstration of fallback
        return Math.random() > 0.3; // 70% success rate
    }

    private boolean simulateSmsSend(String phoneNumber, String message) {
        // Placeholder for actual SMS integration (e.g. Twilio, MSG91)
        return true;
    }

    @Async
    public void notifyCustomer(Sale sale) {
        if (sale.getCustomer() == null || sale.getCustomer().getPhone() == null) {
            log.info("Sale {} has no customer or customer phone. Skipping customer notification.", sale.getSaleNumber());
            return;
        }

        try {
            String customerPhone = sale.getCustomer().getPhone();
            
            // Build itemized receipt
            StringBuilder sb = new StringBuilder();
            sb.append("Thank you for shopping at THE RIDERS MENS WEAR!\n");
            sb.append("Invoice: ").append(sale.getSaleNumber()).append("\n");
            sb.append("Date: ").append(sale.getSaleDate().format(DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm"))).append("\n\n");
            sb.append("Items:\n");
            
            if (sale.getItems() != null) {
                for (SaleItem item : sale.getItems()) {
                    sb.append("- ")
                      .append(item.getProduct().getName())
                      .append(" (Qty: ").append(item.getQuantity()).append(") ")
                      .append("₹").append(item.getSubtotal())
                      .append("\n");
                }
            }
            
            sb.append("\nTotal: ₹").append(sale.getTotalAmount());
            if (sale.getDiscountAmount() != null && sale.getDiscountAmount().compareTo(BigDecimal.ZERO) > 0) {
                sb.append("\nDiscount: ₹").append(sale.getDiscountAmount());
            }
            sb.append("\nPaid via: ").append(sale.getPaymentMethod());
            sb.append("\n\nVisit us again!");

            sendWithFallback(customerPhone, sb.toString());
        } catch (Exception e) {
            log.error("Error in notifyCustomer for sale {}: {}", sale.getSaleNumber(), e.getMessage());
        }
    }

    @Async
    public void notifyShopOwner(Sale sale) {
        try {
            String ownerPhone = settingRepository.findBySettingKey("owner_phone_number")
                    .map(setting -> setting.getSettingValue())
                    .orElse(null);

            if (ownerPhone == null || ownerPhone.trim().isEmpty()) {
                log.warn("owner_phone_number setting not found. Skipping shop owner notification for sale {}", sale.getSaleNumber());
                return;
            }

            String customerName = sale.getCustomer() != null ? sale.getCustomer().getName() : "Walk-in";
            
            // Build short alert
            String message = String.format("New Sale Alert!\nInvoice: %s\nAmount: ₹%s\nCustomer: %s\nTime: %s",
                    sale.getSaleNumber(),
                    sale.getTotalAmount(),
                    customerName,
                    sale.getSaleDate().format(DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm")));

            sendWithFallback(ownerPhone, message);
        } catch (Exception e) {
            log.error("Error in notifyShopOwner for sale {}: {}", sale.getSaleNumber(), e.getMessage());
        }
    }
}
