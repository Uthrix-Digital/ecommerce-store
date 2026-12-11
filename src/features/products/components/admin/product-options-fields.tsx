'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  FieldErrors,
  useFieldArray,
  UseFormReturn,
  useWatch,
} from 'react-hook-form';
import { z } from 'zod';
import { ArrowDown, ArrowUp, Plus, Trash2, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import ImageUpload from '@/features/products/components/image-upload';
import { insertProductSchema } from '@/features/products/schemas';
import {
  MAX_COLOR_IMAGES,
  MAX_COLORS,
  MAX_OPTION_LENGTH,
  MAX_SIZES,
} from '@/features/products/options';
import { cn } from '@/lib/utils';

type ProductFormValues = z.infer<typeof insertProductSchema>;
type Form = UseFormReturn<ProductFormValues>;

// The first message under a field: its own, its list's (root), or the first
// item's
function firstError(error: unknown): string | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const e = error as { message?: unknown; root?: { message?: string } };
  if (typeof e.message === 'string' && e.message) return e.message;
  if (e.root?.message) return e.root.message;
  for (const value of Object.values(error)) {
    const found = firstError(value);
    if (found) return found;
  }
  return undefined;
}

const ErrorText = ({ error }: { error: unknown }) => {
  const message = firstError(error);
  return message ? (
    <p role='alert' className='text-sm font-medium text-destructive'>
      {message}
    </p>
  ) : null;
};

