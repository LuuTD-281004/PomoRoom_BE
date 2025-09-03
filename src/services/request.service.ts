import { Service } from 'typedi';

import { RequestEntity } from '@/entities/request.entity';
import { RequestTypeEntity } from '@/entities/request_type.entity';
import { ReportStatus } from '@/enum/report-status';

@Service()
export class RequestService {
  async approveRequest(requestId: string) {
    try {
      const request = await RequestEntity.findOne({ where: { id: requestId } });
      request.status = ReportStatus.Confirmed;
      request.save();
      return request;
    } catch (error) {
      console.error('Error approve report:', error);
      throw new Error(`Failed to approve report: ${error.message}`);
    }
  }

  async rejectRequest(requestId: string) {
    try {
      const request = await RequestEntity.findOne({ where: { id: requestId } });
      request.status = ReportStatus.Rejected;
      request.save();
      return request;
    } catch (error) {
      console.error('Error approve report:', error);
      throw new Error(`Failed to approve report: ${error.message}`);
    }
  }

  async getUserSubmittedRequests(userId: string) {
    try {
      const requests = await RequestEntity.find({
        where: { userId: userId },
        relations: ['requestType'],
      });
      return requests;
    } catch (error) {
      console.error('Error get requests:', error);
      throw new Error(`Failed to create request: ${error.message}`);
    }
  }

  async getAllRequests() {
    try {
      const requests = await RequestEntity.find({
        relations: ['requestType', 'user'],
      });
      return requests;
    } catch (error) {
      console.error('Error get requests:', error);
      throw new Error(`Failed to create request: ${error.message}`);
    }
  }

  async userRequest(userId: string, requestTypeId: string, requestDescription: string) {
    try {
      const request = new RequestEntity();
      request.userId = userId;
      request.requestTypeId = requestTypeId;
      request.description = requestDescription;
      await request.save();
      const savedRequest = await RequestEntity.findOne({
        where: { id: request.id },
        relations: ['requestType', 'user'],
      });

      return savedRequest;
    } catch (error) {
      console.error('Error create request:', error);
      throw new Error(`Failed to create request: ${error.message}`);
    }
  }

  async getAllCurrentRequestTypes() {
    try {
      const requestTypes = await RequestTypeEntity.find({
        order: { id: 'ASC' },
      });
      return requestTypes;
    } catch (error) {
      console.error('Error fetching request types:', error);
      throw new Error(`Failed to fetch request types: ${error.message}`);
    }
  }
}
