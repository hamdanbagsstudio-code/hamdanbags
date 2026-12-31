import {
  deletePromo,
  saveAbout,
  saveHome,
  savePolicy,
  savePromo,
  saveSettings,
} from "@/app/admin/actions";
import ActionForm from "@/components/admin/ActionForm";
import {
  Checkbox,
  Select,
  TextArea,
  TextInput,
} from "@/components/admin/fields";
import PhotoPicker from "@/components/admin/PhotoPicker";
import { db } from "@/lib/db";
import { formatDate, formatINR } from "@/lib/format";
import { requireAdmin } from "@/lib/session";
import type { AboutContent, Block, HomeContent, Policy } from "@/lib/types";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <details className="border-t border-brand-200">
      <summary className="py-4 font-display text-xl font-medium">
        {title}
      </summary>
      <div className="pb-10 space-y-8">{children}</div>
    </details>
  );
}

function BlockFields({
  name,
  title,
  block,
  children,
}: {
  name: string;
  title: string;
  block: Block;
  children?: React.ReactNode;
}) {
  return (
    <fieldset className="space-y-5">
      <legend className="title-md font-display mb-3">{title}</legend>
      <TextInput
        name={`${name}.title`}
        label="Heading"
        defaultValue={block.title}
        maxLength={120}
        required
      />
      <TextArea
        name={`${name}.text`}
        label="Text"
        defaultValue={block.text}
        maxLength={2000}
        required
      />
      {children}
      <PhotoPicker
        name={`${name}.image`}
        label="Photo"
        initial={[block.image]}
      />
      <TextInput
        name={`${name}.alt`}
        label="What the photo shows"
        hint="Read aloud to people who can't see it"
        defaultValue={block.alt}
        maxLength={200}
      />
    </fieldset>
  );
}

function WordFields({
  name,
  title,
  words,
}: {
  name: string;
  title: string;
  words: { title: string; text: string };
}) {
  return (
    <fieldset className="space-y-5">
      <legend className="title-md font-display mb-3">{title}</legend>
      <TextInput
        name={`${name}.title`}
        label="Heading"
        defaultValue={words.title}
        maxLength={120}
        required
      />
      <TextArea
        name={`${name}.text`}
        label="Text"
        hint="Leave an empty line between paragraphs"
        defaultValue={words.text}
        maxLength={3000}
        rows={8}
        required
      />
    </fieldset>
  );
}

