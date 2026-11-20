export type Maybe<T> = T | null | undefined;
export type InputMaybe<T> = T | null | undefined;
export type Exact<T extends { [key: string]: unknown }> = {
  [K in keyof T]: T[K];
};
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]?: Maybe<T[SubKey]>;
};
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]: Maybe<T[SubKey]>;
};
export type MakeEmpty<
  T extends { [key: string]: unknown },
  K extends keyof T,
> = { [_ in K]?: never };
export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never;
    };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
  Address: { input: `${string}:0x${string}`; output: `${string}:0x${string}` };
  Amount: {
    input: { unit?: string; value?: number };
    output: { unit?: string; value?: number };
  };
  Amount_Crypto: {
    input: { unit: string; value: string };
    output: { unit: string; value: string };
  };
  Amount_Currency: {
    input: { unit: string; value: string };
    output: { unit: string; value: string };
  };
  Amount_Fiat: {
    input: { unit: string; value: number };
    output: { unit: string; value: number };
  };
  Amount_Money: { input: number; output: number };
  Amount_Percentage: { input: number; output: number };
  Amount_Tokens: { input: number; output: number };
  AttachmentRef: {
    input: `attachment://v${number}:${string}`;
    output: `attachment://v${number}:${string}`;
  };
  Currency: { input: string; output: string };
  Date: { input: string; output: string };
  DateTime: { input: string; output: string };
  EmailAddress: { input: string; output: string };
  EthereumAddress: { input: string; output: string };
  OID: { input: string; output: string };
  OLabel: { input: string; output: string };
  PHID: { input: string; output: string };
  URL: { input: string; output: string };
  Unknown: { input: unknown; output: unknown };
  Upload: { input: File; output: File };
};

export type AddTeamMemberInput = {
  address: Scalars["EthereumAddress"]["input"];
  id: Scalars["OID"]["input"];
  name: Scalars["String"]["input"];
};

export type BdSettingsState = {
  dueWindowDays: Scalars["Int"]["output"];
  retentionMonths: Scalars["Int"]["output"];
  shares: Maybe<Array<Share>>;
  targets: Maybe<Array<Target>>;
  teamMembers: Array<TeamMember>;
  timeZone: Maybe<Scalars["String"]["output"]>;
  vaultDriveId: Maybe<Scalars["PHID"]["output"]>;
};

export type CreateShareInput = {
  createdAt: Scalars["DateTime"]["input"];
  createdBy?: InputMaybe<Scalars["EthereumAddress"]["input"]>;
  documentId: Scalars["PHID"]["input"];
  documentType: Scalars["String"]["input"];
  expiresAt: Scalars["DateTime"]["input"];
  id: Scalars["OID"]["input"];
  secretHash: Scalars["String"]["input"];
};

export type DeactivateTeamMemberInput = {
  id: Scalars["OID"]["input"];
};

export type ReactivateTeamMemberInput = {
  id: Scalars["OID"]["input"];
};

export type RemoveTargetInput = {
  id: Scalars["OID"]["input"];
};

export type RevokeShareInput = {
  id: Scalars["OID"]["input"];
  revokedAt: Scalars["DateTime"]["input"];
  revokedBy?: InputMaybe<Scalars["EthereumAddress"]["input"]>;
};

export type SetDueWindowInput = {
  days: Scalars["Int"]["input"];
};

export type SetRetentionInput = {
  months: Scalars["Int"]["input"];
};

export type SetTargetInput = {
  id: Scalars["OID"]["input"];
  metric: TargetMetric;
  quarter: Scalars["String"]["input"];
  value: Scalars["Float"]["input"];
};

export type SetTimeZoneInput = {
  timeZone: Scalars["String"]["input"];
};

export type SetVaultDriveInput = {
  driveId: Scalars["PHID"]["input"];
};

export type Share = {
  createdAt: Scalars["DateTime"]["output"];
  createdBy: Maybe<Scalars["EthereumAddress"]["output"]>;
  documentId: Scalars["PHID"]["output"];
  documentType: Scalars["String"]["output"];
  expiresAt: Scalars["DateTime"]["output"];
  id: Scalars["OID"]["output"];
  revokedAt: Maybe<Scalars["DateTime"]["output"]>;
  revokedBy: Maybe<Scalars["EthereumAddress"]["output"]>;
  secretHash: Scalars["String"]["output"];
};

export type Target = {
  id: Scalars["OID"]["output"];
  metric: TargetMetric;
  quarter: Scalars["String"]["output"];
  value: Scalars["Float"]["output"];
};

export type TargetMetric =
  | "LEADS_WON"
  | "MEETINGS_HELD"
  | "PROPOSALS_SENT"
  | "VALUE_PROPOSED";

export type TeamMember = {
  active: Scalars["Boolean"]["output"];
  address: Scalars["EthereumAddress"]["output"];
  id: Scalars["OID"]["output"];
  name: Scalars["String"]["output"];
};

export type UpdateTeamMemberInput = {
  address?: InputMaybe<Scalars["EthereumAddress"]["input"]>;
  id: Scalars["OID"]["input"];
  name?: InputMaybe<Scalars["String"]["input"]>;
};