// One option group: a switch, what it does, and its editor while on. Off
// keeps what was entered (and says so), so switching back on restores it.
const OptionSection = ({
  id,
  title,
  description,
  checked,
  onCheckedChange,
  savedWhileOff,
  children,
}: {
  id: string;
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  savedWhileOff?: string | null;
  children: React.ReactNode;
}) => (
  <section className='space-y-4 rounded-lg border p-4'>
    <div className='flex items-start justify-between gap-4'>
      <div className='space-y-1'>
        <p id={`${id}-label`} className='text-sm font-semibold'>
          {title}
        </p>
        <p id={`${id}-description`} className='text-sm text-muted-foreground'>
          {description}
        </p>
        {!checked && savedWhileOff && (
          <p className='text-xs text-muted-foreground'>
            {savedWhileOff} Switch on to show again.
          </p>
        )}
      </div>
      <Switch
        checked={checked}
        onCheckedChange={onCheckedChange}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-description`}
        data-testid={id}
      />
    </div>
    {checked && children}
  </section>
);

const Thumb = ({
  src,
  alt,
  onRemove,
  removeLabel,
}: {
  src: string;
  alt: string;
  onRemove: () => void;
  removeLabel: string;
}) => (
  <div className='relative'>
    <Image
      src={src}
      alt={alt}
      width={80}
      height={80}
      className='size-16 rounded-sm object-cover'
    />
    <button
      type='button'
      aria-label={removeLabel}
      title={removeLabel}
      onClick={onRemove}
      className='absolute -top-2 -right-2 flex-center size-6 rounded-full bg-destructive text-destructive-foreground shadow hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
    >
      <X className='size-3.5' />
    </button>
  </div>
);

const ColorsEditor = ({ form }: { form: Form }) => {
  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: 'colors',
  });
  const colors = useWatch({ control: form.control, name: 'colors' }) ?? [];
  const mainImages = useWatch({ control: form.control, name: 'images' }) ?? [];
  const errors = form.formState.errors as FieldErrors<ProductFormValues>;

  const setImages = (index: number, images: string[]) =>
    form.setValue(`colors.${index}.images`, images, {
      shouldDirty: true,
      shouldValidate: true,
    });

  return (
    <div className='space-y-3'>
      {fields.map((field, index) => {
        const color = colors[index];
        const images = color?.images ?? [];
        const rowErrors = errors.colors?.[index];
        // One photo shows one colour: skip those another colour uses
        const linkable = mainImages.filter(
          (img) => !colors.some((c) => c?.images?.includes(img))
        );
        const canAdd = images.length < MAX_COLOR_IMAGES;
        return (
          <fieldset
            key={field.id}
            className='space-y-3 rounded-md border bg-muted/30 p-3'
          >
            <legend className='sr-only'>Colour {index + 1}</legend>
            <div className='flex flex-wrap items-center gap-2'>
              <input
                type='color'
                aria-label={`Swatch for colour ${index + 1}`}
                className='h-9 w-11 cursor-pointer rounded-md border bg-background p-1'
                {...form.register(`colors.${index}.hex`)}
              />
              <Input
                placeholder='Colour name, e.g. Pink'
                maxLength={MAX_OPTION_LENGTH}
                aria-label={`Name of colour ${index + 1}`}
                aria-invalid={!!rowErrors?.name}
                className='min-w-40 flex-1'
                {...form.register(`colors.${index}.name`)}
              />
              <div className='flex gap-1'>
                <Button
                  type='button'
                  variant='ghost'
                  size='icon'
                  disabled={index === 0}
                  onClick={() => move(index, index - 1)}
                  aria-label={`Move colour ${index + 1} up`}
                >
                  <ArrowUp className='size-4' />
                </Button>
                <Button
                  type='button'
                  variant='ghost'
                  size='icon'
                  disabled={index === fields.length - 1}
                  onClick={() => move(index, index + 1)}
                  aria-label={`Move colour ${index + 1} down`}
                >
                  <ArrowDown className='size-4' />
                </Button>
                <Button
                  type='button'
                  variant='ghost'
                  size='icon'
                  onClick={() => remove(index)}
                  aria-label={`Remove colour ${index + 1}`}
                >
                  <Trash2 className='size-4' />
                </Button>
              </div>
            </div>
            <div className='space-y-2'>
              <p className='text-xs text-muted-foreground'>
                Photos in this colour (up to {MAX_COLOR_IMAGES}). Picking the
                colour shows its first photo; clicking one of its photos in the
                store picks the colour.
              </p>
              <div className='flex flex-wrap items-center gap-3'>
                {images.map((image, imageIndex) => {
                  const shared = mainImages.includes(image);
                  const of = color?.name || `colour ${index + 1}`;
                  return (
                    <Thumb
                      key={image}
                      src={image}
                      alt={`${color?.name || 'Colour'} photo ${imageIndex + 1}`}
                      removeLabel={
                        shared
                          ? `Unlink photo ${imageIndex + 1} from ${of} (it stays in Images)`
                          : `Remove photo ${imageIndex + 1} of ${of}`
                      }
                      onRemove={() =>
                        setImages(
                          index,
                          images.filter((img) => img !== image)
                        )
                      }
                    />
                  );
                })}
                {canAdd && (
                  <ImageUpload
                    label='Add photo'
                    onUploaded={(url) =>
                      setImages(index, [
                        ...(form.getValues(`colors.${index}.images`) ?? []),
                        url,
                      ])
                    }
                  />
                )}
              </div>
              {canAdd && linkable.length > 0 && (
                // A photo already in Images is linked, not uploaded again:
                // one file, shown once in the store, and it picks this colour
                <div className='flex flex-wrap items-center gap-2'>
                  <span className='text-xs text-muted-foreground'>
                    Or use a photo from Images:
                  </span>
                  {linkable.map((image) => (
                    <button
                      key={image}
                      type='button'
                      aria-label={`Use image ${mainImages.indexOf(image) + 1} from Images for ${color?.name || `colour ${index + 1}`}`}
                      title='Use this photo for this colour'
                      onClick={() =>
                        setImages(index, [
                          ...(form.getValues(`colors.${index}.images`) ?? []),
                          image,
                        ])
                      }
                      className='relative rounded-sm opacity-70 ring-offset-2 transition hover:opacity-100 hover:ring-2 hover:ring-primary focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                    >
                      <Image
                        src={image}
                        alt=''
                        width={48}
                        height={48}
                        className='size-10 rounded-sm object-cover'
                      />
                      <Plus className='absolute bottom-0.5 right-0.5 size-3.5 rounded-full bg-primary p-0.5 text-primary-foreground' />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <ErrorText error={rowErrors} />
          </fieldset>
        );
      })}
      <Button
        type='button'
        variant='outline'
        size='sm'
        disabled={fields.length >= MAX_COLORS}
        onClick={() => append({ name: '', hex: '#01bbae', images: [] })}
      >
        <Plus className='size-4' /> Add colour
      </Button>
      <ErrorText
        error={
          (errors.colors as { root?: unknown; message?: string } | undefined)
            ?.root ?? (errors.colors?.message ? errors.colors : undefined)
        }
      />
    </div>
  );
};

const SizesEditor = ({ form }: { form: Form }) => {
  const [draft, setDraft] = useState('');
  const sizes = useWatch({ control: form.control, name: 'sizes' }) ?? [];
  const setSizes = (next: string[]) =>
    form.setValue('sizes', next, { shouldDirty: true, shouldValidate: true });

  // Takes one size, or several separated by commas ("S, M, L")
  const addDraft = () => {
    const existing = new Set(sizes.map((s) => s.toLowerCase()));
    const added: string[] = [];
    for (const raw of draft.split(',')) {
      const size = raw.trim().slice(0, MAX_OPTION_LENGTH);
      if (!size || existing.has(size.toLowerCase())) continue;
      existing.add(size.toLowerCase());
      added.push(size);
    }
    if (added.length > 0) setSizes([...sizes, ...added].slice(0, MAX_SIZES));
    setDraft('');
  };

  const moveSize = (from: number, to: number) => {
    const next = [...sizes];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setSizes(next);
  };

  return (
    <div className='space-y-3'>
      {sizes.length > 0 && (
        <ul className='flex flex-wrap gap-2' aria-label='Sizes, in order'>
          {sizes.map((size, index) => (
            <li
              key={size}
              className='flex items-center gap-1 rounded-full border bg-muted/40 py-1 pl-3 pr-1 text-sm'
            >
              <button
                type='button'
                className='rounded px-0.5 text-muted-foreground hover:text-foreground disabled:opacity-30'
                disabled={index === 0}
                onClick={() => moveSize(index, index - 1)}
                aria-label={`Move ${size} earlier`}
              >
                ‹
              </button>
              <span className='font-medium'>{size}</span>
              <button
                type='button'
                className='rounded px-0.5 text-muted-foreground hover:text-foreground disabled:opacity-30'
                disabled={index === sizes.length - 1}
                onClick={() => moveSize(index, index + 1)}
                aria-label={`Move ${size} later`}
              >
                ›
              </button>
              <button
                type='button'
                onClick={() => setSizes(sizes.filter((s) => s !== size))}
                aria-label={`Remove size ${size}`}
                className='flex-center size-6 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive'
              >
                <X className='size-3.5' />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className='flex max-w-md gap-2'>
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          // A typed size counts even if Add wasn't pressed before saving
          onBlur={addDraft}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addDraft();
            }
          }}
          placeholder='e.g. S, M, L or 0-3 months'
          aria-label='New size'
          disabled={sizes.length >= MAX_SIZES}
        />
        <Button
          type='button'
          variant='outline'
          onClick={addDraft}
          disabled={!draft.trim() || sizes.length >= MAX_SIZES}
        >
          <Plus className='size-4' /> Add
        </Button>
      </div>
      <p className='text-xs text-muted-foreground'>
        Shown in this order. Separate several with commas.
      </p>
      <ErrorText error={form.formState.errors.sizes} />
    </div>
  );
};

const SizeChartEditor = ({ form }: { form: Form }) => {
  const sizeChart = useWatch({ control: form.control, name: 'sizeChart' });
  const setChart = (value: string | null) =>
    form.setValue('sizeChart', value, {
      shouldDirty: true,
      shouldValidate: true,
    });

  return (
    <div className='space-y-3'>
      {sizeChart ? (
        <div className='relative w-fit'>
          <Image
            src={sizeChart}
            alt='Size chart'
            width={320}
            height={240}
            className={cn('h-auto max-h-60 w-auto rounded-md border')}
          />
          <button
            type='button'
            aria-label='Remove size chart'
            title='Remove size chart'
            onClick={() => setChart(null)}
            className='absolute -top-2 -right-2 flex-center size-6 rounded-full bg-destructive text-destructive-foreground shadow hover:opacity-90'
          >
            <X className='size-3.5' />
          </button>
        </div>
      ) : (
        <ImageUpload label='Upload size chart' onUploaded={setChart} />
      )}
      <ErrorText error={form.formState.errors.sizeChart} />
    </div>
  );
};

// Colours, sizes and size chart on the product form. Each is off unless the
// product has it: a product with all three off sells exactly as before.
const ProductOptionsFields = ({ form }: { form: Form }) => {
  const [hasColors, hasSizes, hasSizeChart, colors, sizes, sizeChart] =
    useWatch({
      control: form.control,
      name: [
        'hasColors',
        'hasSizes',
        'hasSizeChart',
        'colors',
        'sizes',
        'sizeChart',
      ],
    });

  const toggle =
    (name: 'hasColors' | 'hasSizes' | 'hasSizeChart') => (on: boolean) => {
      form.setValue(name, on, { shouldDirty: true });
      // Re-check the list the switch guards (clears or shows its error)
      const list =
        name === 'hasColors'
          ? 'colors'
          : name === 'hasSizes'
            ? 'sizes'
            : 'sizeChart';
      if (form.formState.isSubmitted) void form.trigger(list);
      else form.clearErrors(list);
    };

  const colorCount = colors?.length ?? 0;
  const sizeCount = sizes?.length ?? 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Options customers choose</CardTitle>
      </CardHeader>
      <CardContent className='space-y-4'>
        <OptionSection
          id='product-has-colors'
          title='Colours'
          description='Customers pick a colour on the product page. A colour can have its own photos: picking it switches the gallery.'
          checked={!!hasColors}
          onCheckedChange={toggle('hasColors')}
          savedWhileOff={
            colorCount > 0
              ? `${colorCount} ${colorCount === 1 ? 'colour is' : 'colours are'} saved but hidden.`
              : null
          }
        >
          <ColorsEditor form={form} />
        </OptionSection>
        <OptionSection
          id='product-has-sizes'
          title='Sizes'
          description='Customers pick a size before adding to the bag.'
          checked={!!hasSizes}
          onCheckedChange={toggle('hasSizes')}
          savedWhileOff={
            sizeCount > 0
              ? `${sizeCount} ${sizeCount === 1 ? 'size is' : 'sizes are'} saved but hidden.`
              : null
          }
        >
          <SizesEditor form={form} />
        </OptionSection>
        <OptionSection
          id='product-has-size-chart'
          title='Size chart'
          description='A "Size chart" link on the product page opens this image.'
          checked={!!hasSizeChart}
          onCheckedChange={toggle('hasSizeChart')}
          savedWhileOff={sizeChart ? 'A size chart is saved but hidden.' : null}
        >
          <SizeChartEditor form={form} />
        </OptionSection>
      </CardContent>
    </Card>
  );
};

export default ProductOptionsFields;