export default async function SettingsPage() {
  await requireAdmin();
  const sql = db();
  const [[s], promos, content, policies, categories] = await sql.transaction(
    [
      sql`select * from settings`,
      sql`select code, percent, min_order, ends_at, active, show_banner from promos order by code`,
      sql`select key, data from content`,
      sql`select slug, title, intro, draft, sections from policies order by position, slug`,
      sql`select slug, name from categories order by position, id`,
    ],
    { readOnly: true },
  );
  const home = content.find((c) => c.key === "home")?.data as HomeContent;
  const about = content.find((c) => c.key === "about")?.data as AboutContent;
  const categorySelect = (name: string, value: string) => (
    <Select name={name} label="Button goes to" defaultValue={value}>
      <option value="">All bags</option>
      {categories.map((c) => (
        <option key={c.slug} value={c.slug}>
          {c.name}
        </option>
      ))}
    </Select>
  );

  return (
    <div className="max-w-3xl">
      <h1 className="title-lg mb-6">Settings</h1>

      <Section title="Store details and shipping">
        <ActionForm action={saveSettings} button="Save">
          <div className="grid sm:grid-cols-2 gap-5">
            <TextInput
              name="name"
              label="Store name"
              defaultValue={s.name}
              maxLength={80}
              required
            />
            <TextInput
              name="tagline"
              label="Tagline"
              defaultValue={s.tagline}
              maxLength={120}
            />
            <TextInput
              name="email"
              label="Customer email"
              type="email"
              defaultValue={s.email}
              maxLength={200}
              required
            />
            <TextInput
              name="phone"
              label="Phone and WhatsApp"
              hint="Start with the country code, +91"
              defaultValue={s.phone}
              maxLength={20}
            />
            <TextInput
              name="hours"
              label="Opening hours"
              defaultValue={s.hours}
              maxLength={120}
            />
            <TextInput
              name="instagram"
              label="Instagram link"
              defaultValue={s.instagram}
              maxLength={200}
            />
            <TextInput
              name="facebook"
              label="Facebook link"
              defaultValue={s.facebook}
              maxLength={200}
            />
            <TextArea
              name="address"
              label="Address"
              defaultValue={s.address}
              maxLength={400}
              rows={3}
              className="sm:col-span-2"
            />
            <TextInput
              name="shippingFee"
              label="Shipping charge (₹)"
              type="number"
              min={0}
              step={1}
              defaultValue={s.shipping_fee}
              required
            />
            <TextInput
              name="freeShippingFrom"
              label="Free shipping from (₹)"
              type="number"
              min={1}
              step={1}
              defaultValue={s.free_shipping_from ?? ""}
              placeholder="Empty for no free shipping"
            />
          </div>
          <PhotoPicker
            name="shareImage"
            label="Picture for shared links"
            initial={s.share_image ? [s.share_image] : []}
          />
        </ActionForm>
      </Section>

      <Section title="Discount codes">
        {promos.map((p) => (
          <div
            key={p.code}
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <p>
              <strong>{p.code}</strong>: {p.percent}% off
              {p.min_order > 0 && ` from ${formatINR(p.min_order)}`}
              {p.ends_at && `, until ${formatDate(p.ends_at)}`}
              {!p.active && ", switched off"}
              {p.show_banner && ", shown at the top of the site"}
            </p>
            <ActionForm
              action={deletePromo}
              button="Delete"
              buttonClass="link py-2"
              confirm={`Delete ${p.code}?`}
            >
              <input type="hidden" name="code" value={p.code} />
            </ActionForm>
          </div>
        ))}
        <ActionForm action={savePromo} button="Save code" resetOnSave>
          <p className="text-ink-soft">
            To change a code, enter it again with the new details.
          </p>
          <div className="grid sm:grid-cols-2 gap-5">
            <TextInput
              name="code"
              label="Code"
              maxLength={40}
              autoCapitalize="characters"
              required
            />
            <TextInput
              name="percent"
              label="Percent off"
              type="number"
              min={1}
              max={90}
              step={1}
              required
            />
            <TextInput
              name="minOrder"
              label="Minimum order (₹)"
              type="number"
              min={0}
              step={1}
              defaultValue={0}
              required
            />
            <TextInput name="endsOn" label="Last day (optional)" type="date" />
          </div>
          <Checkbox name="active" label="Customers can use it" defaultChecked />
          <Checkbox name="showBanner" label="Show it at the top of the site" />
        </ActionForm>
      </Section>

      <Section title="Homepage">
        <ActionForm
          action={saveHome}
          button="Save homepage"
          className="space-y-10"
        >
          <BlockFields name="hero" title="Main banner" block={home.hero}>
            <TextInput
              name="hero.welcome"
              label="Line above the heading"
              defaultValue={home.hero.welcome}
              maxLength={80}
            />
            <TextInput
              name="hero.countries"
              label="Line below the heading"
              defaultValue={home.hero.countries}
              maxLength={120}
            />
          </BlockFields>
          <BlockFields
            name="feature"
            title="Middle feature"
            block={home.feature}
          >
            {categorySelect("feature.category", home.feature.category)}
          </BlockFields>
          <BlockFields name="story" title="Brand story" block={home.story} />
        </ActionForm>
      </Section>

      <Section title="About page">
        <ActionForm
          action={saveAbout}
          button="Save About page"
          className="space-y-10"
        >
          <TextInput
            name="intro"
            label="Introduction"
            defaultValue={about.intro}
            maxLength={300}
            required
          />
          <BlockFields name="story" title="Your story" block={about.story} />
          <WordFields
            name="founder"
            title="How it began"
            words={about.founder}
          />
          <fieldset className="space-y-5">
            <legend className="title-md font-display mb-3">
              Why choose us
            </legend>
            <TextInput
              name="reasons.title"
              label="Heading"
              defaultValue={about.reasons.title}
              maxLength={120}
              required
            />
            <TextArea
              name="reasons.items"
              label="Reasons"
              hint="One on each line"
              defaultValue={about.reasons.items.join("\n")}
              rows={7}
              maxLength={2000}
              required
            />
          </fieldset>
          <WordFields
            name="promise"
            title="Our promise"
            words={about.promise}
          />
          {about.care.map((c, i) => (
            <fieldset key={i} className="space-y-5">
              <legend className="title-md font-display mb-3">
                Looking after your bag, {i + 1} of 4
              </legend>
              <TextInput
                name={`care${i}.title`}
                label="Heading"
                defaultValue={c.title}
                maxLength={80}
                required
              />
              <TextArea
                name={`care${i}.text`}
                label="Text"
                defaultValue={c.text}
                maxLength={500}
                rows={3}
                required
              />
            </fieldset>
          ))}
        </ActionForm>
      </Section>

      {(policies as Policy[]).map((p) => (
        <Section key={p.slug} title={`${p.title} policy`}>
          <ActionForm action={savePolicy} button="Save policy">
            <input type="hidden" name="slug" value={p.slug} />
            <TextInput
              name="title"
              label="Title"
              defaultValue={p.title}
              maxLength={80}
              required
            />
            <TextInput
              name="intro"
              label="Introduction"
              defaultValue={p.intro}
              maxLength={300}
            />
            <TextArea
              name="body"
              label="Wording"
              hint="Start each section with # and its heading. {email} and {shipping_charges} fill in by themselves."
              defaultValue={p.sections
                .map((x) => `# ${x.heading}\n${x.text}`)
                .join("\n\n")}
              rows={16}
              maxLength={20000}
              required
            />
            <Checkbox
              name="draft"
              label="Show the “draft wording” note"
              defaultChecked={p.draft}
            />
          </ActionForm>
        </Section>
      ))}
    </div>
  );
}
