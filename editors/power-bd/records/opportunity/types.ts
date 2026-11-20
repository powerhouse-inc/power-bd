/** A decision the opportunity's conditions and block can rely on. */
export type DecisionChoice = {
  id: string;
  question: string;
  open: boolean;
  /** "Answered" or "Withdrawn" once it is no longer open. */
  closedAs?: string;
};
