'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { ErrorState } from '@/components/common/empty-state';
import { FormField } from '@/components/common/form-field';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/providers/auth-provider';
import { adminApi, type AdminRole } from './admin.api';
import { PageTitle, Pill, Row, Rows, Skeleton } from './admin-ui';
import { can, PERMISSIONS } from './permissions';

const message = (e: unknown) => (e instanceof ApiError || e instanceof Error ? e.message : 'Something went wrong.');

export function RolesView() {
  const { user: me } = useAuth();
  const qc = useQueryClient();
  const query = useQuery({ queryKey: ['admin', 'roles'], queryFn: adminApi.roles });
  const [editing, setEditing] = useState<AdminRole | 'new' | null>(null);
  const [deleting, setDeleting] = useState<AdminRole | null>(null);
  const manage = can(me, PERMISSIONS.ROLES_MANAGE);

  const remove = useMutation({
    mutationFn: (key: string) => adminApi.deleteRole(key),
    onSuccess: () => {
      toast.success('Role deleted.');
      setDeleting(null);
      void qc.invalidateQueries({ queryKey: ['admin', 'roles'] });
    },
    onError: (e) => {
      toast.error(message(e));
      setDeleting(null);
    },
  });

  return (
    <div className="space-y-5">
      <PageTitle
        title="Roles"
        subtitle="Built-in roles are fixed. Custom roles bundle permissions."
        action={manage ? <Button onClick={() => setEditing('new')}>New role</Button> : undefined}
      />
      {query.isLoading && <Skeleton />}
      {query.error && <ErrorState message={message(query.error)} onRetry={() => void query.refetch()} />}
      {query.data && (
        <Rows>
          {query.data.roles.map((r) => (
            <Row key={r.key}>
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  {r.name} {r.isSystem && <Pill>built-in</Pill>}
                  <span className="text-xs font-normal text-neutral-500 dark:text-neutral-400">{r.userCount} users</span>
                </p>
                <p className="mt-1 break-words text-xs text-neutral-500 dark:text-neutral-400">{r.permissions.length ? r.permissions.join(', ') : 'No permissions'}</p>
              </div>
              {manage && !r.isSystem && (
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setEditing(r)}>Edit</Button>
                  <Button variant="outline" onClick={() => setDeleting(r)}>Delete</Button>
                </div>
              )}
            </Row>
          ))}
        </Rows>
      )}
      {editing && <RoleDialog role={editing === 'new' ? null : editing} all={query.data?.permissions ?? []} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete role"
        message={`Delete the role "${deleting?.name}"? This is recorded in the audit log.`}
        loading={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting.key)}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}

function RoleDialog({ role, all, onClose }: { role: AdminRole | null; all: string[]; onClose: () => void }) {
  const { user: me } = useAuth();
  const qc = useQueryClient();
  const [key, setKey] = useState(role?.key ?? '');
  const [name, setName] = useState(role?.name ?? '');
  const [perms, setPerms] = useState<string[]>(role?.permissions ?? []);
  const m = useMutation({
    mutationFn: () => (role ? adminApi.updateRole(role.key, { name, permissions: perms }) : adminApi.createRole({ key, name, permissions: perms })),
    onSuccess: () => {
      toast.success(role ? 'Role updated.' : 'Role created.');
      void qc.invalidateQueries({ queryKey: ['admin', 'roles'] });
      onClose();
    },
    onError: (e) => toast.error(message(e)),
  });
  // Mirrors the server rule: you can only include permissions you hold yourself.
  const grantable = all.filter((p) => can(me, p) || perms.includes(p));
  return (
    <Dialog open onClose={onClose} title={role ? `Edit ${role.name}` : 'New role'}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); m.mutate(); }}>
        {!role && (
          <FormField id="role-key" label="Key" hint="Lowercase letters, digits and underscores. Cannot be changed later.">
            {(p) => <Input {...p} value={key} onChange={(e) => setKey(e.target.value)} maxLength={30} required />}
          </FormField>
        )}
        <FormField id="role-name" label="Name">
          {(p) => <Input {...p} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required />}
        </FormField>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Permissions</legend>
          {grantable.map((p) => (
            <label key={p} className="flex min-h-9 items-center gap-2 text-sm">
              <input type="checkbox" className="size-4" checked={perms.includes(p)} onChange={(e) => setPerms((c) => (e.target.checked ? [...c, p] : c.filter((x) => x !== p)))} />
              {p}
            </label>
          ))}
        </fieldset>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={m.isPending}>{role ? 'Save' : 'Create role'}</Button>
        </div>
      </form>
    </Dialog>
  );
}
