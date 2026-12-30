import { pool } from '../config/database.js';
import { SaleModel } from '../models/saleModel.js';
import { ProductModel } from '../models/productModel.js';
import { ExpenseModel } from '../models/expenseModel.js';

function getStartDate(dateRange) {
  const now = new Date();
  switch ((dateRange || 'monthly').toLowerCase()) {
    case 'daily':
      return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    case 'weekly': {
      const d = new Date(now);
      d.setDate(d.getDate() - 7);
      return d;
    }
    case 'yearly':
      return new Date(now.getFullYear(), 0, 1);
    case 'monthly':
    default:
      return new Date(now.getFullYear(), now.getMonth(), 1);
  }
}

export const ReportService = {
  async getDashboardStats() {
    const allSales = await SaleModel.findAll();
    const completedSales = allSales.filter((s) => !s.holdStatus);
    const pendingOrdersCount = allSales.filter((s) => s.holdStatus).length;

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(now);
    startOfWeek.setDate(startOfWeek.getDate() - 7);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    let todaySales = 0;
    let todayProfit = 0;
    let weeklySales = 0;
    let monthlySales = 0;
    let productsSoldToday = 0;

    for (const s of completedSales) {
      const created = new Date(s.createdAt);
      const total = Number(s.totalAmount || 0);

      if (created >= startOfToday) {
        todaySales += total;
        for (const item of s.items || []) {
          productsSoldToday += Number(item.quantity || 0);
          const cost = Number(item.product?.purchasePrice || 0) * Number(item.quantity || 0);
          todayProfit += Number(item.subtotal || 0) - cost;
        }
      }
      if (created >= startOfWeek) weeklySales += total;
      if (created >= startOfMonth) monthlySales += total;
    }

    const { rows: custCountRows } = await pool.query(
      'SELECT COUNT(*)::int AS "customersCount" FROM customers'
    );
    const customersCount = custCountRows[0].customersCount;
    const lowStockProducts = await ProductModel.findLowStock();

    const recentBills = completedSales.slice(0, 5).map((s) => ({
      id: s.id,
      saleNumber: s.saleNumber,
      customerName: s.customer?.name || 'Walk-in Customer',
      totalAmount: s.totalAmount,
      paymentMethod: s.paymentMethod,
      createdAt: s.createdAt,
    }));

    const productQtyMap = new Map();
    for (const s of completedSales) {
      for (const item of s.items || []) {
        const name = item.product?.name || `Product #${item.productId}`;
        productQtyMap.set(name, (productQtyMap.get(name) || 0) + Number(item.quantity || 0));
      }
    }
    const topSellingProducts = Array.from(productQtyMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, quantity]) => ({ name, quantity }));

    const allProducts = await ProductModel.findAll();
    const productCatMap = new Map(
      allProducts.map((p) => [p.id, p.category?.name || 'Uncategorized'])
    );
    const catSalesMap = new Map();
    let totalCatQty = 0;
    for (const s of completedSales) {
      for (const item of s.items || []) {
        const catName = productCatMap.get(item.productId) || 'Uncategorized';
        const qty = Number(item.quantity || 0);
        catSalesMap.set(catName, (catSalesMap.get(catName) || 0) + qty);
        totalCatQty += qty;
      }
    }
    const bestCategories = Array.from(catSalesMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({
        name,
        count,
        share: totalCatQty > 0 ? Math.round((count / totalCatQty) * 100) : 0,
      }));

    const custTotalMap = new Map();
    for (const s of completedSales) {
      const custName = s.customer?.name;
      if (!custName || custName === 'Walk-in Customer') continue;
      custTotalMap.set(custName, (custTotalMap.get(custName) || 0) + Number(s.totalAmount || 0));
    }
    const topCustomers = Array.from(custTotalMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, totalSpent]) => ({ name, totalSpent }));

    const salesTrend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dayStr = d.toISOString().slice(0, 10);
      const dayTotal = completedSales
        .filter((s) => new Date(s.createdAt).toISOString().slice(0, 10) === dayStr)
        .reduce((sum, s) => sum + Number(s.totalAmount || 0), 0);
      salesTrend.push({ date: dayStr, sales: dayTotal });
    }

    return {
      todaySales,
      todayProfit,
      weeklySales,
      monthlySales,
      productsSoldToday,
      customersCount,
      lowStockAlertsCount: lowStockProducts.length,
      pendingOrdersCount,
      recentBills,
      topSellingProducts,
      bestCategories,
      topCustomers,
      salesTrend,
    };
  },

  async getReportData(type = 'sales', dateRange = 'monthly') {
    const startDate = getStartDate(dateRange);
    const reportType = (type || 'sales').toLowerCase();

    if (reportType === 'inventory') {
      const products = await ProductModel.findAll();
      return products.map((p) => ({
        sku: p.sku,
        name: p.name,
        category: p.category?.name || 'N/A',
        brand: p.brand?.name || 'N/A',
        stock: p.stock,
        purchasePrice: p.purchasePrice,
        sellingPrice: p.sellingPrice,
        stockValue: Number(p.stock) * Number(p.purchasePrice),
      }));
    }

    if (reportType === 'expenses') {
      const expenses = await ExpenseModel.findAll();
      return expenses
        .filter((e) => new Date(e.expenseDate) >= startDate)
        .map((e) => ({
          id: e.id,
          date: e.expenseDate,
          category: e.category,
          vendor: e.vendor || '-',
          paymentMethod: e.paymentMethod,
          amount: e.amount,
          description: e.description || '-',
        }));
    }

    const sales = (await SaleModel.findAll()).filter(
      (s) => !s.holdStatus && new Date(s.createdAt) >= startDate
    );

    if (reportType === 'gst') {
      const gstMap = new Map();
      for (const s of sales) {
        for (const item of s.items || []) {
          const rate = Number(item.product?.gstPercentage ?? 5);
          const lineSub = Number(item.subtotal || 0);
          const tax = (lineSub * rate) / (100 + rate);
          const taxable = lineSub - tax;
          const prev = gstMap.get(rate) || {
            gstRate: `${rate}%`,
            taxableValue: 0,
            cgst: 0,
            sgst: 0,
            totalTax: 0,
            totalAmount: 0,
          };
          prev.taxableValue += taxable;
          prev.cgst += tax / 2;
          prev.sgst += tax / 2;
          prev.totalTax += tax;
          prev.totalAmount += lineSub;
          gstMap.set(rate, prev);
        }
      }
      return Array.from(gstMap.values()).map((g) => ({
        gstRate: g.gstRate,
        taxableValue: Number(g.taxableValue.toFixed(2)),
        cgst: Number(g.cgst.toFixed(2)),
        sgst: Number(g.sgst.toFixed(2)),
        totalTax: Number(g.totalTax.toFixed(2)),
        totalAmount: Number(g.totalAmount.toFixed(2)),
      }));
    }

    return sales.map((s) => ({
      saleNumber: s.saleNumber,
      date: new Date(s.createdAt).toISOString().slice(0, 10),
      customer: s.customer?.name || 'Walk-in Customer',
      paymentMethod: s.paymentMethod,
      subtotal: s.subtotal,
      discount: s.discountAmount,
      tax: s.taxAmount,
      totalAmount: s.totalAmount,
    }));
  },
};
