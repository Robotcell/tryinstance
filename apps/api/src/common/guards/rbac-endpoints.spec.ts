import { describe, it, expect } from 'vitest';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { AiConnectorsController } from '../../ai-connectors/ai-connectors.controller';
import { InstagramController } from '../../instagram/instagram.controller';
import { BackgroundJobsController } from '../../instagram/jobs.controller';
import { SalesChatController } from '../../sales-chat/sales-chat.controller';
import { AutomationsController } from '../../automations/automations.controller';
import { CrmController } from '../../crm/crm.controller';

describe('RBAC Endpoints Metadata Guarding', () => {
  const reflector = new Reflector();

  describe('High Priority: OWNER & ADMIN', () => {
    it('guards AI connectors credential and testing endpoints', () => {
      expect(
        reflector.get<string[]>(ROLES_KEY, AiConnectorsController.prototype.saveConnector),
      ).toEqual(['OWNER', 'ADMIN']);
      expect(
        reflector.get<string[]>(ROLES_KEY, AiConnectorsController.prototype.deleteConnector),
      ).toEqual(['OWNER', 'ADMIN']);
      expect(
        reflector.get<string[]>(ROLES_KEY, AiConnectorsController.prototype.testConnection),
      ).toEqual(['OWNER', 'ADMIN']);
      expect(
        reflector.get<string[]>(ROLES_KEY, AiConnectorsController.prototype.runPlayground),
      ).toEqual(['OWNER', 'ADMIN']);
    });

    it('guards Instagram account connection and disconnect', () => {
      expect(
        reflector.get<string[]>(ROLES_KEY, InstagramController.prototype.initiateAuth),
      ).toEqual(['OWNER', 'ADMIN']);
      expect(
        reflector.get<string[]>(ROLES_KEY, InstagramController.prototype.disconnect),
      ).toEqual(['OWNER', 'ADMIN']);
    });

    it('guards Background DLQ retry endpoint', () => {
      expect(
        reflector.get<string[]>(ROLES_KEY, BackgroundJobsController.prototype.retryFailedJobs),
      ).toEqual(['OWNER', 'ADMIN']);
    });

    it('guards CRM pipeline configuration', () => {
      expect(
        reflector.get<string[]>(ROLES_KEY, CrmController.prototype.updatePipelineConfig),
      ).toEqual(['OWNER', 'ADMIN']);
    });
  });

  describe('Medium Priority: Restricting VIEWER (Permitting OWNER, ADMIN, MAINTAINER)', () => {
    it('guards Sales Chat outbound message dispatch and conversation custody', () => {
      expect(
        reflector.get<string[]>(ROLES_KEY, SalesChatController.prototype.sendMessage),
      ).toEqual(['OWNER', 'ADMIN', 'MAINTAINER']);
      expect(
        reflector.get<string[]>(ROLES_KEY, SalesChatController.prototype.toggleAi),
      ).toEqual(['OWNER', 'ADMIN', 'MAINTAINER']);
      expect(
        reflector.get<string[]>(ROLES_KEY, SalesChatController.prototype.closeDeal),
      ).toEqual(['OWNER', 'ADMIN', 'MAINTAINER']);
      expect(
        reflector.get<string[]>(ROLES_KEY, SalesChatController.prototype.updateStatus),
      ).toEqual(['OWNER', 'ADMIN', 'MAINTAINER']);
      expect(
        reflector.get<string[]>(ROLES_KEY, SalesChatController.prototype.assignConversation),
      ).toEqual(['OWNER', 'ADMIN', 'MAINTAINER']);
      expect(
        reflector.get<string[]>(ROLES_KEY, SalesChatController.prototype.archiveConversation),
      ).toEqual(['OWNER', 'ADMIN', 'MAINTAINER']);
      expect(
        reflector.get<string[]>(ROLES_KEY, SalesChatController.prototype.bulkManageConversations),
      ).toEqual(['OWNER', 'ADMIN', 'MAINTAINER']);
    });

    it('guards Automations flow mutations and execution', () => {
      expect(
        reflector.get<string[]>(ROLES_KEY, AutomationsController.prototype.createAutomation),
      ).toEqual(['OWNER', 'ADMIN', 'MAINTAINER']);
      expect(
        reflector.get<string[]>(ROLES_KEY, AutomationsController.prototype.updateAutomation),
      ).toEqual(['OWNER', 'ADMIN', 'MAINTAINER']);
      expect(
        reflector.get<string[]>(ROLES_KEY, AutomationsController.prototype.deleteAutomation),
      ).toEqual(['OWNER', 'ADMIN', 'MAINTAINER']);
      expect(
        reflector.get<string[]>(ROLES_KEY, AutomationsController.prototype.saveNodes),
      ).toEqual(['OWNER', 'ADMIN', 'MAINTAINER']);
    });

    it('guards CRM audience lists and contact management', () => {
      expect(
        reflector.get<string[]>(ROLES_KEY, CrmController.prototype.updateContact),
      ).toEqual(['OWNER', 'ADMIN', 'MAINTAINER']);
      expect(
        reflector.get<string[]>(ROLES_KEY, CrmController.prototype.createAudienceList),
      ).toEqual(['OWNER', 'ADMIN', 'MAINTAINER']);
      expect(
        reflector.get<string[]>(ROLES_KEY, CrmController.prototype.updateAudienceList),
      ).toEqual(['OWNER', 'ADMIN', 'MAINTAINER']);
      expect(
        reflector.get<string[]>(ROLES_KEY, CrmController.prototype.deleteAudienceList),
      ).toEqual(['OWNER', 'ADMIN', 'MAINTAINER']);
    });
  });
});

