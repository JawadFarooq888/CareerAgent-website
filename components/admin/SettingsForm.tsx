"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { TextField } from "@/components/ui/FormField";
import { updateSiteSettings } from "@/lib/actions/settings";
import type { SiteSettings } from "@/lib/site-data";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-5 rounded-2xl border border-black/5 bg-white p-6">
      <legend className="sr-only">{title}</legend>
      <h2 className="text-base font-semibold text-ink-950">{title}</h2>
      {children}
    </fieldset>
  );
}

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const [state, formAction, isPending] = useActionState(updateSiteSettings, null);

  return (
    <form action={formAction} className="max-w-3xl space-y-6">
      <Section title="About you">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Your name" name="ownerName" required defaultValue={initial.ownerName} />
          <TextField label="Your title" name="ownerTitle" defaultValue={initial.ownerTitle} placeholder="CEO & Career Agent" />
        </div>
        <p className="-mt-2 text-xs text-ink-900/70">
          Used on the About page, the homepage card and anywhere page text says {"{ownerName}"}.
        </p>
      </Section>

      <Section title="Lead notifications">
        <div>
          <TextField
            label="Send new-inquiry emails to"
            name="notificationEmail"
            type="email"
            required
            defaultValue={initial.notificationEmail}
          />
          <p className="mt-1.5 text-xs text-ink-900/70">
            Until you verify your own domain in Resend, emails are only delivered to the address
            your Resend account was created with.
          </p>
        </div>
      </Section>

      <Section title="Contact details (shown on the website)">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Email" name="email" type="email" required defaultValue={initial.email} />
          <TextField label="Phone" name="phone" defaultValue={initial.phone} placeholder="+1 555 000 0000" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <TextField
              label="WhatsApp Number"
              name="whatsappNumber"
              defaultValue={initial.whatsappNumber}
              placeholder="923001234567"
            />
            <p className="mt-1.5 text-xs text-ink-900/70">
              Country code + number, digits only. Leave blank to hide the WhatsApp button.
            </p>
          </div>
          <TextField label="Location" name="address" defaultValue={initial.address} />
        </div>
      </Section>

      <Section title="Social links">
        <p className="-mt-2 text-xs text-ink-900/70">
          Must start with https://. Leave a field blank to hide that icon from the footer.
        </p>
        <TextField label="LinkedIn" name="linkedin" defaultValue={initial.linkedin} placeholder="https://linkedin.com/in/..." />
        <TextField label="X / Twitter" name="twitter" defaultValue={initial.twitter} placeholder="https://x.com/..." />
        <TextField label="Instagram" name="instagram" defaultValue={initial.instagram} placeholder="https://instagram.com/..." />
      </Section>

      <Section title="Google tools (SEO & visitor stats)">
        <div>
          <TextField
            label="Google Search Console code"
            name="gscVerification"
            defaultValue={initial.gscVerification}
            placeholder="Paste the verification code"
          />
          <p className="mt-1.5 text-xs text-ink-900/70">
            In Search Console choose &ldquo;HTML tag&rdquo; and paste the code (or the whole tag)
            here. Then submit your sitemap: /sitemap.xml
          </p>
        </div>
        <div>
          <TextField
            label="Google Analytics ID"
            name="gaMeasurementId"
            defaultValue={initial.gaMeasurementId}
            placeholder="G-XXXXXXXXXX"
          />
          <p className="mt-1.5 text-xs text-ink-900/70">
            Leave blank to turn visitor tracking off. Your Privacy Policy already mentions Google
            Analytics.
          </p>
        </div>
      </Section>

      {state && (
        <p
          role="status"
          className={
            state.ok
              ? "flex items-center gap-2 text-sm font-medium text-green-700"
              : "text-sm text-red-600"
          }
        >
          {state.ok && <CheckCircle2 size={16} />}
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-full bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
      >
        {isPending ? "Saving..." : "Save Settings"}
      </button>
    </form>
  );
}
