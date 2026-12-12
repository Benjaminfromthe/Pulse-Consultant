import type { CollectionConfig } from 'payload'

export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  admin: {
    useAsTitle: 'fullName',
    description:
      'Contact/consultation form submissions. Logged alongside email notifications.',
    defaultColumns: ['fullName', 'company', 'service', 'status', 'createdAt'],
    group: 'Submissions',
  },
  access: {
    // Written by the submitInquiry Server Action via the Local API (overrideAccess: true);
    // the public collection API must not allow direct creation.
    create: () => false,
    read: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    { name: 'fullName', type: 'text', required: true, label: 'Full Name' },
    { name: 'email', type: 'email', required: true, label: 'Email' },
    { name: 'phone', type: 'text', required: true, label: 'Phone' },
    { name: 'company', type: 'text', required: true, label: 'Company' },
    {
      name: 'service',
      type: 'select',
      required: true,
      label: 'Service Requested',
      options: [
        { label: 'Banking Strategy & Transformation', value: 'banking-strategy' },
        { label: 'Corporate Finance & Transaction Advisory', value: 'corporate-finance' },
        { label: 'Capital Mobilization & Investment Advisory', value: 'capital-mobilization' },
        { label: 'Business Development & Strategic Partnerships', value: 'business-development' },
        { label: 'Other', value: 'other' },
      ],
    },
    {
      name: 'otherService',
      type: 'text',
      label: 'Specified Service (Other)',
      admin: {
        description: 'Custom service text supplied when "Other" was selected.',
        condition: (data) => data?.service === 'other',
      },
    },
    {
      name: 'sector',
      type: 'select',
      required: true,
      label: 'Industry Sector',
      options: [
        { label: 'Banking & Financial Institutions', value: 'banking-financial-institutions' },
        { label: 'Capital Markets & Securities', value: 'capital-markets' },
        { label: 'Sovereign & Public Sector', value: 'sovereign-public-sector' },
        { label: 'Infrastructure & Project Finance', value: 'infrastructure-project-finance' },
        { label: 'Private Equity & Asset Management', value: 'private-equity-asset-management' },
        { label: 'Other', value: 'other' },
      ],
    },
    {
      name: 'otherSector',
      type: 'text',
      label: 'Specified Industry Sector (Other)',
      admin: {
        description: 'Custom sector text supplied when "Other" was selected.',
        condition: (data) => data?.sector === 'other',
      },
    },
    { name: 'message', type: 'textarea', required: true, label: 'Message' },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Contacted', value: 'contacted' },
        { label: 'Converted', value: 'converted' },
        { label: 'Archived', value: 'archived' },
        { label: 'Spam', value: 'spam' },
      ],
      defaultValue: 'new',
      admin: { position: 'sidebar' },
    },
    {
      name: 'source',
      type: 'select',
      options: [
        { label: 'Contact Page', value: 'contact-page' },
        { label: 'Consultation Modal', value: 'consultation-modal' },
        { label: 'Homepage CTA', value: 'homepage-cta' },
      ],
      defaultValue: 'contact-page',
      admin: { position: 'sidebar' },
    },
  ],
}
