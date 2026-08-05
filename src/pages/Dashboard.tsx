import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import "./Dashboard.css";
import AddUserModal from "./AddUserModal";
import { getToken, removeToken } from "../utils/token";

type UserRole = "Admin" | "User";
type UserStatus = "Active" | "Inactive";

type DashboardUser = {
  id: string;
  name: string;
  handle: string;
  email: string;
  role: UserRole;
  backendRole: BackendUserRole;
  status: UserStatus;
  backendStatus: BackendUserStatus;
  profile: UserProfileResponse | null;
  addresses: UserAddressResponse[];
  preferences: UserPreferencesResponse | null;
  avatarGradient: string;
};

type BackendUserRole = "ADMIN" | "USER";
type BackendUserStatus = "ACTIVE" | "INACTIVE";

type UserProfileResponse = {
  firstName: string | null;
  lastName: string | null;
  birthDate?: string | null;
  phoneNumber?: string | null;
};

type UserAddressResponse = {
  country: string;
  city: string;
  street: string;
  zipCode: string;
  primary: boolean;
};

type UserPreferencesResponse = {
  emailNotifications: boolean;
  smsNotifications: boolean;
  language: "EN" | "HY" | "RU";
};

type UserResponse = {
  id: string;
  email: string;
  role: BackendUserRole;
  status: BackendUserStatus;
  profile: UserProfileResponse | null;
  addresses?: UserAddressResponse[];
  preferences?: UserPreferencesResponse | null;
};

type PageResponse<T> = {
  content: T[];
};

const roleClassName: Record<UserRole, string> = {
  Admin: "dashboard-badge dashboard-badge-role-admin",
  User: "dashboard-badge dashboard-badge-role-user",
};

const statusClassName: Record<UserStatus, string> = {
  Active: "dashboard-badge dashboard-badge-status-active",
  Inactive: "dashboard-badge dashboard-badge-status-inactive",
};

const avatarGradients = [
  "linear-gradient(135deg, #d7dce8 0%, #9aa8c4 100%)",
  "linear-gradient(135deg, #e7d8da 0%, #af7681 100%)",
  "linear-gradient(135deg, #d6dadf 0%, #6c7b8e 100%)",
  "linear-gradient(135deg, #ead6cf 0%, #b47c6e 100%)",
  "linear-gradient(135deg, #d9dce1 0%, #8a95a8 100%)",
];

function mapRole(role: BackendUserRole): UserRole {
  return role === "ADMIN" ? "Admin" : "User";
}

function mapStatus(status: BackendUserStatus): UserStatus {
  return status === "ACTIVE" ? "Active" : "Inactive";
}

function buildDisplayName(profile: UserProfileResponse | null, email: string): string {
  const fullName = [profile?.firstName, profile?.lastName].filter(Boolean).join(" ").trim();
  return fullName || email;
}

function mapUserResponseToDashboardUser(user: UserResponse, index: number): DashboardUser {
  return {
    id: user.id,
    name: buildDisplayName(user.profile, user.email),
    handle: user.email,
    email: user.email,
    role: mapRole(user.role),
    backendRole: user.role,
    status: mapStatus(user.status),
    backendStatus: user.status,
    profile: user.profile,
    addresses: user.addresses ?? [],
    preferences: user.preferences ?? null,
    avatarGradient: avatarGradients[index % avatarGradients.length],
  };
}

function getCurrentUserEmail(): string | null {
  const token = getToken();
  if (!token) {
    return null;
  }

  try {
    const payload = token.split(".")[1];
    if (!payload) {
      return null;
    }

    const normalizedPayload = payload.replace(/-/g, "+").replace(/_/g, "/");
    const paddedPayload = normalizedPayload.padEnd(Math.ceil(normalizedPayload.length / 4) * 4, "=");
    const decodedPayload = JSON.parse(atob(paddedPayload)) as { sub?: string };

    return decodedPayload.sub?.trim().toLowerCase() || null;
  } catch (error) {
    console.error("Unable to parse token payload", error);
    return null;
  }
}

