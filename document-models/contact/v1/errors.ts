/**
 * The operation errors of version 1 of powerbd/contact.
 * Each operation lists the errors it throws.
 */
import { ph } from "document-model";

export const StatusUnchangedError = ph.error("StatusUnchangedError", {
  code: "STATUS_UNCHANGED",
  description: "The contact already has that status",
});

export const PersonNotFoundError = ph.error("PersonNotFoundError", {
  code: "PERSON_NOT_FOUND",
  description: "No person with that id",
});

export const InvalidTagError = ph.error("InvalidTagError", {
  code: "INVALID_TAG",
  description: "The tag is empty",
});

export const DuplicateTagError = ph.error("DuplicateTagError", {
  code: "DUPLICATE_TAG",
  description: "The tag exists already",
});

export const TagNotFoundError = ph.error("TagNotFoundError", {
  code: "TAG_NOT_FOUND",
  description: "No such tag",
});
