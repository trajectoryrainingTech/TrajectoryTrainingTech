'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { inquirySchema } from '@trajectory/shared';
import { apiFetch, ApiRequestError } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Field, HoneypotField, Input, Select, Textarea } from '@/components/ui/field';
import { useToast } from '@/components/ui/toast';

interface FormState {
  name: string;
  organization: string;
  role: string;
  phone: string;
  email: string;
  city: string;
  programInterest: string;
  message: string;
  website: string;
}

const emptyForm: FormState = {
  name: '',
  organization: '',
  role: '',
  phone: '',
  email: '',
  city: '',
  programInterest: '',
  message: '',
  website: '',
};

/**
 * Public inquiry form. Validated with the same Zod schema the API uses, so a visitor
 * never sees a rejection the browser could have caught first. The honeypot field is
 * hidden from people and left for bots to fill.
 */
export function InquiryForm({
  programOptions = [],
  defaultInterest = '',
  submitLabel = 'Send my request',
}: {
  programOptions?: string[];
  defaultInterest?: string;
  submitLabel?: string;
}) {
  const { toast } = useToast();
  const [form, setForm] = useState<FormState>({ ...emptyForm, programInterest: defaultInterest });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const interestOptions = [
    { value: '', label: 'Choose a track' },
    { value: 'Teacher training', label: 'Teacher training' },
    ...programOptions.map((value) => ({ value, label: value })),
  ];

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => (current[key] ? { ...current, [key]: '' } : current));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setErrors({});

    const parsed = inquirySchema.safeParse({
      name: form.name,
      organization: form.organization,
      role: form.role,
      phone: form.phone,
      email: form.email,
      city: form.city,
      programInterest: form.programInterest,
      message: form.message,
      source: 'website',
      website: form.website,
    });

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      setSubmitting(false);
      return;
    }

    try {
      await apiFetch<{ id: string; createdAt: string }>('/inquiries', {
        method: 'POST',
        body: parsed.data,
      });
      setDone(true);
      setForm({ ...emptyForm, programInterest: defaultInterest });
      toast({
        title: 'Request received',
        description: 'We reply within two working days. For anything urgent, WhatsApp is faster.',
        tone: 'success',
      });
    } catch (error) {
      if (error instanceof ApiRequestError && error.fields) {
        setErrors(error.fields);
      }
      toast({
        title: 'That did not send',
        description:
          error instanceof ApiRequestError
            ? error.message
            : 'Check your connection and try again, or message us on WhatsApp.',
        tone: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="rounded border border-teal/30 bg-white p-6 shadow-card">
        <CheckCircle2 className="h-6 w-6 text-teal" strokeWidth={1.75} aria-hidden="true" />
        <h3 className="mt-3 text-lg font-semibold text-navy">Your request is with us</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          We reply within two working days with a lab plan and a costed proposal. If you would
          rather not wait, message us on WhatsApp and we will pick it up from there.
        </p>
        <Button variant="outline" className="mt-5" onClick={() => setDone(false)}>
          Send another request
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <HoneypotField value={form.website} onChange={(event) => update('website', event.target.value)} />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" htmlFor="inquiry-name" required error={errors.name}>
          <Input
            id="inquiry-name"
            name="name"
            autoComplete="name"
            value={form.name}
            invalid={Boolean(errors.name)}
            onChange={(event) => update('name', event.target.value)}
          />
        </Field>
        <Field
          label="School / organisation"
          htmlFor="inquiry-organization"
          error={errors.organization}
        >
          <Input
            id="inquiry-organization"
            name="organization"
            autoComplete="organization"
            value={form.organization}
            invalid={Boolean(errors.organization)}
            onChange={(event) => update('organization', event.target.value)}
          />
        </Field>
        <Field label="Your role" htmlFor="inquiry-role" error={errors.role} hint="Principal, coordinator, teacher…">
          <Input
            id="inquiry-role"
            name="role"
            value={form.role}
            invalid={Boolean(errors.role)}
            onChange={(event) => update('role', event.target.value)}
          />
        </Field>
        <Field label="Phone or WhatsApp" htmlFor="inquiry-phone" required error={errors.phone}>
          <Input
            id="inquiry-phone"
            name="phone"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+92 3XX XXXXXXX"
            value={form.phone}
            invalid={Boolean(errors.phone)}
            onChange={(event) => update('phone', event.target.value)}
          />
        </Field>
        <Field label="Email" htmlFor="inquiry-email" error={errors.email}>
          <Input
            id="inquiry-email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            invalid={Boolean(errors.email)}
            onChange={(event) => update('email', event.target.value)}
          />
        </Field>
        <Field label="City" htmlFor="inquiry-city" error={errors.city}>
          <Input
            id="inquiry-city"
            name="city"
            autoComplete="address-level2"
            value={form.city}
            invalid={Boolean(errors.city)}
            onChange={(event) => update('city', event.target.value)}
          />
        </Field>
      </div>

      <Field label="What are you interested in?" htmlFor="inquiry-interest" error={errors.programInterest}>
        <Select
          id="inquiry-interest"
          name="programInterest"
          options={interestOptions}
          value={form.programInterest}
          invalid={Boolean(errors.programInterest)}
          onChange={(event) => update('programInterest', event.target.value)}
        />
      </Field>

      <Field
        label="What do you need?"
        htmlFor="inquiry-message"
        required
        error={errors.message}
        hint="Grades you teach, the space you have and any equipment already in place."
      >
        <Textarea
          id="inquiry-message"
          name="message"
          rows={5}
          value={form.message}
          invalid={Boolean(errors.message)}
          onChange={(event) => update('message', event.target.value)}
        />
      </Field>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" loading={submitting}>
          {submitLabel}
        </Button>
        <p className="text-xs text-muted">Reply within two working days. No marketing list.</p>
      </div>
    </form>
  );
}
