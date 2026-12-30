import { withTransaction } from '../config/database.js';
import { SaleModel } from '../models/saleModel.js';
import { ReturnModel } from '../models/returnModel.js';
import { NotificationService } from './notificationService.js';

export const SaleService = {
  async createSale(request, userId = null) {
    const saleId = await withTransaction(async (client) => {
      const holdStatus = Boolean(request.holdStatus);
      let saleNumber = request.saleNumber;
      if (!saleNumber || !String(saleNumber).trim()) {
        const { rows } = await client.query('SELECT COALESCE(MAX(id), 0)::int AS total FROM sales');
        saleNumber = `INV-${String(rows[0].total + 1).padStart(6, '0')}`;
      }

      const customerId = request.customerId ?? request.customer?.id ?? null;
      const totalAmount = Number(request.totalAmount ?? 0);
      const paidAmount = Number(request.paidAmount ?? totalAmount);
      const paymentMethod = request.paymentMethod || 'CASH';

      if (paymentMethod === 'WALLET' && customerId) {
        const { rows: custRows } = await client.query(
          'SELECT id, wallet_balance FROM customers WHERE id = $1 FOR UPDATE',
          [customerId]
        );
        if (!custRows.length) {
          const err = new Error('Customer not found');
          err.status = 404;
          throw err;
        }
        const walletBalance = Number(custRows[0].wallet_balance ?? 0);
        if (walletBalance < totalAmount) {
          const err = new Error('Insufficient wallet balance');
          err.status = 400;
          throw err;
        }
        await client.query(
          'UPDATE customers SET wallet_balance = wallet_balance - $1 WHERE id = $2',
          [totalAmount, customerId]
        );
      }

      const { rows: saleRows } = await client.query(
        `INSERT INTO sales
         (sale_number, customer_id, user_id, subtotal, discount_amount, tax_amount, total_amount, paid_amount, payment_method, payment_status, hold_status, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
         RETURNING id`,
        [
          saleNumber,
          customerId,
          userId,
          Number(request.subtotal ?? 0),
          Number(request.discountAmount ?? 0),
          Number(request.taxAmount ?? request.gstAmount ?? 0),
          totalAmount,
          paidAmount,
          paymentMethod,
          request.paymentStatus || (holdStatus ? 'PENDING' : 'PAID'),
          holdStatus,
          request.notes || request.cartNotes || null,
        ]
      );
      const newSaleId = saleRows[0].id;

      const items = Array.isArray(request.items) ? request.items : [];
      for (const item of items) {
        const productId = item.productId ?? item.product?.id;
        const quantity = Number(item.quantity ?? 1);

        if (!holdStatus && productId) {
          const { rows: prodRows } = await client.query(
            'SELECT id, name, stock FROM products WHERE id = $1 FOR UPDATE',
            [productId]
          );
          if (!prodRows.length) {
            const err = new Error(`Product not found: ${productId}`);
            err.status = 404;
            throw err;
          }
          if (Number(prodRows[0].stock) < quantity) {
            const err = new Error(`Insufficient stock for product: ${prodRows[0].name}`);
            err.status = 400;
            throw err;
          }
          await client.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [
            quantity,
            productId,
          ]);
        }

        await client.query(
          `INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, discount, tax_amount, subtotal)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            newSaleId,
            productId,
            quantity,
            Number(item.unitPrice ?? 0),
            Number(item.discount ?? 0),
            Number(item.taxAmount ?? 0),
            Number(item.subtotal ?? 0),
          ]
        );
      }

      if (!holdStatus && customerId) {
        const due = totalAmount - paidAmount;
        const earnedPoints = Math.floor(totalAmount / 100);
        if (due > 0) {
          await client.query(
            'UPDATE customers SET outstanding_balance = outstanding_balance + $1, loyalty_points = loyalty_points + $2 WHERE id = $3',
            [due, earnedPoints, customerId]
          );
        } else if (earnedPoints > 0) {
          await client.query(
            'UPDATE customers SET loyalty_points = loyalty_points + $1 WHERE id = $2',
            [earnedPoints, customerId]
          );
        }
      }

      return newSaleId;
    });

    const savedSale = await SaleModel.findById(saleId);
    if (!savedSale.holdStatus) {
      NotificationService.notifyCustomer(savedSale);
      NotificationService.notifyShopOwner(savedSale);
    }
    return savedSale;
  },

  async resumeSale(id, request, userId = null) {
    const existing = await SaleModel.findById(id);
    if (!existing) {
      const err = new Error('Held sale not found');
      err.status = 404;
      throw err;
    }
    await SaleModel.delete(id);
    return this.createSale(request, userId);
  },

  async processReturn(saleId, { items = [], reason = '', refundAmount = 0 }) {
    const returnId = await withTransaction(async (client) => {
      const { rows: saleRows } = await client.query(
        'SELECT * FROM sales WHERE id = $1 LIMIT 1',
        [saleId]
      );
      if (!saleRows.length) {
        const err = new Error('Sale not found');
        err.status = 404;
        throw err;
      }
      const sale = saleRows[0];

      const { rows: retRows } = await client.query(
        `INSERT INTO returns (sale_id, customer_id, return_date, reason, refund_amount, status)
         VALUES ($1, $2, CURRENT_TIMESTAMP, $3, $4, 'COMPLETED')
         RETURNING id`,
        [saleId, sale.customer_id || null, reason, Number(refundAmount ?? 0)]
      );
      const newReturnId = retRows[0].id;

      for (const item of items) {
        const productId = item.productId ?? item.product?.id;
        const quantity = Number(item.quantity ?? 1);
        const itemRefund = Number(item.refundAmount ?? 0);

        await client.query(
          `INSERT INTO return_items (return_id, product_id, quantity, refund_amount)
           VALUES ($1, $2, $3, $4)`,
          [newReturnId, productId, quantity, itemRefund]
        );

        if (productId) {
          await client.query('UPDATE products SET stock = stock + $1 WHERE id = $2', [
            quantity,
            productId,
          ]);
        }
      }

      if (sale.customer_id) {
        const pointsToDeduct = Math.floor(Number(refundAmount ?? 0) / 100);
        await client.query(
          `UPDATE customers
           SET wallet_balance = wallet_balance + $1,
               loyalty_points = GREATEST(0, loyalty_points - $2)
           WHERE id = $3`,
          [Number(refundAmount ?? 0), pointsToDeduct, sale.customer_id]
        );
      }

      await client.query(`UPDATE sales SET payment_status = 'REFUNDED' WHERE id = $1`, [saleId]);
      return newReturnId;
    });

    return ReturnModel.findById(returnId);
  },
};
