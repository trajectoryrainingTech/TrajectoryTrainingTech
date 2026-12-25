'use client';

import type { AdminPageDetail, PageSeo, SchemaType } from '@trajectory/shared';
import { Drawer } from '@/components/ui/drawer';
import {
  SelectControl,
  StringListControl,
  TextAreaControl,
  TextControl,
  ToggleControl,
} from './field-controls';

const schemaOptions: Array<{ value: SchemaType; label: string }> = [
  { value: 'WebPage', label: 'WebPage' },
  { value: 'EducationalOrganization', label: 'EducationalOrganization' },
  { value: 'Organization', label: 'Organization' },
  { value: 'Course', label: 'Course' },
  { value: 'FAQPage', label: 'FAQPage' },
];

/**
 * Page-level identity and meta. The full content analyzer and keyword scoring arrive with
 * the SEO phase; this drawer is the source of truth those tools read from.
 */
export function PageSettingsDrawer({
  open,
  onClose,
  page,
  onPatch,
}: {
  open: boolean;
  onClose: () => void;
  page: AdminPageDetail;
  onPatch: (patch: { title?: string; seo?: Partial<PageSeo> }) => void;
}) {
  const seo = page.seo;
  const setSeo = (patch: Partial<PageSeo>) => onPatch({ seo: { ...seo, ...patch } });

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Page settings"
      description={`${page.sections.length} sections · ${page.status}`}
      width="md"
    >
      <div className="space-y-6">
        <TextControl
          label="Internal page name"
          value={page.title}
          onChange={(title) => onPatch({ title })}
          maxLength={120}
          hint="Shown in the admin list only — never on the public site."
        />

        <div className="space-y-4 border-t border-navy/10 pt-5">
          <h3 className="text-sm font-semibold text-navy">Search appearance</h3>
          <TextControl
            label="SEO title"
            value={seo.title}
            onChange={(title) => setSeo({ title })}
            maxLength={70}
            hint="Ideally 50–60 characters. Used for the browser tab and search results."
          />
          <TextAreaControl
            label="Meta description"
            value={seo.metaDescription}
            onChange={(metaDescription) => setSeo({ metaDescription })}
            rows={3}
            hint="Aim for 140–160 characters."
          />
          <TextControl
            label="Canonical URL"
            value={seo.canonicalUrl ?? ''}
            onChange={(canonicalUrl) => setSeo({ canonicalUrl })}
            hint="Leave blank to use the page's own URL."
          />
        </div>

        <div className="space-y-4 border-t border-navy/10 pt-5">
          <h3 className="text-sm font-semibold text-navy">Keywords</h3>
          <TextControl
            label="Focus keyword"
            value={seo.focusKeyword ?? ''}
            onChange={(focusKeyword) => setSeo({ focusKeyword })}
            maxLength={60}
          />
          <StringListControl
            label="Secondary keywords"
            items={seo.secondaryKeywords ?? []}
            onChange={(secondaryKeywords) => setSeo({ secondaryKeywords })}
            addLabel="Add keyword"
          />
        </div>

        <div className="space-y-4 border-t border-navy/10 pt-5">
          <h3 className="text-sm font-semibold text-navy">Structured data</h3>
          <SelectControl
            label="Schema type"
            value={seo.schemaType}
            onChange={(schemaType) => setSeo({ schemaType })}
            options={schemaOptions}
          />
          <TextControl
            label="Social (OG) image alt text"
            value={seo.ogImageAlt ?? ''}
            onChange={(ogImageAlt) => setSeo({ ogImageAlt })}
            maxLength={140}
          />
          <ToggleControl
            label="Keep out of search results"
            checked={Boolean(seo.noindex)}
            onChange={(noindex) => setSeo({ noindex })}
            description="Adds noindex to the page's meta robots tag."
          />
        </div>
      </div>
    </Drawer>
  );
}
