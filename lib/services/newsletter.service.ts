export { NewsletterValidationError } from "./newsletter-shared";

export type { SubscriberAdminRow, SubscriberListResult } from "./newsletter-subscriber.service";
export type { CampaignAdminRow, CampaignListResult, SendBatchResult } from "./newsletter-campaign.service";

import { subscriberService } from "./newsletter-subscriber.service";
import { campaignService } from "./newsletter-campaign.service";
import { webhookService } from "./newsletter-webhook.service";
import { csvService } from "./newsletter-csv.service";

export const newsletterService = {
  ...subscriberService,
  ...campaignService,
  ...webhookService,
  ...csvService,
};

export const {
  getSubscribers,
  getSubscriberStats,
  subscribePublic,
  confirmSubscription,
  unsubscribeByToken,
  deleteSubscriber,
  bulkSubscriberAction,
  patchSubscriberStatus,
} = subscriberService;

export const {
  getCampaigns,
  getCampaignById,
  getCampaignEntity,
  getCampaignForEdit,
  createCampaignFromAdmin,
  updateCampaignFromAdmin,
  sendTestCampaignEmail,
  processCampaignSendBatch,
  scheduleCampaign,
  cancelSchedule,
  duplicateCampaign,
  deleteCampaignFromAdmin,
  dispatchDueScheduledCampaigns,
} = campaignService;

export const { processWebhookEvent } = webhookService;
export const { exportSubscribersCsv, importSubscribersCsv } = csvService;
