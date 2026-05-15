"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

export function AdminProductForm() {
  const [message, setMessage] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categorySlug: String(form.get("categorySlug")),
        type: String(form.get("type")),
        sku: String(form.get("sku")),
        barcode: String(form.get("barcode")),
        retailPriceCents: Math.round(Number(form.get("priceEur")) * 100),
        stockQuantity: Number(form.get("stockQuantity")),
        enName: String(form.get("enName")),
        enSlug: String(form.get("enSlug")),
        enDescription: String(form.get("enDescription")),
        bgName: String(form.get("bgName")),
        bgSlug: String(form.get("bgSlug")),
        bgDescription: String(form.get("bgDescription")),
        dosageInfo: String(form.get("dosageInfo")),
        usageInfo: String(form.get("usageInfo")),
        ingredients: String(form.get("ingredients")),
        keyBenefits: String(form.get("keyBenefits"))
          .split("|")
          .map((benefit) => benefit.trim())
          .filter(Boolean),
        imageStoragePath: String(form.get("imageStoragePath") || ""),
        enMetaTitle: String(form.get("enMetaTitle") || ""),
        enMetaDescription: String(form.get("enMetaDescription") || ""),
        bgMetaTitle: String(form.get("bgMetaTitle") || ""),
        bgMetaDescription: String(form.get("bgMetaDescription") || ""),
      }),
    });
    const result = (await response.json()) as { error?: string };
    setMessage(response.ok ? "Product created. Check /en/products." : result.error ?? "Could not create product.");
  }

  return (
    <form className="grid gap-4 rounded-lg border border-stone-200 bg-white p-6" onSubmit={submit}>
      <div className="grid gap-4 md:grid-cols-3">
        <Input name="sku" label="SKU" placeholder="MK-VIT-D3K2-030ML-EU" />
        <Input name="barcode" label="Barcode" placeholder="3800000000011" />
        <Input name="priceEur" label="Price EUR" type="number" step="0.01" />
        <Input name="categorySlug" label="Category slug" placeholder="vitamins" />
        <label>
          <span className="text-sm font-semibold text-stone-700">Type</span>
          <select className="mt-2 h-10 w-full rounded-md border border-stone-300 px-3" name="type" required>
            <option value="liquid">Liquid</option>
            <option value="powder">Powder</option>
            <option value="capsule">Capsule</option>
            <option value="bundle">Bundle</option>
          </select>
        </label>
        <Input name="stockQuantity" label="Stock" type="number" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Input name="enName" label="EN name" />
        <Input name="bgName" label="BG name" />
        <Input name="enSlug" label="EN slug" />
        <Input name="bgSlug" label="BG slug" />
        <Textarea name="enDescription" label="EN description" />
        <Textarea name="bgDescription" label="BG description" />
        <Input name="enMetaTitle" label="EN SEO title" />
        <Input name="bgMetaTitle" label="BG SEO title" />
        <Textarea name="enMetaDescription" label="EN SEO description" />
        <Textarea name="bgMetaDescription" label="BG SEO description" />
      </div>
      <Textarea name="dosageInfo" label="Dosage" />
      <Textarea name="usageInfo" label="Usage" />
      <Textarea name="ingredients" label="Ingredients" />
      <Textarea name="keyBenefits" label="Key benefits, separated with |" />
      <Input name="imageStoragePath" label="Image path" placeholder="/products/product-name.jpg" required={false} />
      <Button className="w-fit" type="submit">Create product</Button>
      {message && <p className="text-sm text-stone-600">{message}</p>}
    </form>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const { label, ...inputProps } = props;
  return (
    <label>
      <span className="text-sm font-semibold text-stone-700">{label}</span>
      <input className="mt-2 h-10 w-full rounded-md border border-stone-300 px-3" required {...inputProps} />
    </label>
  );
}

function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  const { label, ...textareaProps } = props;
  return (
    <label>
      <span className="text-sm font-semibold text-stone-700">{label}</span>
      <textarea className="mt-2 min-h-24 w-full rounded-md border border-stone-300 p-3" required {...textareaProps} />
    </label>
  );
}
