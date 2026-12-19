import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { MemberSelector } from '../members/member-selector';
import { useAuth } from '../../lib/auth-context';
import {
  dedupeFetch,
  getCached,
  isCacheFresh,
  setCached,
  subscribeCache,
} from '../../lib/cache';
import { COMMITTEES, type Committee } from '../../lib/committees';
import { displayName, initialsFromNames } from '../../lib/dates';
import { colors, radii, spacing, type } from '../../lib/theme';
import { formatRole } from '../../lib/use-profile';
import {
  deleteUser,
  fetchAdminMembers,
  setUserCommittee,
  setUserRole,
  type AdminMember,
} from '../../lib/users';
import type { UserRole } from '../../types';
import { Avatar } from '../ui/avatar';
import {
  MemberDeleteModal,
  type DeleteMemberStep,
} from './member-delete-modal';

const ROLES: Exclude<UserRole, 'admin'>[] = [
  'inactive',
  'pledge',
  'active',
  'leadership',
  'exec',
];

const ADMIN_MEMBERS_KEY = 'admin:members';

export function MemberSection() {
  const { session } = useAuth();
  const [open, setOpen] = useState(false);
  const [members, setMembers] = useState<AdminMember[]>(
    () => getCached<AdminMember[]>(ADMIN_MEMBERS_KEY) ?? []
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openRoleId, setOpenRoleId] = useState<string | null>(null);
  const [openCommitteeId, setOpenCommitteeId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminMember | null>(null);
  const [deleteStep, setDeleteStep] = useState<DeleteMemberStep>('warn');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    return subscribeCache(ADMIN_MEMBERS_KEY, () => {
      const next = getCached<AdminMember[]>(ADMIN_MEMBERS_KEY);
      if (next) {
        setMembers(next);
        setLoading(false);
      }
    });
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    let cancelled = false;

    async function load() {
      const cached = getCached<AdminMember[]>(ADMIN_MEMBERS_KEY);
      if (cached) {
        setMembers(cached);
        setLoading(false);
        if (isCacheFresh(ADMIN_MEMBERS_KEY)) {
          return;
        }
      } else {
        setLoading(true);
      }

      const result = await dedupeFetch(ADMIN_MEMBERS_KEY, async () => {
        const fetched = await fetchAdminMembers();
        if (!fetched.error) {
          setCached(ADMIN_MEMBERS_KEY, fetched.data);
        }
        return fetched;
      });
      if (cancelled) {
        return;
      }
      if (!result.error || !getCached<AdminMember[]>(ADMIN_MEMBERS_KEY)) {
        setMembers(result.data);
      }
      setError(result.error);
      setLoading(false);
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [open]);

  function toggleRole(id: string) {
    setOpenRoleId((current) => (current === id ? null : id));
  }

  function toggleCommittee(id: string) {
    setOpenCommitteeId((current) => (current === id ? null : id));
  }

  async function changeRole(
    member: AdminMember,
    role: Exclude<UserRole, 'admin'>
  ) {
    if (member.role === role || savingId) {
      setOpenRoleId(null);
      return;
    }

    const previous = member.role;
    const previousTitle = member.role_title;
    const nextTitle =
      role === 'leadership' || role === 'exec' ? previousTitle : null;
    setSavingId(member.id);
    setOpenRoleId(null);
    setError(null);
    setMembers((current) =>
      current.map((row) =>
        row.id === member.id ? { ...row, role, role_title: nextTitle } : row
      )
    );

    const roleError = await setUserRole(member.id, role);
    setSavingId(null);
    if (roleError) {
      setMembers((current) =>
        current.map((row) =>
          row.id === member.id
            ? { ...row, role: previous, role_title: previousTitle }
            : row
        )
      );
      setError(roleError);
    }
  }

  async function changeCommittee(
    member: AdminMember,
    committee: Committee | null
  ) {
    if (member.committee === committee || savingId) {
      setOpenCommitteeId(null);
      return;
    }

    const previous = member.committee;
    setSavingId(member.id);
    setOpenCommitteeId(null);
    setError(null);
    setMembers((current) =>
      current.map((row) => (row.id === member.id ? { ...row, committee } : row))
    );

    const committeeError = await setUserCommittee(member.id, committee);
    setSavingId(null);
    if (committeeError) {
      setMembers((current) =>
        current.map((row) =>
          row.id === member.id ? { ...row, committee: previous } : row
        )
      );
      setError(committeeError);
    }
  }

  function startDelete(member: AdminMember) {
    if (savingId || deleting) {
      return;
    }
    setOpenRoleId(null);
    setOpenCommitteeId(null);
    setError(null);
    setDeleteStep('warn');
    setDeleteTarget(member);
  }

  async function confirmDelete() {
    if (!deleteTarget || deleting) {
      return;
    }

    const targetId = deleteTarget.id;
    setDeleting(true);
    setError(null);
    const deleteError = await deleteUser(targetId);
    setDeleting(false);

    if (deleteError) {
      setDeleteTarget(null);
      setError(deleteError);
      return;
    }

    const next = members.filter((row) => row.id !== targetId);
    setCached(ADMIN_MEMBERS_KEY, next);
    setMembers(next);
    setDeleteTarget(null);
  }

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => {
          setOpenRoleId(null);
          setOpenCommitteeId(null);
          setOpen((value) => !value);
        }}
        style={styles.header}
      >
        <Text style={styles.title}>Members</Text>
        <Text style={styles.hint}>{open ? 'Close' : 'Choose'}</Text>
      </Pressable>
      {open ? (
        <View style={styles.list}>
          <MemberSelector
            error={error}
            loading={loading}
            members={members}
            showInactiveFilter
            renderMember={(member) => {
              const busy = savingId === member.id || deleting;
              const roleOpen = openRoleId === member.id;
              const committeeOpen = openCommitteeId === member.id;
              const isAdmin = member.role === 'admin';
              const fullName = displayName(member.first_name, member.last_name);
              const canDelete = !isAdmin && member.id !== session?.user.id;

              return (
                <View style={styles.row}>
                  <View style={styles.identity}>
                    <Avatar
                      imageUri={member.avatar_url}
                      initials={initialsFromNames(
                        member.first_name,
                        member.last_name
                      )}
                      size={36}
                    />
                    <View style={styles.identityCopy}>
                      <Text numberOfLines={1} style={styles.name}>
                        {fullName}
                      </Text>
                      {member.role_title ? (
                        <Text numberOfLines={1} style={styles.roleTitle}>
                          {member.role_title}
                        </Text>
                      ) : null}
                    </View>
                    {canDelete ? (
                      <Pressable
                        accessibilityLabel={`Delete ${fullName}`}
                        accessibilityRole="button"
                        disabled={busy}
                        onPress={() => startDelete(member)}
                        style={({ pressed }) => [
                          styles.deleteButton,
                          busy || pressed ? styles.deleteButtonDim : null,
                        ]}
                      >
                        <Text style={styles.deleteButtonLabel}>Delete</Text>
                      </Pressable>
                    ) : null}
                  </View>
                  <View style={styles.controls}>
                    <View style={styles.control}>
                      {isAdmin ? (
                        <LockedControl label="Admin" />
                      ) : (
                        <Pressable
                          disabled={busy}
                          onPress={() => toggleRole(member.id)}
                          style={styles.dropdown}
                        >
                          <Text style={styles.dropdownValue}>
                            {formatRole(member.role)}
                          </Text>
                        </Pressable>
                      )}
                      {!isAdmin && roleOpen ? (
                        <View style={styles.menu}>
                          {ROLES.map((role) => (
                            <Pressable
                              key={role}
                              onPress={() => changeRole(member, role)}
                              style={[
                                styles.option,
                                role === member.role
                                  ? styles.optionSelected
                                  : null,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.optionText,
                                  role === member.role
                                    ? styles.optionSelectedText
                                    : null,
                                ]}
                              >
                                {formatRole(role)}
                              </Text>
                            </Pressable>
                          ))}
                        </View>
                      ) : null}
                    </View>
                    <View style={styles.control}>
                      {isAdmin ? (
                        <LockedControl label={member.committee ?? 'None'} />
                      ) : (
                        <Pressable
                          disabled={busy}
                          onPress={() => toggleCommittee(member.id)}
                          style={styles.dropdown}
                        >
                          <Text numberOfLines={1} style={styles.dropdownValue}>
                            {member.committee ?? 'None'}
                          </Text>
                        </Pressable>
                      )}
                      {!isAdmin && committeeOpen ? (
                        <View style={styles.menu}>
                          <Pressable
                            onPress={() => changeCommittee(member, null)}
                            style={[
                              styles.option,
                              member.committee === null
                                ? styles.optionSelected
                                : null,
                            ]}
                          >
                            <Text
                              style={[
                                styles.optionText,
                                member.committee === null
                                  ? styles.optionSelectedText
                                  : null,
                              ]}
                            >
                              None
                            </Text>
                          </Pressable>
                          {COMMITTEES.map((committee) => (
                            <Pressable
                              key={committee}
                              onPress={() => changeCommittee(member, committee)}
                              style={[
                                styles.option,
                                committee === member.committee
                                  ? styles.optionSelected
                                  : null,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.optionText,
                                  committee === member.committee
                                    ? styles.optionSelectedText
                                    : null,
                                ]}
                              >
                                {committee}
                              </Text>
                            </Pressable>
                          ))}
                        </View>
                      ) : null}
                    </View>
                  </View>
                </View>
              );
            }}
          />
        </View>
      ) : null}
      <MemberDeleteModal
        deleting={deleting}
        name={
          deleteTarget
            ? displayName(deleteTarget.first_name, deleteTarget.last_name)
            : ''
        }
        onBack={() => setDeleteStep('warn')}
        onCancel={() => {
          if (!deleting) {
            setDeleteTarget(null);
          }
        }}
        onConfirm={confirmDelete}
        onContinue={() => setDeleteStep('confirm')}
        step={deleteStep}
        visible={deleteTarget !== null}
      />
    </View>
  );
}

