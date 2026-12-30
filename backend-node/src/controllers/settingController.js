import { SettingModel } from '../models/settingModel.js';
import { BackupService } from '../services/backupService.js';

export const SettingController = {
  async getAll(req, res, next) {
    try {
      res.json(await SettingModel.findAll());
    } catch (err) {
      next(err);
    }
  },

  async upsertOne(req, res, next) {
    try {
      res.json(await SettingModel.upsert(req.body));
    } catch (err) {
      next(err);
    }
  },

  async upsertMany(req, res, next) {
    try {
      const items = Array.isArray(req.body) ? req.body : [];
      const results = [];
      for (const item of items) {
        results.push(await SettingModel.upsert(item));
      }
      res.json(results);
    } catch (err) {
      next(err);
    }
  },

  async backup(req, res, next) {
    try {
      const sql = await BackupService.generateBackupSql();
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="elitewear-pos-backup.sql"');
      res.send(sql);
    } catch (err) {
      next(err);
    }
  },

  async restore(req, res) {
    try {
      if (!req.file) {
        return res.status(400).send('No SQL backup file uploaded');
      }
      const sqlContent = req.file.buffer.toString('utf-8');
      await BackupService.restoreFromSql(sqlContent);
      res.send('Database schema and dataset restored successfully!');
    } catch (err) {
      res.status(400).send(`Restore failed: ${err.message}`);
    }
  },
};
