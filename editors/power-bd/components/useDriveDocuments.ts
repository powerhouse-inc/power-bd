import { isBdSettingsDocument } from "document-models/bd-settings";
import { isContactDocument } from "document-models/contact";
import { isDecisionDocument } from "document-models/decision";
import { isInvestorListDocument } from "document-models/investor-list";
import { isLeadDocument } from "document-models/lead";
import { isMarketDocument } from "document-models/market";
import { isOpportunityDocument } from "document-models/opportunity";
import { isPlaybookDocument } from "document-models/playbook";
import { isProposalDocument } from "document-models/proposal";
import type { PHDocument } from "document-model";
import { useDriveDocuments } from "./data/driveData.js";

/**
 * The open drive's records: from its server for a shared drive, from Connect
 * for one kept only in this browser (see data/driveData). Suspends while they
 * first load; a record the server refuses or no longer has is left out.
 */
export { useDriveDocuments };

/**
 * The records of one type. The check reads a whole record against its model,
 * so each version of a record is checked once, however many views ask, and the
 * list stays the same one until the records change.
 */
function only<D extends PHDocument>(
  isOne: (document: unknown) => document is D,
) {
  const checked = new WeakMap<PHDocument, boolean>();
  const lists = new WeakMap<readonly PHDocument[], readonly D[]>();
  const isD = (document: PHDocument): document is D => {
    let is = checked.get(document);
    if (is === undefined) checked.set(document, (is = isOne(document)));
    return is;
  };
  return (
    documents: readonly PHDocument[] | undefined,
  ): readonly D[] | undefined => {
    if (!documents) return undefined;
    let list = lists.get(documents);
    if (!list) lists.set(documents, (list = documents.filter(isD)));
    return list;
  };
}

// The generated hooks of the same names, on the records above.
const settings = only(isBdSettingsDocument);
export const useBdSettingsDocumentsInSelectedDrive = () =>
  settings(useDriveDocuments());
const contacts = only(isContactDocument);
export const useContactDocumentsInSelectedDrive = () =>
  contacts(useDriveDocuments());
const decisions = only(isDecisionDocument);
export const useDecisionDocumentsInSelectedDrive = () =>
  decisions(useDriveDocuments());
const investorLists = only(isInvestorListDocument);
export const useInvestorListDocumentsInSelectedDrive = () =>
  investorLists(useDriveDocuments());
const leads = only(isLeadDocument);
export const useLeadDocumentsInSelectedDrive = () => leads(useDriveDocuments());
const markets = only(isMarketDocument);
export const useMarketDocumentsInSelectedDrive = () =>
  markets(useDriveDocuments());
const opportunities = only(isOpportunityDocument);
export const useOpportunityDocumentsInSelectedDrive = () =>
  opportunities(useDriveDocuments());
const playbooks = only(isPlaybookDocument);
export const usePlaybookDocumentsInSelectedDrive = () =>
  playbooks(useDriveDocuments());
const proposals = only(isProposalDocument);
export const useProposalDocumentsInSelectedDrive = () =>
  proposals(useDriveDocuments());
