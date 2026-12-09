/**
 * Version 1 of the Contact document model: its metadata, its state
 * types and its operations' inputs. Migrated from the stored specification by
 * ph migrate; with the modules, this file is now the model's source of truth.
 */
import { defineDocumentModel, ph } from "document-model";

export const ContactKind = ph.enum("ContactKind", {
  values: ["SUPPLIER", "CUSTOMER", "BOTH", "OTHER"],
});

export const ContactStatus = ph.enum("ContactStatus", {
  values: ["ACTIVE", "ARCHIVED"],
});

export const PostalAddress = ph.object("PostalAddress", {
  fields: {
    street: ph.String(),
    postalCode: ph.String(),
    city: ph.String(),
    country: ph.String(),
  },
});

export const ContactPerson = ph.object("ContactPerson", {
  fields: {
    id: ph.OID({ required: true }),
    name: ph.String({ required: true }),
    role: ph.String(),
    email: ph.String(),
    phone: ph.String(),
  },
});

export const ContactState = ph.object("ContactState", {
  fields: {
    name: ph.String(),
    kind: ph.ref(ContactKind, { required: true }),
    status: ph.ref(ContactStatus, { required: true }),
    email: ph.String(),
    phone: ph.String(),
    website: ph.String(),
    vatId: ph.String(),
    registrationNumber: ph.String(),
    address: ph.ref(PostalAddress, { required: true }),
    tags: ph.list(ph.String({ required: true }), { required: true }),
    people: ph.list(ph.ref(ContactPerson, { required: true }), {
      required: true,
    }),
    notes: ph.String(),
  },
});

export const SetProfileInput = ph.input("SetProfileInput", {
  fields: {
    name: ph.String(),
    kind: ph.ref(ContactKind),
    email: ph.String(),
    phone: ph.String(),
    website: ph.String(),
    vatId: ph.String(),
    registrationNumber: ph.String(),
    notes: ph.String(),
  },
});

export const SetAddressInput = ph.input("SetAddressInput", {
  fields: {
    street: ph.String(),
    postalCode: ph.String(),
    city: ph.String(),
    country: ph.String(),
  },
});

export const AddTagInput = ph.input("AddTagInput", {
  fields: { tag: ph.String({ required: true }) },
});

export const RemoveTagInput = ph.input("RemoveTagInput", {
  fields: { tag: ph.String({ required: true }) },
});

export const AddPersonInput = ph.input("AddPersonInput", {
  fields: {
    id: ph.OID({ required: true }),
    name: ph.String({ required: true }),
    role: ph.String(),
    email: ph.String(),
    phone: ph.String(),
  },
});

export const UpdatePersonInput = ph.input("UpdatePersonInput", {
  fields: {
    id: ph.OID({ required: true }),
    name: ph.String(),
    role: ph.String(),
    email: ph.String(),
    phone: ph.String(),
  },
});

export const RemovePersonInput = ph.input("RemovePersonInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const ArchiveContactInput = ph.input("ArchiveContactInput", {
  fields: { archived: ph.Boolean({ required: true }) },
});

export const contactModel = defineDocumentModel({
  id: "powerbd/contact",
  name: "Contact",
  description:
    "An organisation, or an engaged individual, that BD has a relationship with: its profile, address, tags and people.",
  extension: "",
  version: 1,
  author: { name: "Powerhouse", website: "https://powerhouse.inc" },

  scopes: {
    global: {
      schema: ContactState,
      initialValue: {
        name: null,
        kind: "OTHER",
        status: "ACTIVE",
        email: null,
        phone: null,
        website: null,
        vatId: null,
        registrationNumber: null,
        address: {
          street: null,
          postalCode: null,
          city: null,
          country: null,
        },
        tags: [],
        people: [],
        notes: null,
      },
    },
  },
});
