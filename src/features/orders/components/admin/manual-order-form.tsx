'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Control,
  FieldPath,
  useFieldArray,
  useForm,
  useWatch,
} from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { PlusIcon, Trash2Icon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { formatCurrency } from '@/lib/utils';
import { manualOrderSchema } from '@/features/orders/schemas';
import {
  manualOrderDefaultValues,
  manualOrderItemDefaultValues,
} from '@/features/orders/defaults';
import { createManualOrderAction } from '@/features/orders/actions';
import { manualOrderTotals } from '@/features/orders/totals';
import {
  DELIVERY_METHOD_LABELS,
  DELIVERY_METHODS,
  FULFILMENT_STAGE_LABELS,
  FULFILMENT_STAGES,
  MANUAL_ORDER_SOURCES,
  ORDER_SOURCE_LABELS,
} from '@/features/orders/channels';
import {
  PAYMENT_METHODS,
  paymentMethodLabel,
} from '@/features/checkout/payment-methods';
import type { ManualOrderInput, ProductOption } from '@/features/orders/types';
import type { CampaignOption } from '@/features/campaigns/types';
import CampaignSelect from '@/features/campaigns/components/admin/campaign-select';

type Option = { value: string; label: string };

const SelectField = ({
  control,
  name,
  label,
  options,
  placeholder,
}: {
  control: Control<ManualOrderInput>;
  name: FieldPath<ManualOrderInput>;
  label: string;
  options: Option[];
  placeholder?: string;
}) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <Select
          onValueChange={field.onChange}
          value={field.value ? String(field.value) : null}
          items={options}
        >
          <FormControl>
            <SelectTrigger>
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FormMessage />
      </FormItem>
    )}
  />
);

const TextField = ({
  control,
  name,
  label,
  type = 'text',
  placeholder,
  description,
  suggestions,
}: {
  control: Control<ManualOrderInput>;
  name: FieldPath<ManualOrderInput>;
  label: string;
  type?: string;
  placeholder?: string;
  description?: string;
  // Offered in a dropdown while typing; anything else can still be typed
  suggestions?: string[];
}) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <FormControl>
          <Input
            type={type}
            placeholder={placeholder}
            list={suggestions?.length ? `${name}-suggestions` : undefined}
            autoComplete={suggestions?.length ? 'off' : undefined}
            {...field}
            value={String(field.value ?? '')}
          />
        </FormControl>
        {suggestions && suggestions.length > 0 && (
          <datalist id={`${name}-suggestions`}>
            {suggestions.map((option) => (
              <option key={option} value={option} />
            ))}
          </datalist>
        )}
        {description && <FormDescription>{description}</FormDescription>}
        <FormMessage />
      </FormItem>
    )}
  />
);

