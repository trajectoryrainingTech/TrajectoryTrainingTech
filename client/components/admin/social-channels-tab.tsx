'use client';

import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, Loader2 } from 'lucide-react';
import type { SocialChannelSetting, SiteSettings } from '@trajectory/shared';
import { ApiRequestError, apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import { useToast } from '@/components/ui/toast';
import { ToggleControl } from './field-controls';
import { SOURCE_LABELS } from './social-utils';

export function SocialChannelsTab() {
  const { toast } = useToast();
  const [channels, setChannels] = useState<SocialChannelSetting[] | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [channelList, siteSettings] = await Promise.all([
        apiFetch<SocialChannelSetting[]>('/admin/social/channels'),
        apiFetch<SiteSettings>('/admin/social/settings'),
      ]);
      setChannels(channelList);
      setSettings(siteSettings);
      setError(null);
    } catch (caught) {
      setError(caught instanceof ApiRequestError ? caught.message : 'Could not load channel settings.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function replaceChannel(updated: SocialChannelSetting) {
    setChannels((current) =>
      current ? current.map((channel) => (channel.key === updated.key ? updated : channel)) : current,
    );
  }

  if (error) {
    return (
      <div className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {error}
        <Button variant="outline" size="sm" className="ml-3" onClick={() => void load()}>
          Try again
        </Button>
      </div>
    );
  }

  if (!channels || !settings) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Loading channels…
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <header>
          <h2 className="text-base font-semibold text-navy">Social channels</h2>
          <p className="mt-1 text-sm text-muted">
            These five verified profiles feed the header, footer and community hub. Toggle one off to hide its link
            without deleting it.
          </p>
        </header>
        <div className="space-y-3">
          {channels.map((channel) => (
            <ChannelRow
              key={channel.key}
              channel={channel}
              onSaved={(updated) => {
                replaceChannel(updated);
                toast({ title: `${SOURCE_LABELS[channel.key]} saved`, tone: 'success' });
              }}
              onError={(message) => toast({ title: 'Save failed', description: message, tone: 'error' })}
            />
          ))}
        </div>
      </section>

      <SettingsForm
        settings={settings}
        onSaved={(next) => {
          setSettings(next);
          toast({ title: 'Contact details saved', tone: 'success' });
        }}
        onError={(message) => toast({ title: 'Save failed', description: message, tone: 'error' })}
      />
    </div>
  );
}

