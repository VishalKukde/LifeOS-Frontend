'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ErrorState } from '@/components/common/empty-state';
import { FormField } from '@/components/common/form-field';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ApiError } from '@/lib/api';
import { formatMoney } from '@/lib/format';
import { minorToPriceInput, parsePriceToMinor } from '@/lib/price';
import { adminApi, type AdminModule } from './admin.api';
import { PageTitle, Pill, Row, Rows, Skeleton } from './admin-ui';

const message = (e: unknown) => (e instanceof ApiError || e instanceof Error ? e.message : 'Something went wrong.');

export function ModulesView() {
  const query = useQuery({ queryKey: ['admin', 'modules'], queryFn: adminApi.modules });
  const [editing, setEditing] = useState<AdminModule | 'new' | null>(null);

  return (
    <div className="space-y-5">
      <PageTitle
        title="Modules and pricing"
        subtitle="Prices are stored in paise and apply to new orders only."
        action={<Button onClick={() => setEditing('new')}>New module</Button>}
      />
      {query.isLoading && <Skeleton />}
      {query.error && <ErrorState message={message(query.error)} onRetry={() => void query.refetch()} />}
      {query.data && (
        <Rows>
          {query.data.map((m) => (
            <Row key={m.id}>
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  {m.name}
                  {m.includedByDefault && <Pill tone="info">included</Pill>}
                  <Pill tone={m.isPublished ? 'good' : 'neutral'}>{m.isPublished ? 'published' : 'hidden'}</Pill>
                  <Pill tone={m.isPurchasable ? 'good' : 'neutral'}>{m.isPurchasable ? 'for sale' : 'not for sale'}</Pill>
                </p>
                <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                  {m.slug} · {m.priceMinor === null ? 'No price set' : formatMoney(m.priceMinor, m.currency)} ·{' '}
                  {m.billingType === 'one_time' ? 'one-time' : `per ${m.billingInterval}`}
                </p>
              </div>
              <Button variant="outline" onClick={() => setEditing(m)}>Edit</Button>
            </Row>
          ))}
        </Rows>
      )}
      {editing && <ModuleDialog module={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function ModuleDialog({ module: mod, onClose }: { module: AdminModule | null; onClose: () => void }) {
  const qc = useQueryClient();
  const [slug, setSlug] = useState('');
  const [name, setName] = useState(mod?.name ?? '');
  const [description, setDescription] = useState(mod?.description ?? '');
  const [price, setPrice] = useState(minorToPriceInput(mod?.priceMinor ?? null));
  const [billingType, setBillingType] = useState<AdminModule['billingType']>(mod?.billingType ?? 'one_time');
  const [interval, setInterval] = useState<'month' | 'year'>(mod?.billingInterval ?? 'month');
  const [published, setPublished] = useState(mod?.isPublished ?? false);
  const [purchasable, setPurchasable] = useState(mod?.isPurchasable ?? false);
  const [error, setError] = useState<string>();
  const locked = mod?.includedByDefault ?? false;

  const m = useMutation({
    mutationFn: (priceMinor: number | null) => {
      const common = {
        name,
        description,
        billingType,
        billingInterval: billingType === 'subscription' ? interval : null,
        isPublished: published,
        isPurchasable: purchasable,
        priceMinor,
      };
      return mod ? adminApi.updateModule(mod.id, common) : adminApi.createModule({ slug, ...common });
    },
    onSuccess: () => {
      toast.success(mod ? 'Module updated.' : 'Module created.');
      void qc.invalidateQueries({ queryKey: ['admin'] });
      void qc.invalidateQueries({ queryKey: ['modules'] });
      onClose();
    },
    onError: (e) => toast.error(message(e)),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const priceMinor = price.trim() === '' ? null : parsePriceToMinor(price);
    if (price.trim() !== '' && priceMinor === null) return setError('Enter a price like 499 or 499.50.');
    if (purchasable && priceMinor === null) return setError('Set a price before putting a module on sale.');
    setError(undefined);
    m.mutate(priceMinor);
  };

  return (
    <Dialog open onClose={onClose} title={mod ? `Edit ${mod.name}` : 'New module'} description="A price change affects new orders only. Paid orders keep the price they were bought at.">
      <form className="space-y-4" onSubmit={submit} noValidate>
        {!mod && (
          <FormField id="m-slug" label="Slug" hint="Lowercase letters, digits and hyphens. Cannot be changed later.">
            {(p) => <Input {...p} value={slug} onChange={(e) => setSlug(e.target.value)} required />}
          </FormField>
        )}
        <FormField id="m-name" label="Name">
          {(p) => <Input {...p} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required />}
        </FormField>
        <FormField id="m-desc" label="Description">
          {(p) => <Textarea {...p} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} required />}
        </FormField>
        <FormField id="m-price" label="Price (INR)" error={error} hint="Leave blank for no price.">
          {(p) => <Input {...p} inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} disabled={locked} placeholder="499.00" />}
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="m-billing" label="Billing type" hint={billingType === 'subscription' ? 'Recurring billing is not available yet; checkout refuses it.' : undefined}>
            {(p) => (
              <Select {...p} value={billingType} onChange={(e) => setBillingType(e.target.value as AdminModule['billingType'])}>
                <option value="one_time">One-time</option>
                <option value="subscription">Subscription</option>
              </Select>
            )}
          </FormField>
          {billingType === 'subscription' && (
            <FormField id="m-interval" label="Interval">
              {(p) => (
                <Select {...p} value={interval} onChange={(e) => setInterval(e.target.value as 'month' | 'year')}>
                  <option value="month">Monthly</option>
                  <option value="year">Yearly</option>
                </Select>
              )}
            </FormField>
          )}
        </div>
        <label className="flex min-h-10 items-center gap-2 text-sm">
          <input type="checkbox" className="size-4" checked={published} disabled={locked} onChange={(e) => setPublished(e.target.checked)} />
          Published in the catalogue
        </label>
        <label className="flex min-h-10 items-center gap-2 text-sm">
          <input type="checkbox" className="size-4" checked={purchasable} disabled={locked} onChange={(e) => setPurchasable(e.target.checked)} />
          Available to purchase
        </label>
        {locked && <p className="text-sm text-neutral-500 dark:text-neutral-400">This module is included for every user, so its price and visibility are locked.</p>}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={m.isPending}>{mod ? 'Save changes' : 'Create module'}</Button>
        </div>
      </form>
    </Dialog>
  );
}
