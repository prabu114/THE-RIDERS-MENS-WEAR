import { SettingModel } from '../models/settingModel.js';

function sendWithFallback(phone, message) {
  if (!phone) return;
  const whatsappSuccess = Math.random() < 0.7;
  if (whatsappSuccess) {
    console.log(`[WhatsApp] Sent to ${phone}: ${message}`);
  } else {
    console.log(`[SMS Fallback] Sent to ${phone}: ${message}`);
  }
}

export const NotificationService = {
  async notifyCustomer(sale) {
    try {
      if (!sale?.customer?.phone) return;
      const itemCount = sale.items?.length ?? 0;
      const msg = `Thank you for shopping at The Riders Men's Wear! Invoice: ${sale.saleNumber}, Items: ${itemCount}, Total: ₹${Number(sale.totalAmount).toFixed(2)}.`;
      sendWithFallback(sale.customer.phone, msg);
    } catch (err) {
      console.error('Notification error (customer):', err.message);
    }
  },

  async notifyShopOwner(sale) {
    try {
      const setting = await SettingModel.findByKey('owner_phone_number');
      if (!setting?.settingValue) return;
      const msg = `New Sale ${sale.saleNumber}: ₹${Number(sale.totalAmount).toFixed(2)} (${sale.paymentMethod || 'CASH'}).`;
      sendWithFallback(setting.settingValue, msg);
    } catch (err) {
      console.error('Notification error (owner):', err.message);
    }
  },
};
