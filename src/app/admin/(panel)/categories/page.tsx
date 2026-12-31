import { deleteCategory, saveCategory } from "@/app/admin/actions";
import ActionForm from "@/components/admin/ActionForm";
import { TextInput } from "@/components/admin/fields";
import PhotoPicker from "@/components/admin/PhotoPicker";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

function CategoryForm({ category }: { category?: Record<string, any> }) {
  return (
    <ActionForm
      action={saveCategory}
      button={category ? "Save changes" : "Add category"}
    >
      <input type="hidden" name="id" value={category?.id ?? ""} />
      <div className="grid sm:grid-cols-2 gap-5">
        <TextInput
          name="name"
          label="Name"
          defaultValue={category?.name}
          maxLength={60}
          required
        />
        <TextInput
          name="position"
          label="Place in the menu"
          type="number"
          min={0}
          max={9999}
          defaultValue={category?.position ?? 0}
          required
        />
        <TextInput
          name="blurb"
          label="Short description"
          defaultValue={category?.blurb}
          maxLength={200}
          className="sm:col-span-2"
        />
      </div>
      <PhotoPicker
        name="image"
        label="Photo"
        initial={category?.image ? [category.image] : []}
      />
    </ActionForm>
  );
}

export default async function CategoriesPage() {
  await requireAdmin();
  const sql = db();
  const categories = await sql`
    select c.id, c.name, c.blurb, c.image, c.position,
           (select count(*) from products where category_id = c.id)::int as bags
    from categories c order by c.position, c.id`;
  return (
    <div className="max-w-3xl">
      <h1 className="title-lg mb-6">Categories</h1>
      {categories.map((c) => (
        <details key={c.id} className="border-t border-brand-200">
          <summary className="py-4">
            <span className="font-display text-lg font-medium">{c.name}</span>
            <span className="text-ink-soft">
              {" "}
              ({c.bags} {c.bags === 1 ? "bag" : "bags"})
            </span>
          </summary>
          <div className="pb-8 space-y-5">
            <CategoryForm category={c} />
            {c.bags === 0 && (
              <ActionForm
                action={deleteCategory}
                button="Delete category"
                buttonClass="btn btn-line"
                confirm={`Delete ${c.name}? This can't be undone.`}
              >
                <input type="hidden" name="id" value={c.id} />
              </ActionForm>
            )}
          </div>
        </details>
      ))}
      <section className="mt-10 pt-8 border-t border-brand-200">
        <h2 className="title-md mb-5">Add a category</h2>
        {/* A new key after each save clears the form, photo included. */}
        <CategoryForm key={categories.length} />
      </section>
    </div>
  );
}
