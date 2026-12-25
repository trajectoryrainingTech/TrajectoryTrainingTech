'use client';

import { audiences, domains } from '@trajectory/shared';
import type {
  CtaContactData,
  FaqData,
  HeroData,
  LabsData,
  MissionData,
  ProgramDomain,
  ProgramTrack,
  SectionBlock,
  SectionType,
  SocialShowcaseData,
  TestimonialsData,
  TracksData,
  TrainingData,
} from '@trajectory/shared';
import {
  LinkControl,
  RepeatableList,
  SelectControl,
  StringListControl,
  TextAreaControl,
  TextControl,
  ToggleControl,
} from './field-controls';

interface EditorProps<T> {
  data: T;
  onChange: (next: T) => void;
}

/**
 * The stored section payload is a permissive bag validated at the API boundary, so the
 * dispatcher re-narrows it per section type. A single cast per render keeps the editors
 * below fully typed.
 */
function asData<T>(data: SectionBlock['data']): T {
  return data as unknown as T;
}

const trackOptions = audiences.map((entry) => ({ value: entry.key as ProgramTrack, label: entry.label }));
const domainOptions = domains.map((entry) => ({ value: entry.key as ProgramDomain, label: entry.label }));

function HeroEditor({ data, onChange }: EditorProps<HeroData>) {
  const set = (patch: Partial<HeroData>) => onChange({ ...data, ...patch });
  return (
    <div className="space-y-4">
      <TextControl label="Eyebrow" value={data.eyebrow ?? ''} onChange={(eyebrow) => set({ eyebrow })} hint="Short label above the heading, e.g. the domains." />
      <TextControl label="Heading" value={data.heading} onChange={(heading) => set({ heading })} maxLength={90} />
      <TextAreaControl label="Subheading" value={data.subheading ?? ''} onChange={(subheading) => set({ subheading })} />
      <LinkControl label="Primary button" value={data.primaryCta} onChange={(primaryCta) => set({ primaryCta })} />
      <LinkControl label="Secondary button" value={data.secondaryCta} onChange={(secondaryCta) => set({ secondaryCta })} />
      <RepeatableList
        label="Proof points"
        items={data.stats ?? []}
        onChange={(stats) => set({ stats })}
        createItem={() => ({ value: '', label: '' })}
        titleOf={(item) => item.value || item.label}
        addLabel="Add proof point"
        emptyLabel="Add a short, verifiable proof point — avoid invented figures."
      >
        {(item, update) => (
          <>
            <TextControl label="Short label" value={item.value} onChange={(value) => update({ value })} hint="Keep it to one word where possible." />
            <TextAreaControl label="Explanation" value={item.label} onChange={(label) => update({ label })} rows={2} />
          </>
        )}
      </RepeatableList>
    </div>
  );
}

function MissionEditor({ data, onChange }: EditorProps<MissionData>) {
  const set = (patch: Partial<MissionData>) => onChange({ ...data, ...patch });
  return (
    <div className="space-y-4">
      <TextControl label="Heading" value={data.heading} onChange={(heading) => set({ heading })} maxLength={70} />
      <TextAreaControl label="Body" value={data.body} onChange={(body) => set({ body })} rows={6} />
      <StringListControl label="Commitments" items={data.points ?? []} onChange={(points) => set({ points })} addLabel="Add commitment" placeholder="One concrete commitment" />
    </div>
  );
}

function TrainingEditor({ data, onChange }: EditorProps<TrainingData>) {
  const set = (patch: Partial<TrainingData>) => onChange({ ...data, ...patch });
  return (
    <div className="space-y-4">
      <TextControl label="Heading" value={data.heading} onChange={(heading) => set({ heading })} maxLength={70} />
      <TextAreaControl label="Body" value={data.body} onChange={(body) => set({ body })} rows={5} />
      <StringListControl label="Day-by-day outline" items={data.bullets ?? []} onChange={(bullets) => set({ bullets })} addLabel="Add day" placeholder="Day 1 — …" />
      <RepeatableList
        label="Facts"
        items={data.facts ?? []}
        onChange={(facts) => set({ facts })}
        createItem={() => ({ label: '', value: '' })}
        titleOf={(item) => item.label || item.value}
        addLabel="Add fact"
        emptyLabel="Duration, cohort size, what is included — short chips."
      >
        {(item, update) => (
          <div className="grid gap-3 sm:grid-cols-2">
            <TextControl label="Label" value={item.label} onChange={(label) => update({ label })} />
            <TextControl label="Value" value={item.value} onChange={(value) => update({ value })} />
          </div>
        )}
      </RepeatableList>
      <LinkControl label="Call to action" value={data.cta} onChange={(cta) => set({ cta })} />
    </div>
  );
}

