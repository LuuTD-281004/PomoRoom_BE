import { Service } from 'typedi';

import { ViolationEntity } from '@/entities/violation.entity';
import { ReportStatus } from '@/enum/report-status';

@Service()
export class ViolationService {
  async approveReport(reportId: string) {
    try {
      const report = await ViolationEntity.findOne({ where: { id: reportId } });
      report.status = ReportStatus.Confirmed;
      report.save();
      return report;
    } catch (error) {
      console.error('Error approve report:', error);
      throw new Error(`Failed to approve report: ${error.message}`);
    }
  }

  async rejectReport(reportId: string) {
    try {
      const report = await ViolationEntity.findOne({ where: { id: reportId } });
      report.status = ReportStatus.Rejected;
      report.save();
      return report;
    } catch (error) {
      console.error('Error approve report:', error);
      throw new Error(`Failed to approve report: ${error.message}`);
    }
  }

  async getAllReports() {
    try {
      const reports = await ViolationEntity.find({
        select: ['id', 'reason', 'status', 'createdAt', 'updatedAt'],
        relations: ['reportedUser', 'post', 'reporter'],
        order: { id: 'ASC' },
      });

      return reports;
    } catch (error) {
      console.error('Error fetching reports:', error);
      throw new Error(`Failed to fetch users: ${error.message}`);
    }
  }

  async reportUser(userId: string, postId: string, reportedUserId: string, reason: string) {
    try {
      const report = new ViolationEntity();
      report.reporterId = userId;
      report.postId = postId;
      report.reportedUserId = reportedUserId;
      report.reason = reason;
      await report.save();
      return report;
    } catch (error) {
      console.error('Error create report:', error);
      throw new Error(`Failed to create report: ${error.message}`);
    }
  }
}