function LockedControl({ label }: { label: string }) {
  return (
    <View
      accessibilityState={{ disabled: true }}
      style={[styles.dropdown, styles.lockedControl]}
    >
      <Text
        numberOfLines={1}
        style={[styles.dropdownValue, styles.lockedValue]}
      >
        {label}
      </Text>
      <Feather color={colors.textMuted} name="lock" size={14} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.card,
    marginBottom: 16,
    padding: spacing.card,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  title: {
    color: colors.textPrimary,
    ...type.cardTitle,
  },
  hint: {
    color: colors.purplePrimary,
    ...type.meta,
  },
  list: {
    gap: 16,
    marginTop: 16,
  },
  row: {
    borderBottomColor: colors.borderDefault,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
    paddingBottom: 14,
    paddingTop: 6,
  },
  identity: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  identityCopy: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    color: colors.textPrimary,
    ...type.cardTitle,
  },
  roleTitle: {
    color: colors.textMuted,
    ...type.meta,
    marginTop: 2,
  },
  deleteButton: {
    backgroundColor: colors.destructiveBg,
    borderRadius: radii.button,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  deleteButtonDim: {
    opacity: 0.6,
  },
  deleteButtonLabel: {
    color: colors.destructiveText,
    fontSize: 13,
    fontWeight: '600',
  },
  controls: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 8,
  },
  control: {
    flex: 1,
    gap: 4,
  },
  lockedControl: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  lockedValue: {
    color: colors.textSecondary,
    flex: 1,
  },
  dropdown: {
    backgroundColor: colors.surfaceCardAlt,
    borderRadius: radii.input,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dropdownValue: {
    color: colors.textPrimary,
    ...type.body,
  },
  menu: {
    backgroundColor: colors.surfaceCardAlt,
    borderRadius: radii.input,
    overflow: 'hidden',
  },
  option: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  optionText: {
    color: colors.textPrimary,
    ...type.body,
  },
  optionSelected: {
    backgroundColor: colors.purplePrimary,
  },
  optionSelectedText: {
    color: colors.textOnPurple,
  },
});