function BrandMark() {
  return (
    <span className="dashboard-brand-mark" aria-hidden="true">
      <span className="dashboard-brand-mark-bars">
        <span />
        <span />
        <span />
      </span>
      <span className="dashboard-brand-mark-check" />
    </span>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6.25" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M16 16L21 21" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 4.5a4.5 4.5 0 0 0-4.5 4.5v2.7c0 .7-.2 1.38-.59 1.96L5.5 15.75h13l-1.41-2.09a3.5 3.5 0 0 1-.59-1.96V9A4.5 4.5 0 0 0 12 4.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M9.75 18a2.25 2.25 0 0 0 4.5 0" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="4" width="6" height="6" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <rect x="14" y="4" width="6" height="6" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <rect x="4" y="14" width="6" height="6" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <rect x="14" y="14" width="6" height="6" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function PeopleIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="11" cy="10" r="5" fill="currentColor" opacity="0.9" />
      <circle cx="22" cy="12" r="4.5" fill="currentColor" opacity="0.65" />
      <path d="M4 25.5c0-4.42 3.58-8 8-8h2c4.42 0 8 3.58 8 8V27H4v-1.5Z" fill="currentColor" opacity="0.9" />
      <path d="M17.5 27v-1c0-3.87 3.13-7 7-7h.5c1.01 0 1.98.21 2.86.6A7.97 7.97 0 0 1 30 26v1h-12.5Z" fill="currentColor" opacity="0.55" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2.4" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="m5 16.25 9.9-9.9 3.75 3.75-9.9 9.9L5 20l.25-3.75Z"
        fill="none"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="2"
      />
      <path d="m13.8 7.45 2.75 2.75" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.75 7.25h14.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
      <path d="M9.25 7.25V5h5.5v2.25" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" />
      <path d="M7.75 7.25V19h8.5V7.25" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" />
      <path d="M10 10.5v5.5M14 10.5v5.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
    </svg>
  );
}

function ArrowUpIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 19V6M6.5 11.5 12 6l5.5 5.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M18.5 9A7 7 0 1 0 19 15"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="2"
      />
      <path d="M18.5 4.75v4.5H14" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
    </svg>
  );
}

