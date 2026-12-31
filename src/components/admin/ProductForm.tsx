"use client";

import React, { useState } from "react";
import { saveProduct } from "@/app/admin/actions";
import ActionForm from "@/components/admin/ActionForm";
import {
  Checkbox,
  Select,
  TextArea,
  TextInput,
} from "@/components/admin/fields";
import PhotoPicker from "@/components/admin/PhotoPicker";
import { BADGES, Badge, ColorOption } from "@/lib/types";

export interface EditableProduct {
  id: number;
  /** When it was last saved, so two people can't overwrite each other. */
  version: string;
  name: string;
  subtitle: string;
  categoryId: number;
  price: number;
  originalPrice: number | null;
  badge: Badge | null;
  description: string;
  dimensions: string;
  material: string;
  images: string[];
  active: boolean;
  position: number;
  colors: ColorOption[];
}

const NEW_COLOR = { name: "", hex: "#f4c2d2", stock: 0 };

export default function ProductForm({
  product,
  categories,
}: {
  product?: EditableProduct;
  categories: { id: number; name: string }[];
}) {
  const [colors, setColors] = useState(
    (product?.colors ?? [NEW_COLOR]).map((c, key) => ({ ...c, key })),
  );
  const change = (key: number, patch: Partial<ColorOption>) =>
    setColors((prev) =>
      prev.map((c) => (c.key === key ? { ...c, ...patch } : c)),
    );

  return (
    <ActionForm
      action={saveProduct}
      button={product ? "Save changes" : "Add bag"}
      className="space-y-8 max-w-3xl"
    >
      <input type="hidden" name="id" value={product?.id ?? ""} />
      <input type="hidden" name="version" value={product?.version ?? ""} />
      <input
        type="hidden"
        name="colors"
        value={JSON.stringify(colors.map(({ key: _, ...c }) => c))}
      />

      <div className="grid sm:grid-cols-2 gap-5">
        <TextInput
          name="name"
          label="Name"
          defaultValue={product?.name}
          maxLength={120}
          required
          className="sm:col-span-2"
        />
        <TextInput
          name="subtitle"
          label="Short line"
          hint="Shown under the name of bestsellers"
          defaultValue={product?.subtitle}
          maxLength={160}
          className="sm:col-span-2"
        />
        <Select
          name="categoryId"
          label="Category"
          defaultValue={product?.categoryId ?? ""}
          required
        >
          <option value="" disabled>
            Choose a category
          </option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select name="badge" label="Label" defaultValue={product?.badge ?? ""}>
          <option value="">None</option>
          {BADGES.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </Select>
        <TextInput
          name="price"
          label="Price (₹)"
          type="number"
          min={1}
          step={1}
          defaultValue={product?.price}
          required
        />
        <TextInput
          name="originalPrice"
          label="Old price (₹)"
          type="number"
          min={1}
          step={1}
          defaultValue={product?.originalPrice ?? ""}
          placeholder="Only if on sale"
        />
      </div>

      <PhotoPicker
        name="images"
        label="Photos"
        initial={product?.images ?? []}
        multiple
      />

      <fieldset>
        <legend className="font-medium">Colours and stock</legend>
        <ul className="mt-2 space-y-3">
          {colors.map((c, i) => (
            <li key={c.key} className="flex flex-wrap items-center gap-3">
              <input
                type="color"
                value={c.hex}
                onChange={(e) => change(c.key, { hex: e.target.value })}
                aria-label={`Colour ${i + 1}`}
                className="w-12 h-12 cursor-pointer"
              />
              <input
                value={c.name}
                onChange={(e) => change(c.key, { name: e.target.value })}
                aria-label={`Name of colour ${i + 1}`}
                placeholder="Colour name"
                maxLength={60}
                required
                className="field flex-1 min-w-40"
              />
              <input
                type="number"
                min={0}
                step={1}
                value={c.stock}
                onChange={(e) =>
                  change(c.key, { stock: e.target.valueAsNumber || 0 })
                }
                aria-label={`Pieces in stock of colour ${i + 1}`}
                required
                className="field w-28!"
              />
              <span className="text-ink-soft">in stock</span>
              {colors.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setColors(colors.filter((x) => x.key !== c.key))
                  }
                  aria-label={`Remove colour ${i + 1}`}
                  className="link py-2"
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() =>
            setColors([...colors, { ...NEW_COLOR, key: Date.now() }])
          }
          className="btn btn-line mt-3"
        >
          Add colour
        </button>
      </fieldset>

      <div className="grid sm:grid-cols-2 gap-5">
        <TextArea
          name="description"
          label="Description"
          defaultValue={product?.description}
          maxLength={3000}
          rows={5}
          className="sm:col-span-2"
        />
        <TextInput
          name="dimensions"
          label="Size"
          defaultValue={product?.dimensions}
          maxLength={200}
          placeholder="34cm W × 26cm H × 14cm D"
        />
        <TextInput
          name="material"
          label="Material"
          defaultValue={product?.material}
          maxLength={200}
        />
        <TextInput
          name="position"
          label="Place in the shop"
          hint="0 comes first"
          type="number"
          min={0}
          max={9999}
          defaultValue={product?.position ?? 0}
          required
        />
      </div>
      <Checkbox
        name="active"
        label="Show in the shop"
        defaultChecked={product?.active ?? true}
      />
    </ActionForm>
  );
}