// Enter an order a customer placed on WhatsApp, Instagram, Messenger or in
// person: who, what (with size and colour), delivery, and what they've paid
const ManualOrderForm = ({
  products,
  campaigns,
  today,
}: {
  products: ProductOption[];
  campaigns: CampaignOption[];
  today: string;
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const form = useForm<ManualOrderInput>({
    resolver: zodResolver(manualOrderSchema),
    defaultValues: { ...manualOrderDefaultValues, orderDate: today },
  });
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'items',
  });

  const [items, deliveryCharge, advancePaid, markPaid] = useWatch({
    control: form.control,
    name: ['items', 'deliveryCharge', 'advancePaid', 'markPaid'],
  });
  const totals = manualOrderTotals(items, deliveryCharge);
  const balance = markPaid
    ? 0
    : Math.max(0, totals.totalPrice - (Number(advancePaid) || 0));

  const productById = new Map(products.map((p) => [p.id, p]));

  const onSubmit = (values: ManualOrderInput) =>
    startTransition(async () => {
      const res = await createManualOrderAction(values);
      toast({
        variant: res.success ? 'default' : 'destructive',
        description: res.message,
      });
      if (res.success && res.orderId)
        router.push(`/admin/orders/${res.orderId}`);
    });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
        <Card>
          <CardHeader>
            <CardTitle>Customer</CardTitle>
          </CardHeader>
          <CardContent className='grid gap-4 md:grid-cols-2'>
            <SelectField
              control={form.control}
              name='source'
              label='Ordered on'
              options={MANUAL_ORDER_SOURCES.map((s) => ({
                value: s,
                label: ORDER_SOURCE_LABELS[s],
              }))}
            />
            <TextField
              control={form.control}
              name='orderDate'
              label='Order date'
              type='date'
            />
            <TextField
              control={form.control}
              name='customerName'
              label='Name'
            />
            <TextField
              control={form.control}
              name='phone'
              label='Mobile number'
              type='tel'
              placeholder='077 123 4567'
              description='Links the order to their account if they have one'
            />
            <TextField
              control={form.control}
              name='streetAddress'
              label='Address'
            />
            <TextField control={form.control} name='city' label='City' />
            {campaigns.length > 0 && (
              <FormField
                control={form.control}
                name='campaignId'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Came from ad campaign</FormLabel>
                    <FormControl>
                      <CampaignSelect
                        campaigns={campaigns}
                        value={field.value}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormDescription>
                      Counts towards the campaign&apos;s orders and ROAS
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0'>
            <CardTitle>Items</CardTitle>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={() => append(manualOrderItemDefaultValues)}
            >
              <PlusIcon className='size-4' aria-hidden='true' /> Add item
            </Button>
          </CardHeader>
          <CardContent className='space-y-4'>
            {fields.map((line, index) => {
              // The sizes and colours the product offers in the store, as
              // suggestions (a social order may still note something custom)
              const chosen = productById.get(items?.[index]?.productId ?? '');
              return (
                <fieldset
                  key={line.id}
                  className='grid gap-3 rounded-lg border p-3 md:grid-cols-[2fr_1fr_1fr_5rem_8rem_auto]'
                >
                  <legend className='sr-only'>Item {index + 1}</legend>
                  <FormField
                    control={form.control}
                    name={`items.${index}.productId`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Product</FormLabel>
                        <Select
                          value={field.value || null}
                          items={products.map((product) => ({
                            value: product.id,
                            label: product.name,
                          }))}
                          onValueChange={(id) => {
                            if (!id) return;
                            field.onChange(id);
                            // Start from the list price; the agreed price can differ
                            const product = productById.get(id);
                            if (product) {
                              form.setValue(
                                `items.${index}.price`,
                                product.price,
                                {
                                  shouldValidate: true,
                                }
                              );
                            }
                          }}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Choose a product' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {products.map((product) => (
                              <SelectItem key={product.id} value={product.id}>
                                {product.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <TextField
                    control={form.control}
                    name={`items.${index}.size`}
                    label='Size'
                    placeholder={
                      chosen?.sizes.length
                        ? chosen.sizes.slice(0, 3).join(', ')
                        : '8 inch'
                    }
                    suggestions={chosen?.sizes}
                  />
                  <TextField
                    control={form.control}
                    name={`items.${index}.color`}
                    label='Colour'
                    placeholder={
                      chosen?.colors.length
                        ? chosen.colors.slice(0, 3).join(', ')
                        : 'Pink and grey'
                    }
                    suggestions={chosen?.colors}
                  />
                  <TextField
                    control={form.control}
                    name={`items.${index}.qty`}
                    label='Qty'
                    type='number'
                  />
                  <TextField
                    control={form.control}
                    name={`items.${index}.price`}
                    label='Unit price'
                    type='number'
                  />
                  <div className='flex items-end'>
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon'
                      disabled={fields.length === 1}
                      onClick={() => remove(index)}
                      aria-label={`Remove item ${index + 1}`}
                    >
                      <Trash2Icon className='size-4' aria-hidden='true' />
                    </Button>
                  </div>
                </fieldset>
              );
            })}
            {form.formState.errors.items?.root && (
              <p className='text-sm text-destructive'>
                {form.formState.errors.items.root.message}
              </p>
            )}
          </CardContent>
        </Card>

        <div className='grid gap-6 lg:grid-cols-2'>
          <Card>
            <CardHeader>
              <CardTitle>Delivery</CardTitle>
            </CardHeader>
            <CardContent className='grid gap-4'>
              <SelectField
                control={form.control}
                name='deliveryMethod'
                label='Delivery'
                options={DELIVERY_METHODS.map((m) => ({
                  value: m,
                  label: DELIVERY_METHOD_LABELS[m],
                }))}
              />
              <TextField
                control={form.control}
                name='deliveryCharge'
                label='Delivery charge'
                type='number'
              />
              <SelectField
                control={form.control}
                name='fulfilment'
                label='Stage'
                options={FULFILMENT_STAGES.map((s) => ({
                  value: s,
                  label: FULFILMENT_STAGE_LABELS[s],
                }))}
              />
              <FormField
                control={form.control}
                name='notes'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes</FormLabel>
                    <FormControl>
                      <Textarea rows={3} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment</CardTitle>
            </CardHeader>
            <CardContent className='grid gap-4'>
              <SelectField
                control={form.control}
                name='paymentMethod'
                label='Payment method'
                options={PAYMENT_METHODS.map((m) => ({
                  value: m,
                  label: paymentMethodLabel(m),
                }))}
              />
              <TextField
                control={form.control}
                name='advancePaid'
                label='Advance received'
                type='number'
                description='Money already received, if the order is not fully paid'
              />
              {(['markPaid', 'markDelivered'] as const).map((name) => (
                <FormField
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field }) => (
                    <FormItem className='flex items-start gap-3 space-y-0'>
                      <FormControl>
                        <Checkbox
                          checked={Boolean(field.value)}
                          onCheckedChange={(v) => field.onChange(v === true)}
                        />
                      </FormControl>
                      <div className='space-y-1'>
                        <FormLabel>
                          {name === 'markPaid'
                            ? 'Fully paid already'
                            : 'Delivered already'}
                        </FormLabel>
                        <FormDescription>
                          {name === 'markPaid'
                            ? 'Records the payment and takes the stock'
                            : 'For an order entered after it was delivered'}
                        </FormDescription>
                        <FormMessage />
                      </div>
                    </FormItem>
                  )}
                />
              ))}

              <dl className='grid grid-cols-2 gap-y-1 border-t pt-4 text-sm'>
                <dt className='text-muted-foreground'>Items</dt>
                <dd className='text-right'>
                  {formatCurrency(totals.itemsPrice)}
                </dd>
                <dt className='text-muted-foreground'>Delivery</dt>
                <dd className='text-right'>
                  {formatCurrency(totals.shippingPrice)}
                </dd>
                <dt className='font-semibold'>Total</dt>
                <dd className='text-right font-semibold'>
                  {formatCurrency(totals.totalPrice)}
                </dd>
                <dt className='text-muted-foreground'>Balance to collect</dt>
                <dd className='text-right'>{formatCurrency(balance)}</dd>
              </dl>
            </CardContent>
          </Card>
        </div>

        <Button type='submit' disabled={isPending} className='w-full md:w-auto'>
          {isPending ? 'Saving...' : 'Save order'}
        </Button>
      </form>
    </Form>
  );
};

export default ManualOrderForm;
