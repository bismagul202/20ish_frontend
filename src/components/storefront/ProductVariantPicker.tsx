import type { ProductOptionStyle, StoreVariant } from "@/features/storefront/data";
import { StorefrontText } from "@/features/storefront/StorefrontCopy";

type Axis = "design" | "color" | "size";

const axes: Partial<Record<ProductOptionStyle, Axis[]>> = {
  design: ["design"],
  colour: ["color"],
  colour_size: ["color", "size"],
  design_colour: ["design", "color"],
};

const labels: Record<Axis, string> = { design: "Design", color: "Colour", size: "Size" };

export function ProductVariantPicker({ variants, style, selected, onSelect }: {
  variants: StoreVariant[];
  style?: ProductOptionStyle | null;
  selected: StoreVariant;
  onSelect: (id: number) => void;
}) {
  if (style === "simple" && variants.length === 1) return null;
  const fields = (style && axes[style]) || [];
  const values = variants.map((variant) => fields.map((field) => variant.options?.[field]));
  const structured = fields.length && values.every((row) => row.every(Boolean))
    && new Set(values.map((row) => JSON.stringify(row))).size === variants.length;

  if (!structured) {
    return (
      <label className="cms-variant-select">
        <StorefrontText id="product.option" fallback="Option" />
        <select value={selected.id} onChange={(event) => onSelect(Number(event.target.value))}>
          {variants.map((variant) => <option key={variant.id} value={variant.id} disabled={variant.inStock === false}>{variant.name}</option>)}
        </select>
      </label>
    );
  }

  function selectValue(candidates: StoreVariant[], value: string, axis: Axis) {
    const matching = candidates.filter((variant) => variant.options?.[axis] === value && variant.inStock !== false);
    const otherAxes = fields.filter((field) => field !== axis);
    const next = matching.find((variant) => otherAxes.every((field) => variant.options?.[field] === selected.options?.[field])) ?? matching[0];
    if (next) onSelect(next.id);
  }

  return (
    <div className="product-variant-picker">
      {fields.map((axis, index) => {
        const previous = fields.slice(0, index);
        const candidates = variants.filter((variant) => previous.every((field) => variant.options?.[field] === selected.options?.[field]));
        const selectedValue = selected.options?.[axis];
        const options = [...new Set(candidates.flatMap((variant) => variant.options?.[axis] ?? []))];
        if (axis === "color") {
          return (
            <fieldset className="product-colour-options" key={axis}>
              <legend><StorefrontText id="product.option-color" fallback="Colour" /></legend>
              <div className="product-colour-buttons">
                {options.map((value) => {
                  const matches = candidates.filter((variant) => variant.options?.color === value);
                  const hex = matches[0]?.options?.color_hex;
                  return (
                    <button type="button" key={value} aria-pressed={value === selectedValue}
                      disabled={matches.every((variant) => variant.inStock === false)} onClick={() => selectValue(candidates, value, axis)}>
                      {hex && /^#[0-9a-f]{6}$/i.test(hex) && <span className="product-colour-swatch" aria-hidden="true" style={{ backgroundColor: hex }} />}
                      {value}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          );
        }
        return (
          <label className="cms-variant-select" key={axis}>
            <StorefrontText id={"product.option-" + axis} fallback={labels[axis]} />
            <select value={selectedValue} onChange={(event) => selectValue(candidates, event.target.value, axis)}>
              {options.map((value) => <option value={value} key={value} disabled={!candidates.some((variant) => variant.options?.[axis] === value && variant.inStock !== false)}>{value}</option>)}
            </select>
          </label>
        );
      })}
    </div>
  );
}