function TracksEditor({ data, onChange }: EditorProps<TracksData>) {
  const set = (patch: Partial<TracksData>) => onChange({ ...data, ...patch });
  return (
    <div className="space-y-4">
      <TextControl label="Heading" value={data.heading} onChange={(heading) => set({ heading })} maxLength={70} />
      <TextAreaControl label="Subheading" value={data.subheading ?? ''} onChange={(subheading) => set({ subheading })} rows={3} />
      <RepeatableList
        label="Tracks"
        items={data.tracks ?? []}
        onChange={(tracks) => set({ tracks })}
        createItem={() => ({ track: 'students' as ProgramTrack, title: '', body: '', items: [] })}
        titleOf={(item) => item.title}
        addLabel="Add track"
      >
        {(item, update) => (
          <>
            <SelectControl label="Audience" value={item.track} onChange={(track) => update({ track })} options={trackOptions} />
            <TextControl label="Title" value={item.title} onChange={(title) => update({ title })} />
            <TextAreaControl label="Description" value={item.body} onChange={(body) => update({ body })} rows={3} />
            <StringListControl label="What is covered" items={item.items ?? []} onChange={(items) => update({ items })} addLabel="Add line" />
          </>
        )}
      </RepeatableList>
    </div>
  );
}

function LabsEditor({ data, onChange }: EditorProps<LabsData>) {
  const set = (patch: Partial<LabsData>) => onChange({ ...data, ...patch });
  return (
    <div className="space-y-4">
      <TextControl label="Heading" value={data.heading} onChange={(heading) => set({ heading })} maxLength={70} />
      <TextAreaControl label="Subheading" value={data.subheading ?? ''} onChange={(subheading) => set({ subheading })} rows={3} />
      <RepeatableList
        label="Lab domains"
        items={data.items ?? []}
        onChange={(items) => set({ items })}
        createItem={() => ({ domain: 'STEM' as ProgramDomain, title: '', body: '', grades: '', equipment: [] })}
        titleOf={(item) => item.title}
        addLabel="Add domain"
      >
        {(item, update) => (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <SelectControl label="Domain" value={item.domain} onChange={(domain) => update({ domain })} options={domainOptions} />
              <TextControl label="Grade band" value={item.grades ?? ''} onChange={(grades) => update({ grades })} hint="e.g. Grade 6–12" />
            </div>
            <TextControl label="Title" value={item.title} onChange={(title) => update({ title })} />
            <TextAreaControl label="Description" value={item.body} onChange={(body) => update({ body })} rows={3} />
            <StringListControl label="Equipment" items={item.equipment ?? []} onChange={(equipment) => update({ equipment })} addLabel="Add equipment" />
          </>
        )}
      </RepeatableList>
    </div>
  );
}

function SocialShowcaseEditor({ data, onChange }: EditorProps<SocialShowcaseData>) {
  const set = (patch: Partial<SocialShowcaseData>) => onChange({ ...data, ...patch });
  return (
    <div className="space-y-4">
      <TextControl label="Heading" value={data.heading} onChange={(heading) => set({ heading })} maxLength={70} />
      <TextAreaControl label="Subheading" value={data.subheading ?? ''} onChange={(subheading) => set({ subheading })} rows={3} />
      <LinkControl label="Follow button" value={data.followCta} onChange={(followCta) => set({ followCta })} />
      <p className="rounded-sm border border-navy/12 bg-surface px-3 py-2 text-xs text-muted">
        Posts shown here come from the approved social queue, newest first. Pin specific posts from the Social queue.
      </p>
    </div>
  );
}

