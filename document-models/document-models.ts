import { Lead as LeadV1 } from "document-models/lead/v1";
import { Market as MarketV1 } from "document-models/market/v1";
import { Opportunity as OpportunityV1 } from "document-models/opportunity/v1";
import { Proposal as ProposalV1 } from "document-models/proposal/v1";
import * as codeFirstSource0 from "./bd-settings/index.js";
import * as codeFirstSource1 from "./contact/index.js";
import * as codeFirstSource2 from "./decision/index.js";
import * as codeFirstSource3 from "./investor-list/index.js";
import * as codeFirstSource4 from "./playbook/index.js";

/**
 * WARNING: DO NOT EDIT
 * This file is auto-generated and updated by codegen
 */

export const documentModels = [
  LeadV1,
  MarketV1,
  OpportunityV1,
  ProposalV1,
  codeFirstSource0.BdSettings,
  codeFirstSource1.Contact,
  codeFirstSource2.Decision,
  codeFirstSource3.InvestorList,
  codeFirstSource4.Playbook,
] as const;