function ChannelRow({
  channel,
  onSaved,
  onError,
}: {
  channel: SocialChannelSetting;
  onSaved: (channel: SocialChannelSetting) => void;
  onError: (message: string) => void;
}) {
  const [label, setLabel] = useState(channel.label);
  const [handle, setHandle] = useState(channel.handle);
  const [url, setUrl] = useState(channel.url);
  const [visible, setVisible] = useState(channel.visible);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLabel(channel.label);
    setHandle(channel.handle);
    setUrl(channel.url);
    setVisible(channel.visible);
  }, [channel]);

  const dirty =
    label !== channel.label ||
    handle !== channel.handle ||
    url !== channel.url ||
    visible !== channel.visible;

  async function save() {
    setSaving(true);
    try {
      const updated = await apiFetch<SocialChannelSetting>(`/admin/social/channels/${channel.key}`, {
        method: 'PATCH',
        body: { label, handle, url, visible },
      });
      onSaved(updated);
    } catch (caught) {
      onError(caught instanceof ApiRequestError ? caught.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded border border-navy/10 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-navy">{SOURCE_LABELS[channel.key]}</span>
          {channel.importable ? (
            <span className="rounded-sm bg-navy/6 px-2 py-0.5 text-[11px] uppercase tracking-[0.08em] text-muted">
              Export supported
            </span>
          ) : (
            <span className="rounded-sm bg-surface-strong px-2 py-0.5 text-[11px] uppercase tracking-[0.08em] text-muted">
              Manual only
            </span>
          )}
        </div>
        <a
          href={channel.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-royal hover:underline"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          Open profile
        </a>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Label" htmlFor={`${channel.key}-label`}>
          <Input id={`${channel.key}-label`} value={label} onChange={(event) => setLabel(event.target.value)} />
        </Field>
        <Field label="Handle" htmlFor={`${channel.key}-handle`}>
          <Input id={`${channel.key}-handle`} value={handle} onChange={(event) => setHandle(event.target.value)} />
        </Field>
      </div>
      <div className="mt-4">
        <Field label="Profile URL" htmlFor={`${channel.key}-url`}>
          <Input id={`${channel.key}-url`} value={url} onChange={(event) => setUrl(event.target.value)} />
        </Field>
      </div>
      {channel.note ? <p className="mt-3 text-xs text-muted">{channel.note}</p> : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-navy/8 pt-4">
        <div className="min-w-[220px]">
          <ToggleControl
            label="Show on the site"
            checked={visible}
            onChange={setVisible}
            description="Hidden channels keep their posts but drop the public link."
          />
        </div>
        <Button size="sm" loading={saving} disabled={!dirty} onClick={() => void save()}>
          Save channel
        </Button>
      </div>
    </div>
  );
}

function SettingsForm({
  settings,
  onSaved,
  onError,
}: {
  settings: SiteSettings;
  onSaved: (settings: SiteSettings) => void;
  onError: (message: string) => void;
}) {
  const [phoneDisplay, setPhoneDisplay] = useState(settings.phoneDisplay);
  const [phoneE164, setPhoneE164] = useState(settings.phoneE164);
  const [whatsappE164, setWhatsappE164] = useState(settings.whatsappE164);
  const [email, setEmail] = useState(settings.email);
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setPhoneDisplay(settings.phoneDisplay);
    setPhoneE164(settings.phoneE164);
    setWhatsappE164(settings.whatsappE164);
    setEmail(settings.email);
  }, [settings]);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setFieldErrors({});
    try {
      const updated = await apiFetch<SiteSettings>('/admin/social/settings', {
        method: 'PATCH',
        body: { phoneDisplay, phoneE164, whatsappE164, email },
      });
      onSaved(updated);
    } catch (caught) {
      if (caught instanceof ApiRequestError) {
        setFieldErrors(caught.fields ?? {});
        onError(caught.message);
      } else {
        onError('Please try again.');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-4">
      <header>
        <h2 className="text-base font-semibold text-navy">Contact details</h2>
        <p className="mt-1 text-sm text-muted">
          Used by the header, footer and contact page. WhatsApp must be digits only — no plus sign or spaces.
        </p>
      </header>
      <form onSubmit={save} className="space-y-4 rounded border border-navy/10 bg-white p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Display number" htmlFor="site-phone-display" error={fieldErrors.phoneDisplay} required>
            <Input
              id="site-phone-display"
              value={phoneDisplay}
              invalid={Boolean(fieldErrors.phoneDisplay)}
              onChange={(event) => setPhoneDisplay(event.target.value)}
            />
          </Field>
          <Field
            label="Dial number (E.164)"
            htmlFor="site-phone-e164"
            error={fieldErrors.phoneE164}
            required
            hint="Includes the +, e.g. +923362246010"
          >
            <Input
              id="site-phone-e164"
              value={phoneE164}
              invalid={Boolean(fieldErrors.phoneE164)}
              onChange={(event) => setPhoneE164(event.target.value)}
            />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="WhatsApp number"
            htmlFor="site-whatsapp"
            error={fieldErrors.whatsappE164}
            required
            hint="Digits only, e.g. 923362246010"
          >
            <Input
              id="site-whatsapp"
              value={whatsappE164}
              invalid={Boolean(fieldErrors.whatsappE164)}
              onChange={(event) => setWhatsappE164(event.target.value)}
            />
          </Field>
          <Field label="Email" htmlFor="site-email" error={fieldErrors.email} required>
            <Input
              id="site-email"
              type="email"
              value={email}
              invalid={Boolean(fieldErrors.email)}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
        </div>
        <div className="flex justify-end">
          <Button type="submit" size="sm" loading={saving}>
            Save contact details
          </Button>
        </div>
      </form>
    </section>
  );
}
