'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { EmptyState, ErrorState } from '@/components/common/empty-state';
import { FormField } from '@/components/common/form-field';
import { Pagination } from '@/components/common/pagination';
import { ReasonDialog } from '@/components/common/reason-dialog';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api';
import { modulesApi } from '@/modules/module-catalogue/modules.api';
import { useAuth } from '@/providers/auth-provider';
import { adminApi, type AdminUser } from './admin.api';
import { Pill, PageTitle, Row, Rows, Skeleton, dateTime, statusTone } from './admin-ui';
import { can, PERMISSIONS } from './permissions';

const message = (e: unknown) => (e instanceof ApiError || e instanceof Error ? e.message : 'Something went wrong.');
type Action = { kind: 'status' | 'access' | 'grant'; user: AdminUser };

export function UsersView() {
  const { user: me } = useAuth();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [action, setAction] = useState<Action | null>(null);

  const query = useQuery({
    queryKey: ['admin', 'users', page, search, status],
    queryFn: () => adminApi.users({ page, limit: 20, search, status }),
    placeholderData: (prev) => prev,
  });
  const done = (msg: string) => {
    toast.success(msg);
    setAction(null);
    void qc.invalidateQueries({ queryKey: ['admin'] });
  };

  return (
    <div className="space-y-5">
      <PageTitle title="Users" subtitle="Accounts, status and access." />
      <div className="grid gap-3 sm:grid-cols-[1fr_12rem]">
        <Input
          aria-label="Search users"
          placeholder="Search name or email"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <Select aria-label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="disabled">Disabled</option>
        </Select>
      </div>

      {query.isLoading && <Skeleton />}
      {query.error && <ErrorState message={message(query.error)} onRetry={() => void query.refetch()} />}
      {query.data && query.data.users.length === 0 && <EmptyState title="No users match" description="Try a different search or filter." />}
      {query.data && query.data.users.length > 0 && (
        <>
          <Rows>
            {query.data.users.map((u) => {
              const protectedRow = u.id === me?.id || u.role === 'super_admin';
              return (
                <Row key={u.id}>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{u.name}</p>
                    <p className="truncate text-sm text-neutral-500 dark:text-neutral-400">{u.email}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                      <Pill tone={statusTone(u.status)}>{u.status}</Pill>
                      <Pill tone={u.role === 'user' ? 'neutral' : 'info'}>{u.role}</Pill>
                      Last login {dateTime(u.lastLoginAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {can(me, PERMISSIONS.ENTITLEMENTS_MANAGE) && (
                      <Button variant="outline" onClick={() => setAction({ kind: 'grant', user: u })}>Grant module</Button>
                    )}
                    {can(me, PERMISSIONS.ROLES_MANAGE) && (
                      <Button variant="outline" disabled={protectedRow} onClick={() => setAction({ kind: 'access', user: u })}>Access</Button>
                    )}
                    {can(me, PERMISSIONS.USERS_MANAGE) && (
                      <Button variant="outline" disabled={protectedRow} onClick={() => setAction({ kind: 'status', user: u })}>Status</Button>
                    )}
                  </div>
                </Row>
              );
            })}
          </Rows>
          <Pagination page={page} totalPages={Math.max(1, Math.ceil(query.data.total / query.data.limit))} total={query.data.total} noun="user" onPageChange={setPage} />
        </>
      )}

      {action?.kind === 'status' && <StatusDialog user={action.user} onClose={() => setAction(null)} onDone={done} />}
      {action?.kind === 'access' && <AccessDialog user={action.user} onClose={() => setAction(null)} onDone={done} />}
      {action?.kind === 'grant' && <GrantDialog user={action.user} onClose={() => setAction(null)} onDone={done} />}
    </div>
  );
}

function StatusDialog({ user, onClose, onDone }: { user: AdminUser; onClose: () => void; onDone: (m: string) => void }) {
  const [status, setStatus] = useState(user.status === 'active' ? 'suspended' : 'active');
  const m = useMutation({
    mutationFn: (reason: string) => adminApi.setStatus(user.id, { status, reason }),
    onSuccess: () => onDone('Account status updated.'),
    onError: (e) => toast.error(message(e)),
  });
  return (
    <ReasonDialog open title={`Change status: ${user.email}`} description="Suspended and disabled accounts are signed out immediately." confirmLabel="Update status" danger={status !== 'active'} loading={m.isPending} onSubmit={(r) => m.mutate(r)} onClose={onClose}>
      <FormField id="new-status" label="New status">
        {(p) => (
          <Select {...p} value={status} onChange={(e) => setStatus(e.target.value as AdminUser['status'])}>
            {(['active', 'suspended', 'disabled'] as const).filter((s) => s !== user.status).map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        )}
      </FormField>
    </ReasonDialog>
  );
}

function AccessDialog({ user, onClose, onDone }: { user: AdminUser; onClose: () => void; onDone: (m: string) => void }) {
  const { user: me } = useAuth();
  const roles = useQuery({ queryKey: ['admin', 'roles'], queryFn: adminApi.roles });
  const [role, setRole] = useState(user.role);
  const [perms, setPerms] = useState<string[]>(user.permissions);
  const m = useMutation({
    mutationFn: (reason: string) => adminApi.setAccess(user.id, { role, permissions: perms, reason }),
    onSuccess: () => onDone('Access updated.'),
    onError: (e) => toast.error(message(e)),
  });
  // You can only hand out permissions you hold yourself; the server enforces the same rule.
  const grantable = (roles.data?.permissions ?? []).filter((p) => can(me, p) || user.permissions.includes(p));
  return (
    <ReasonDialog open title={`Edit access: ${user.email}`} description="Role and extra permissions. Changes apply on the user's next request." confirmLabel="Save access" loading={m.isPending} onSubmit={(r) => m.mutate(r)} onClose={onClose}>
      <FormField id="role" label="Role">
        {(p) => (
          <Select {...p} value={role} onChange={(e) => setRole(e.target.value)} disabled={roles.isLoading}>
            {(roles.data?.roles ?? []).filter((r) => r.key !== 'super_admin').map((r) => <option key={r.key} value={r.key}>{r.name}</option>)}
          </Select>
        )}
      </FormField>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Extra permissions</legend>
        {grantable.map((p) => (
          <label key={p} className="flex min-h-9 items-center gap-2 text-sm">
            <input type="checkbox" className="size-4" checked={perms.includes(p)} onChange={(e) => setPerms((cur) => (e.target.checked ? [...cur, p] : cur.filter((x) => x !== p)))} />
            {p}
          </label>
        ))}
        {grantable.length === 0 && !roles.isLoading && <p className="text-sm text-neutral-500 dark:text-neutral-400">You have no permissions you can hand out.</p>}
      </fieldset>
    </ReasonDialog>
  );
}

function GrantDialog({ user, onClose, onDone }: { user: AdminUser; onClose: () => void; onDone: (m: string) => void }) {
  const catalogue = useQuery({ queryKey: ['modules'], queryFn: modulesApi.list });
  const [moduleId, setModuleId] = useState('');
  const [expires, setExpires] = useState('');
  const m = useMutation({
    mutationFn: (reason: string) =>
      adminApi.grant({ userId: user.id, moduleId, reason, expiresAt: expires ? new Date(`${expires}T23:59:59`).toISOString() : null }),
    onSuccess: () => onDone('Access granted.'),
    onError: (e) => toast.error(message(e)),
  });
  return (
    <ReasonDialog
      open
      title={`Grant a module: ${user.email}`}
      confirmLabel="Grant access"
      loading={m.isPending}
      onSubmit={(r) => (moduleId ? m.mutate(r) : toast.error('Choose a module.'))}
      onClose={onClose}
    >
      <FormField id="grant-module" label="Module">
        {(p) => (
          <Select {...p} value={moduleId} onChange={(e) => setModuleId(e.target.value)}>
            <option value="">Choose…</option>
            {(catalogue.data ?? []).map((mod) => <option key={mod.id} value={mod.id}>{mod.name}</option>)}
          </Select>
        )}
      </FormField>
      <FormField id="grant-expiry" label="Expires on (optional)" hint="Leave blank for access that does not expire.">
        {(p) => <Input {...p} type="date" value={expires} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setExpires(e.target.value)} />}
      </FormField>
    </ReasonDialog>
  );
}