function ChevronIcon({ direction = "right" }: { direction?: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`dashboard-chevron dashboard-chevron-${direction}`}>
      <path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
    </svg>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<DashboardUser[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState<boolean>(true);
  const [usersError, setUsersError] = useState<string>("");
  const [userToDelete, setUserToDelete] = useState<DashboardUser | null>(null);
  const [isDeletingUser, setIsDeletingUser] = useState<boolean>(false);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState<boolean>(false);
  const [userToEdit, setUserToEdit] = useState<DashboardUser | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadUsers = async (): Promise<void> => {
      setIsLoadingUsers(true);
      setUsersError("");

      try {
        const response = await api.get<PageResponse<UserResponse>>("/users");
        const currentUserEmail = getCurrentUserEmail();
        const visibleUsers = currentUserEmail
          ? response.data.content.filter((user) => user.email.trim().toLowerCase() !== currentUserEmail)
          : response.data.content;

        const dashboardUsers = visibleUsers.map(mapUserResponseToDashboardUser);

        if (isMounted) {
          setUsers(dashboardUsers);
        }
      } catch (error) {
        console.error("Fetching users failed", error);

        if (isMounted) {
          setUsersError("Failed to load users.");
        }
      } finally {
        if (isMounted) {
          setIsLoadingUsers(false);
        }
      }
    };

    void loadUsers();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleLogout = async (): Promise<void> => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout failed", error);
    } finally {
      removeToken();
      navigate("/login");
    }
  };

  const openDeleteModal = (user: DashboardUser): void => {
    setUserToDelete(user);
  };

  const closeDeleteModal = (): void => {
    setUserToDelete(null);
  };

  const openAddUserModal = (): void => {
    setUserToEdit(null);
    setIsAddUserModalOpen(true);
  };

  const closeAddUserModal = (): void => {
    setIsAddUserModalOpen(false);
    setUserToEdit(null);
  };

  const openEditUserModal = (user: DashboardUser): void => {
    setUserToEdit(user);
    setIsAddUserModalOpen(true);
  };

  const handleUserCreated = (createdUser: UserResponse): void => {
    setUsers((currentUsers) => [...currentUsers, mapUserResponseToDashboardUser(createdUser, currentUsers.length)]);
  };

  const handleUserUpdated = (updatedUser: UserResponse): void => {
    setUsers((currentUsers) =>
      currentUsers.map((user, index) =>
        user.id === updatedUser.id ? mapUserResponseToDashboardUser(updatedUser, index) : user,
      ),
    );
  };

  const handleDeleteUser = async (): Promise<void> => {
    if (!userToDelete) {
      return;
    }

    setIsDeletingUser(true);
    setUsersError("");

    try {
      await api.delete(`/users/${encodeURIComponent(userToDelete.id)}`);
      setUsers((currentUsers) => currentUsers.filter((user) => user.id !== userToDelete.id));
      setUserToDelete(null);
    } catch (error) {
      console.error("Deleting user failed", error);
      setUsersError("Failed to delete user.");
    } finally {
      setIsDeletingUser(false);
    }
  };

  const paginationPages = users.length === 0 ? [1] : [1, 2, 3, 4, 5];

  return (
    <main className="dashboard-page">
      <header className="dashboard-topbar">
        <div className="dashboard-topbar-left">
          <button className="dashboard-icon-button" type="button" aria-label="Open navigation">
            <BrandMark />
          </button>
          <div className="dashboard-logo">
            <BrandMark />
            <span className="dashboard-logo-text">TaskFlow</span>
          </div>
          <nav className="dashboard-nav" aria-label="Primary">
            <a className="dashboard-nav-link dashboard-nav-link-active" href="/dashboard">
              Dashboard
            </a>
            <a className="dashboard-nav-link" href="#">
              Tasks
            </a>
            <a className="dashboard-nav-link" href="#">
              Reports
            </a>
            <a className="dashboard-nav-link" href="#">
              Settings
            </a>
          </nav>
        </div>

        <div className="dashboard-topbar-right">
          <button className="dashboard-header-icon" type="button" aria-label="Search">
            <SearchIcon />
          </button>
          <button className="dashboard-header-icon" type="button" aria-label="Apps">
            <GridIcon />
          </button>
          <button className="dashboard-header-icon" type="button" aria-label="Notifications">
            <BellIcon />
          </button>
          <div className="dashboard-user-pill">
            <div className="dashboard-user-avatar" aria-hidden="true">
              V
            </div>
            <span>Veronica</span>
            <button className="dashboard-logout-button" type="button" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <section className="dashboard-shell">
        <div className="dashboard-heading-row">
          <div className="dashboard-heading">
            <span className="dashboard-heading-icon">
              <PeopleIcon />
            </span>
            <h1>Manage Users</h1>
          </div>

          <div className="dashboard-quick-actions">
            <button className="dashboard-quick-action" type="button">
              <SearchIcon />
              <span>A fresh</span>
            </button>
            <button className="dashboard-quick-action" type="button">
              <GridIcon />
              <span>Settings</span>
            </button>
          </div>
        </div>

        <section className="dashboard-card">
          <div className="dashboard-toolbar">
            <button className="dashboard-primary-button" type="button" onClick={openAddUserModal}>
              <PlusIcon />
              <span>Add User</span>
            </button>

            <label className="dashboard-search" htmlFor="dashboard-user-search">
              <SearchIcon />
              <input id="dashboard-user-search" type="search" placeholder="Search..." />
            </label>
          </div>

          <div className="dashboard-table-card">
            <div className="dashboard-table-header-tools" aria-hidden="true">
              <button className="dashboard-table-tool" type="button">
                <ArrowUpIcon />
              </button>
              <button className="dashboard-table-tool" type="button">
                <RefreshIcon />
              </button>
            </div>

            <div className="dashboard-table-scroll">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoadingUsers ? (
                    <tr>
                      <td colSpan={5}>Loading users...</td>
                    </tr>
                  ) : null}

                  {!isLoadingUsers && usersError ? (
                    <tr>
                      <td colSpan={5}>{usersError}</td>
                    </tr>
                  ) : null}

                  {!isLoadingUsers && !usersError && users.length === 0 ? (
                    <tr>
                      <td colSpan={5}>No users found.</td>
                    </tr>
                  ) : null}

                  {users.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <div className="dashboard-user-cell">
                          <div className="dashboard-table-avatar" style={{ background: user.avatarGradient }} aria-hidden="true">
                            {user.name
                              .split(" ")
                              .map((part) => part[0])
                              .join("")
                              .slice(0, 2)}
                          </div>
                          <div className="dashboard-user-copy">
                            <strong>{user.name}</strong>
                            <span>{user.handle}</span>
                          </div>
                        </div>
                      </td>
                      <td>{user.email}</td>
                      <td>
                        <span className={roleClassName[user.role]}>{user.role}</span>
                      </td>
                      <td>
                        <span className={statusClassName[user.status]}>{user.status}</span>
                      </td>
                      <td>
                        <div className="dashboard-actions">
                          <button
                            className="dashboard-action-button dashboard-action-button-edit"
                            type="button"
                            onClick={() => openEditUserModal(user)}
                          >
                            <EditIcon />
                            <span>Edit</span>
                          </button>
                          <button
                            className="dashboard-action-button dashboard-action-button-delete"
                            type="button"
                            onClick={() => openDeleteModal(user)}
                          >
                            <TrashIcon />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="dashboard-table-footer">
              <p>Showing {users.length} users</p>

              <div className="dashboard-pagination">
                <button className="dashboard-pagination-button" type="button" aria-label="Previous page">
                  <ChevronIcon direction="left" />
                </button>
                {paginationPages.map((page) => (
                  <button
                    className={`dashboard-pagination-button${page === 1 ? " dashboard-pagination-button-active" : ""}`}
                    type="button"
                    key={page}
                  >
                    {page}
                  </button>
                ))}
                <button className="dashboard-pagination-button" type="button" aria-label="Next page">
                  <ChevronIcon />
                </button>
              </div>
            </div>
          </div>
        </section>

        <footer className="dashboard-footer">
          <div className="dashboard-footer-brand">
            <BrandMark />
            <span>TaskFlow</span>
          </div>
          <span className="dashboard-footer-separator">Task Flow</span>
        </footer>

        {userToDelete ? (
          <div className="dashboard-modal-backdrop" role="presentation" onClick={closeDeleteModal}>
            <div
              className="dashboard-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="dashboard-delete-title"
              onClick={(event) => event.stopPropagation()}
            >
              <h2 className="dashboard-modal-title" id="dashboard-delete-title">
                Do you want delete the user?
              </h2>
              <p className="dashboard-modal-copy">{userToDelete.name}</p>
              <div className="dashboard-modal-actions">
                <button
                  className="dashboard-modal-button dashboard-modal-button-secondary"
                  type="button"
                  onClick={closeDeleteModal}
                  disabled={isDeletingUser}
                >
                  Cancel
                </button>
                <button
                  className="dashboard-modal-button dashboard-modal-button-danger"
                  type="button"
                  onClick={handleDeleteUser}
                  disabled={isDeletingUser}
                >
                  {isDeletingUser ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </div>
        ) : null}

        <AddUserModal
          key={userToEdit ? `edit-${userToEdit.id}` : "add-user"}
          isOpen={isAddUserModalOpen}
          onClose={closeAddUserModal}
          onUserCreated={handleUserCreated}
          onUserUpdated={handleUserUpdated}
          initialUser={
            userToEdit
              ? {
                  id: userToEdit.id,
                  email: userToEdit.email,
                  role: userToEdit.backendRole,
                  status: userToEdit.backendStatus,
                  profile: userToEdit.profile,
                  addresses: userToEdit.addresses,
                  preferences: userToEdit.preferences,
                }
              : null
          }
        />
      </section>
    </main>
  );
}

export default Dashboard;
