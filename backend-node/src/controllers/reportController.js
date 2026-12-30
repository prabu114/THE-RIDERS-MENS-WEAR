import { ReportService } from '../services/reportService.js';
import { DocumentService } from '../services/documentService.js';

export const ReportController = {
  async getDashboard(req, res, next) {
    try {
      res.json(await ReportService.getDashboardStats());
    } catch (err) {
      next(err);
    }
  },

  async getData(req, res, next) {
    try {
      const { type = 'sales', dateRange = 'monthly' } = req.query;
      res.json(await ReportService.getReportData(type, dateRange));
    } catch (err) {
      next(err);
    }
  },

  async exportPdf(req, res, next) {
    try {
      const { type = 'sales', dateRange = 'monthly' } = req.query;
      const rows = await ReportService.getReportData(type, dateRange);
      const pdfBuffer = await DocumentService.generateReportPdf(type, dateRange, rows);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${type}-report-${dateRange}.pdf"`);
      res.send(pdfBuffer);
    } catch (err) {
      next(err);
    }
  },

  async exportExcel(req, res, next) {
    try {
      const { type = 'sales', dateRange = 'monthly' } = req.query;
      const rows = await ReportService.getReportData(type, dateRange);
      const excelBuffer = await DocumentService.generateReportExcel(type, rows);
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${type}-report-${dateRange}.xlsx"`
      );
      res.send(Buffer.from(excelBuffer));
    } catch (err) {
      next(err);
    }
  },
};