function TestimonialsEditor({ data, onChange }: EditorProps<TestimonialsData>) {
  const set = (patch: Partial<TestimonialsData>) => onChange({ ...data, ...patch });
  return (
    <div className="space-y-4">
      <TextControl label="Heading" value={data.heading} onChange={(heading) => set({ heading })} maxLength={70} />
      <TextAreaControl label="Subheading" value={data.subheading ?? ''} onChange={(subheading) => set({ subheading })} rows={3} />
      <p className="rounded-sm border border-navy/12 bg-surface px-3 py-2 text-xs text-muted">
        Quotes are pulled from published testimonial records, featured first. Add and verify real quotes before enabling this section.
      </p>
    </div>
  );
}

function FaqEditor({ data, onChange }: EditorProps<FaqData>) {
  const set = (patch: Partial<FaqData>) => onChange({ ...data, ...patch });
  return (
    <div className="space-y-4">
      <TextControl label="Heading" value={data.heading} onChange={(heading) => set({ heading })} maxLength={70} />
      <TextAreaControl label="Subheading" value={data.subheading ?? ''} onChange={(subheading) => set({ subheading })} rows={3} />
      <RepeatableList
        label="Questions"
        items={data.items ?? []}
        onChange={(items) => set({ items })}
        createItem={() => ({ question: '', answer: '' })}
        titleOf={(item) => item.question}
        addLabel="Add question"
        emptyLabel="Use the questions you actually get on calls, with a direct answer."
      >
        {(item, update) => (
          <>
            <TextControl label="Question" value={item.question} onChange={(question) => update({ question })} />
            <TextAreaControl label="Answer" value={item.answer} onChange={(answer) => update({ answer })} rows={4} />
          </>
        )}
      </RepeatableList>
    </div>
  );
}

function CtaContactEditor({ data, onChange }: EditorProps<CtaContactData>) {
  const set = (patch: Partial<CtaContactData>) => onChange({ ...data, ...patch });
  return (
    <div className="space-y-4">
      <TextControl label="Heading" value={data.heading} onChange={(heading) => set({ heading })} maxLength={70} />
      <TextAreaControl label="Body" value={data.body ?? ''} onChange={(body) => set({ body })} rows={4} />
      <ToggleControl
        label="Show the inquiry form"
        checked={data.showForm !== false}
        onChange={(showForm) => set({ showForm })}
        description="Turn off to show only the WhatsApp action."
      />
      <StringListControl label="Reassurances" items={data.points ?? []} onChange={(points) => set({ points })} addLabel="Add reassurance" />
    </div>
  );
}

export function SectionEditor({
  type,
  data,
  onChange,
}: {
  type: SectionType;
  data: SectionBlock['data'];
  onChange: (next: SectionBlock['data']) => void;
}) {
  const patch = onChange as (next: unknown) => void;
  switch (type) {
    case 'hero':
      return <HeroEditor data={asData<HeroData>(data)} onChange={patch} />;
    case 'mission':
      return <MissionEditor data={asData<MissionData>(data)} onChange={patch} />;
    case 'teacher_training':
      return <TrainingEditor data={asData<TrainingData>(data)} onChange={patch} />;
    case 'student_tracks':
      return <TracksEditor data={asData<TracksData>(data)} onChange={patch} />;
    case 'iot_robotics_labs':
      return <LabsEditor data={asData<LabsData>(data)} onChange={patch} />;
    case 'social_showcase':
      return <SocialShowcaseEditor data={asData<SocialShowcaseData>(data)} onChange={patch} />;
    case 'testimonials':
      return <TestimonialsEditor data={asData<TestimonialsData>(data)} onChange={patch} />;
    case 'faq':
      return <FaqEditor data={asData<FaqData>(data)} onChange={patch} />;
    case 'cta_contact':
      return <CtaContactEditor data={asData<CtaContactData>(data)} onChange={patch} />;
    default:
      return null;
  }
}
